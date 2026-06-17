import dotenv from "dotenv";
dotenv.config();

import pg from "pg";
const { Pool } = pg;

const databaseUrl = process.env.DATABASE_URL;
const cleanUrl = databaseUrl ? databaseUrl.replace(/[?&]sslmode=require/i, "") : undefined;

if (!cleanUrl) {
  console.error("DATABASE_URL not set. Aborting.");
  process.exit(1);
}

const pool = new Pool({
  connectionString: cleanUrl,
  ssl: { rejectUnauthorized: false }
});

async function main() {
  const client = await pool.connect();
  try {
    console.log("[Migration] Connected to Aiven PostgreSQL.");

    // 1. Create poll_images table if not exists
    console.log("[Migration] Ensuring poll_images table exists...");
    await client.query(`
      CREATE TABLE IF NOT EXISTS poll_images (
        poll_id INT PRIMARY KEY,
        featured_image TEXT,
        saved_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // 2. Fetch platform_state
    const stateRes = await client.query("SELECT payload FROM platform_state WHERE id = 1");
    if (stateRes.rows.length === 0) {
      console.log("[Migration] No payload found in platform_state. Aborting.");
      return;
    }

    const payload = stateRes.rows[0].payload;
    if (!payload.polls || !Array.isArray(payload.polls)) {
      console.log("[Migration] No polls array found in payload. Aborting.");
      return;
    }

    const initialSize = Buffer.byteLength(JSON.stringify(payload), 'utf8');
    console.log(`[Migration] Initial platform_state payload size: ${(initialSize / 1024).toFixed(2)} KB`);

    // 3. Migrate images
    let migratedCount = 0;
    for (const poll of payload.polls) {
      if (poll.featured_image && poll.featured_image.startsWith("data:image/") && !poll.featured_image.includes("placeholder")) {
        const imageSize = Buffer.byteLength(poll.featured_image, 'utf8');
        console.log(`[Migration] Migrating image for Poll ID ${poll.id}: "${poll.title.substring(0, 30)}..." (${(imageSize / 1024).toFixed(2)} KB)`);

        await client.query(`
          INSERT INTO poll_images (poll_id, featured_image, saved_at)
          VALUES ($1, $2, NOW())
          ON CONFLICT (poll_id) DO UPDATE SET featured_image = EXCLUDED.featured_image, saved_at = EXCLUDED.saved_at;
        `, [poll.id, poll.featured_image]);

        poll.featured_image = "data:image/png;base64,placeholder";
        migratedCount++;
      }
    }

    console.log(`[Migration] Migrated ${migratedCount} poll images.`);

    // 4. Save updated payload back
    if (migratedCount > 0) {
      const updatedPayloadStr = JSON.stringify(payload);
      const finalSize = Buffer.byteLength(updatedPayloadStr, 'utf8');

      console.log("[Migration] Saving updated payload to database...");
      await client.query(`
        UPDATE platform_state
        SET payload = $1, saved_at = NOW()
        WHERE id = 1;
      `, [updatedPayloadStr]);

      console.log(`[Migration] Success! New platform_state payload size: ${(finalSize / 1024).toFixed(2)} KB (Reduced by ${((initialSize - finalSize) / 1024).toFixed(2)} KB)`);
    } else {
      console.log("[Migration] No images needed migration.");
    }

  } catch (err) {
    console.error("[Migration] Error during migration:", err);
  } finally {
    client.release();
    await pool.end();
    console.log("[Migration] Connection closed.");
  }
}

main();
