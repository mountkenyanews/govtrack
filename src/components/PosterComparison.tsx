import React, { useRef, useState } from "react";
import { Poll } from "../types";
import { X, Download, Camera, AlertTriangle } from "lucide-react";
import * as htmlToImage from "html-to-image";
import { getProxiedImageUrl } from "./Shared";

interface PosterComparisonProps {
  poll: Poll;
  onClose: () => void;
}

const numberValue = (value: unknown) => Math.max(0, Number(String(value ?? 0).replace(/,/g, "")) || 0);

export const PosterComparison: React.FC<PosterComparisonProps> = ({ poll, onClose }) => {
  const originalRef = useRef<HTMLDivElement>(null);
  const updatedRef = useRef<HTMLDivElement>(null);
  const [busy, setBusy] = useState<"original" | "updated" | null>(null);
  const [prepared, setPrepared] = useState<{ original: string | null; updated: string | null }>({ original: null, updated: null });
  const [error, setError] = useState("");

  const total = numberValue(poll.total_votes);
  const options = [...poll.options].sort((a, b) => numberValue(b.vote_count) - numberValue(a.vote_count) || a.order - b.order);
  const percent = (value: number) => total ? (numberValue(value) / total) * 100 : 0;
  const closed = poll.status === "closed" || Boolean(poll.closes_at && new Date(poll.closes_at).getTime() < Date.now());
  const date = poll.created_at && !Number.isNaN(new Date(poll.created_at).getTime())
    ? new Date(poll.created_at).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" })
    : "Date unavailable";

  const preparePoster = async (kind: "original" | "updated") => {
    const target = kind === "original" ? originalRef.current : updatedRef.current;
    if (!target || busy) return;
    setError("");
    setBusy(kind);
    try {
      // Wait for candidate portraits to finish loading before capturing the original design.
      const images = Array.from(target.querySelectorAll("img"));
      await Promise.all(images.map(async (img) => {
        if (!img.complete) {
          await new Promise<void>((resolve) => {
            img.addEventListener("load", () => resolve(), { once: true });
            img.addEventListener("error", () => resolve(), { once: true });
          });
        }
        if (img.complete && img.naturalWidth > 0 && typeof img.decode === "function") {
          try { await img.decode(); } catch { /* keep the loaded image */ }
        }
      }));
      await document.fonts?.ready;
      // Candidate photos can render in the preview but still fail html-to-image's
      // canvas/foreignObject capture (usually because the remote host omits CORS
      // headers). Try the full design first, then retry a clone with initials.
      const capture = (node: HTMLElement) => htmlToImage.toPng(node, {
        quality: 1,
        pixelRatio: 1.5,
        cacheBust: false,
        skipFonts: true,
        imagePlaceholder: "",
        backgroundColor: kind === "original" ? "#0A1628" : "#111827",
      });

      let dataUrl: string;
      let usedInitialsFallback = false;
      try {
        dataUrl = await capture(target);
      } catch (photoCaptureError) {
        if (kind !== "original" || !target.querySelector("img")) throw photoCaptureError;

        const clone = target.cloneNode(true) as HTMLDivElement;
        clone.style.position = "fixed";
        clone.style.left = "-10000px";
        clone.style.top = "0";
        clone.style.transform = "none";
        clone.style.width = "800px";
        clone.style.zIndex = "-1";

        clone.querySelectorAll("img").forEach((img) => {
          const label = (img.alt || "Candidate").trim();
          const initials = label.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]).join("").toUpperCase() || "C";
          const fallback = document.createElement("div");
          fallback.textContent = initials;
          Object.assign(fallback.style, {
            width: img.style.width || "100%",
            height: img.style.height || "100%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: "#26364a",
            color: "#f8d99c",
            fontSize: "14px",
            fontWeight: "900",
          });
          img.replaceWith(fallback);
        });

        document.body.appendChild(clone);
        try {
          dataUrl = await capture(clone);
          usedInitialsFallback = true;
        } finally {
          clone.remove();
        }
      }

      setPrepared((current) => ({ ...current, [kind]: dataUrl }));
      if (usedInitialsFallback) {
        setError("The poster was prepared with candidate initials because one or more portrait images could not be embedded in the PNG.");
      }
    } catch (err) {
      console.error("GovTrack poster export failed", kind, err);
      setError(`Could not prepare the ${kind === "original" ? "general" : "results"} poster. Please try again. If candidate photos fail to load, the poster will still use their initials.`);
    } finally {
      setBusy(null);
    }
  };

  // Keep the actual file save in its own direct button click so Android browsers
  // retain the user's download gesture after the asynchronous render completes.
  const savePoster = (kind: "original" | "updated") => {
    const dataUrl = prepared[kind];
    if (!dataUrl) return;
    const anchor = document.createElement("a");
    anchor.href = dataUrl;
    anchor.download = `GovTrack-${kind === "original" ? "General" : "Results"}-Poster-${poll.id}.png`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
  };

  const handlePosterAction = (kind: "original" | "updated") => {
    if (prepared[kind]) savePoster(kind);
    else void preparePoster(kind);
  };

  const base: React.CSSProperties = {
    width: "800px", minHeight: "1000px", boxSizing: "border-box", padding: "48px 54px 34px",
    color: "#fff", display: "flex", flexDirection: "column", fontFamily: "Arial, sans-serif",
  };

  const resultRows = (style: "classic" | "modern") => options.map((option, index) => {
    const value = numberValue(option.vote_count);
    const pct = percent(value);
    const accent = option.party_color || (style === "classic" ? "#8b75ff" : "#8b75ff");
    return (
      <div key={option.id} style={{ display: "flex", alignItems: "center", gap: "14px", padding: "13px 15px", borderRadius: "13px", background: index === 0 ? (style === "classic" ? "rgba(108,71,255,.20)" : "rgba(108,71,255,.20)") : "rgba(255,255,255,.055)", border: index === 0 ? `1px solid ${style === "classic" ? "rgba(167,139,250,.55)" : "rgba(167,139,250,.55)"}` : "1px solid rgba(255,255,255,.09)" }}>
        <div style={{ width: "28px", height: "28px", borderRadius: "8px", flexShrink: 0, background: index === 0 ? accent : "rgba(255,255,255,.12)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "11px", fontWeight: 900 }}>#{index + 1}</div>
        {style === "classic" && <div style={{ width: "48px", height: "48px", borderRadius: "50%", overflow: "hidden", flexShrink: 0, background: "#26364a", display: "flex", alignItems: "center", justifyContent: "center", color: "#f8d99c", fontSize: "14px", fontWeight: 900 }}>
          {option.photo_url ? <img src={getProxiedImageUrl(option.photo_url)} alt={option.label} crossOrigin="anonymous" style={{ width: "100%", height: "100%", objectFit: "cover" }} onError={(event) => { event.currentTarget.style.display = "none"; }} /> : option.label.slice(0, 2).toUpperCase()}
        </div>}
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: "12px" }}>
            <div style={{ minWidth: 0 }}>
              <div style={{ color: "#fff", fontSize: "14px", fontWeight: 850, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{option.label.split(",")[0]}</div>
              <div style={{ color: style === "classic" ? "#c4b5fd" : "#a5b4fc", fontSize: "9px", fontWeight: 700, marginTop: "3px" }}>{option.party || (option.label.includes(",") ? option.label.split(",").slice(1).join(",").trim() : (index === 0 ? "LEADING OPTION" : "OPTION"))}</div>
            </div>
            <div style={{ textAlign: "right", flexShrink: 0 }}><div style={{ color: "#fff", fontSize: "17px", fontWeight: 900 }}>{pct.toFixed(1)}%</div><div style={{ color: "#94a3b8", fontSize: "9px" }}>{value.toLocaleString()} votes</div></div>
          </div>
          <div style={{ height: "5px", borderRadius: "99px", background: "rgba(255,255,255,.12)", marginTop: "9px", overflow: "hidden" }}><div style={{ height: "100%", width: Math.min(100, pct) + "%", borderRadius: "99px", background: accent }} /></div>
        </div>
      </div>
    );
  });

  const header = (accent: string, tagline: string) => (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", paddingBottom: "26px", borderBottom: "1px solid rgba(255,255,255,.16)" }}>
      <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
        <div style={{ width: "42px", height: "42px", borderRadius: "12px", background: accent, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "19px", fontWeight: 900 }}>G.</div>
        <div><div style={{ fontSize: "20px", fontWeight: 900, letterSpacing: "1.5px" }}>GOVTRACK</div><div style={{ fontSize: "9px", color: accent, fontWeight: 700, letterSpacing: "2px", marginTop: "5px" }}>{tagline}</div></div>
      </div>
      <div style={{ padding: "8px 12px", borderRadius: "999px", border: `1px solid ${accent}88`, color: "#e2e8f0", fontSize: "10px", fontWeight: 800, letterSpacing: "1.2px" }}>POLL RESULTS</div>
    </div>
  );

  const pollHeading = (accent: string) => (
    <div style={{ paddingTop: "38px", paddingBottom: "28px" }}>
      <div style={{ color: accent, fontSize: "11px", fontWeight: 800, letterSpacing: "2px", marginBottom: "15px" }}>{(poll.category || "CIVIC POLL").toUpperCase()}{poll.country ? " · " + poll.country.toUpperCase() : ""}</div>
      <div style={{ fontSize: "34px", lineHeight: 1.17, fontWeight: 900, letterSpacing: "-1px", overflowWrap: "anywhere" }}>{poll.title}</div>
      <div style={{ display: "flex", alignItems: "center", gap: "10px", marginTop: "18px", color: "#cbd5e1", fontSize: "11px" }}><span style={{ width: "7px", height: "7px", borderRadius: "50%", background: closed ? "#94a3b8" : "#34d399" }} /><b>{closed ? "POLL CLOSED" : "LIVE POLL"}</b><span>•</span><span>Started {date}</span></div>
    </div>
  );

  const stats = (accent: string) => (
    <div style={{ display: "flex", gap: "14px", marginBottom: "27px" }}>
      <div style={{ flex: 1, background: "rgba(255,255,255,.08)", border: "1px solid rgba(255,255,255,.10)", borderRadius: "15px", padding: "17px 19px" }}><div style={{ color: accent, fontSize: "9px", fontWeight: 800, letterSpacing: "1.5px" }}>TOTAL PARTICIPATION</div><div style={{ fontSize: "30px", fontWeight: 900, marginTop: "8px" }}>{total.toLocaleString()}</div><div style={{ color: "#94a3b8", fontSize: "10px", marginTop: "5px" }}>votes recorded</div></div>
      <div style={{ width: "190px", background: "rgba(255,255,255,.07)", border: "1px solid rgba(255,255,255,.10)", borderRadius: "15px", padding: "17px 19px" }}><div style={{ color: accent, fontSize: "9px", fontWeight: 800, letterSpacing: "1.5px" }}>OPTIONS</div><div style={{ fontSize: "30px", fontWeight: 900, marginTop: "8px" }}>{options.length}</div><div style={{ color: "#94a3b8", fontSize: "10px", marginTop: "5px" }}>on the ballot</div></div>
    </div>
  );

  const footer = (
    <div style={{ marginTop: "auto", paddingTop: "28px", borderTop: "1px solid rgba(255,255,255,.16)", display: "flex", justifyContent: "space-between", gap: "18px" }}>
      <div><div style={{ color: "#cbd5e1", fontSize: "10px", fontWeight: 900, letterSpacing: "1.4px" }}>YOUR VOICE. PUBLIC ACCOUNTABILITY.</div><div style={{ color: "#94a3b8", fontSize: "10px", marginTop: "6px" }}>Explore polls and civic insights at govtrack.co.ke</div></div>
      <div style={{ color: "#94a3b8", fontSize: "9px", textAlign: "right" }}>RESULTS AT TIME OF EXPORT<br />{new Date().toLocaleString()}</div>
    </div>
  );

  return (
    <div className="fixed inset-0 z-[90] bg-slate-950/85 backdrop-blur-sm p-3 sm:p-5 overflow-y-auto">
      <div className="mx-auto max-w-[1500px] min-h-full rounded-2xl bg-white shadow-2xl overflow-hidden flex flex-col">
        <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-slate-200">
          <div><h2 className="text-sm font-black text-slate-900">Compare GovTrack poster designs</h2><p className="text-xs text-slate-500">Your original general poster and the newer results poster, side by side.</p></div>
          <button type="button" onClick={onClose} aria-label="Close poster comparison" className="p-2 rounded-full hover:bg-slate-100 text-slate-500"><X className="w-5 h-5" /></button>
        </div>
        {error && <div role="alert" className="mx-5 mt-4 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800 flex gap-2"><AlertTriangle className="w-4 h-4 shrink-0" />{error}</div>}
        <div className="overflow-x-auto"><div className="grid grid-cols-1 xl:grid-cols-2 gap-5 p-5">
          <section className="min-w-0 rounded-xl border border-slate-200 overflow-hidden">
            <div className="flex items-center justify-between gap-2 p-4 border-b border-slate-100"><div><h3 className="text-sm font-black text-slate-900">Original general poster</h3><p className="text-[11px] text-slate-500">Your original purple GovTrack layout with candidate portraits.</p></div><button type="button" disabled={busy !== null} onClick={() => handlePosterAction("original")} className="shrink-0 inline-flex items-center gap-2 rounded-lg bg-[#6C47FF] px-3 py-2 text-xs font-bold text-white disabled:opacity-50"><Download className="w-4 h-4" />{busy === "original" ? "Preparing…" : prepared.original ? "Download PNG" : "Prepare PNG"}</button></div>
            <div className="overflow-x-auto bg-slate-100 p-3"><div style={{ width: "400px", height: "500px", margin: "0 auto", position: "relative" }}><div style={{ transform: "scale(.5)", transformOrigin: "top left" }}><div ref={originalRef} style={{ ...base, background: "radial-gradient(circle at 90% 4%, rgba(108,71,255,.30), transparent 31%), linear-gradient(145deg,#111827 0%,#17152b 58%,#241b43 100%)" }}>{<></>}{header("#6C47FF", "VOICE & ACCOUNTABILITY")}<div style={{ textAlign: "center", padding: "34px 0 24px" }}><div style={{ color: "#c4b5fd", fontSize: "12px", fontWeight: 900, letterSpacing: "2.5px", marginBottom: "16px" }}>{(poll.category || "CIVIC POLL").toUpperCase()} · KENYA</div><div style={{ fontSize: "34px", lineHeight: 1.16, fontWeight: 900, letterSpacing: "-1px" }}>{poll.title}</div><div style={{ color: "#cbd5e1", fontSize: "15px", lineHeight: 1.5, marginTop: "16px" }}>Who would you like to see selected? Explore the leading choices in this public poll.</div><div style={{ display: "inline-flex", marginTop: "22px", padding: "10px 18px", borderRadius: "999px", background: "rgba(108,71,255,.20)", border: "1px solid rgba(167,139,250,.5)", color: "#ddd6fe", fontSize: "12px", fontWeight: 900, letterSpacing: "1px" }}>{total.toLocaleString()} VOTES RECORDED</div></div><div style={{ height: "2px", background: "linear-gradient(90deg,transparent,#8b75ff,transparent)", margin: "8px 0 24px" }} /><div style={{ display: "grid", gridTemplateColumns: "repeat(3,minmax(0,1fr))", columnGap: "18px", rowGap: "28px" }}>{options.map((option,index) => { const value = numberValue(option.vote_count); const pct = percent(value); const accent = index === 0 ? "#8b75ff" : "#6C47FF"; return <div key={option.id} style={{ display: "flex", flexDirection: "column", alignItems: "center", minWidth: 0, textAlign: "center" }}><div style={{ width: "116px", height: "116px", borderRadius: "999px", padding: "5px", background: "linear-gradient(145deg,#c4b5fd,#6C47FF)", boxShadow: "0 0 0 5px rgba(108,71,255,.13)" }}><div style={{ width: "100%", height: "100%", borderRadius: "999px", overflow: "hidden", background: "#26364a", border: "3px solid #17152b", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontSize: "28px", fontWeight: 900 }}>{option.photo_url ? <img src={getProxiedImageUrl(option.photo_url)} alt={option.label} crossOrigin="anonymous" style={{ width: "100%", height: "100%", objectFit: "cover" }} onError={(event) => { event.currentTarget.style.display = "none"; }} /> : option.label.split(/\\s+/).slice(0,2).map((part) => part[0]).join("").toUpperCase()}</div></div><div style={{ width: "100%", marginTop: "14px", padding: "12px 8px", borderRadius: "10px", background: "rgba(108,71,255,.24)", border: "1px solid rgba(167,139,250,.55)", minHeight: "72px", display: "flex", flexDirection: "column", justifyContent: "center" }}><div style={{ fontSize: "14px", fontWeight: 900, lineHeight: 1.25, overflowWrap: "anywhere" }}>{option.label.split(",")[0]}</div><div style={{ fontSize: "10px", color: "#c4b5fd", marginTop: "5px" }}>{option.party || (index === 0 ? "LEADING OPTION" : "CANDIDATE")}</div><div style={{ fontSize: "23px", fontWeight: 900, marginTop: "7px", color: "#fff" }}>{pct.toFixed(1)}%</div><div style={{ fontSize: "10px", color: "#cbd5e1" }}>{value.toLocaleString()} votes</div></div></div>; })}</div><div style={{ marginTop: "30px", padding: "20px 22px", borderRadius: "14px", background: "rgba(108,71,255,.13)", border: "1px solid rgba(167,139,250,.35)" }}><div style={{ color: "#c4b5fd", fontSize: "11px", fontWeight: 900, letterSpacing: "1.5px", marginBottom: "8px" }}>POLL SNAPSHOT</div><div style={{ color: "#f8fafc", fontSize: "15px", lineHeight: 1.5 }}>{options[0]?.label || "The leading option"} leads with {percent(options[0]?.vote_count || 0).toFixed(1)}% of recorded votes. Results reflect the live poll at the time of export.</div></div>{footer}</div></div></div></div>
          </section>
          <section className="min-w-0 rounded-xl border border-violet-200 overflow-hidden">
            <div className="flex items-center justify-between gap-2 p-4 border-b border-slate-100"><div><h3 className="text-sm font-black text-slate-900">New GovTrack results poster</h3><p className="text-[11px] text-slate-500">Updated violet design with clear vote share and rankings.</p></div><button type="button" disabled={busy !== null} onClick={() => handlePosterAction("updated")} className="shrink-0 inline-flex items-center gap-2 rounded-lg bg-[#6C47FF] px-3 py-2 text-xs font-bold text-white disabled:opacity-50"><Download className="w-4 h-4" />{busy === "updated" ? "Preparing…" : prepared.updated ? "Download PNG" : "Prepare PNG"}</button></div>
            <div className="overflow-x-auto bg-slate-100 p-3"><div style={{ width: "400px", height: "500px", margin: "0 auto", position: "relative" }}><div style={{ transform: "scale(.5)", transformOrigin: "top left" }}><div ref={updatedRef} style={{ ...base, background: "radial-gradient(circle at 90% 4%, rgba(108,71,255,.30), transparent 31%), linear-gradient(145deg,#111827 0%,#17152b 58%,#241b43 100%)" }}>{header("#6C47FF", "VOICE & ACCOUNTABILITY")}{pollHeading("#c4b5fd")}{stats("#a5b4fc")}<div style={{ color: "#e2e8f0", fontSize: "11px", fontWeight: 900, letterSpacing: "1.6px", marginBottom: "13px" }}>VOTE BREAKDOWN · RANKED BY VOTES</div><div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>{resultRows("modern")}</div>{footer}</div></div></div></div>
          </section>
        </div></div>
        <div className="px-5 pb-5 text-[11px] text-slate-500">Both downloads use the current poll data. No changes are made to the original generator or the live poll.</div>
      </div>
    </div>
  );
};
