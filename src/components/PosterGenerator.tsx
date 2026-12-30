import React, { useRef, useState } from "react";
import { Poll } from "../types";
import { X, Download, Camera, Check } from "lucide-react";
import * as htmlToImage from "html-to-image";
import { getProxiedImageUrl } from "./Shared";

interface PosterGeneratorProps {
  poll: Poll;
  onClose: () => void;
}

export const PosterGenerator: React.FC<PosterGeneratorProps> = ({ poll, onClose }) => {
  const posterRef = useRef<HTMLDivElement>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);

  const totalVotes = Math.max(0, Number(String(poll.total_votes ?? 0).replace(/,/g, "")) || 0);
  const votesFor = (value: number) => Math.max(0, Number(String(value ?? 0).replace(/,/g, "")) || 0);
  const rankedOptions = [...poll.options].sort((a, b) =>
    votesFor(b.vote_count) - votesFor(a.vote_count) || a.order - b.order
  );
  const percentage = (value: number) => totalVotes > 0 ? (votesFor(value) / totalVotes) * 100 : 0;
  const isClosed = poll.status === "closed" || Boolean(poll.closes_at && new Date(poll.closes_at).getTime() < Date.now());
  const createdDate = poll.created_at && !Number.isNaN(new Date(poll.created_at).getTime())
    ? new Date(poll.created_at).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" })
    : "Date unavailable";

  const handleGenerate = async () => {
    if (!posterRef.current) return;
    try {
      setIsGenerating(true);
      const images = Array.from(posterRef.current.querySelectorAll("img"));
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
      setDownloadUrl(await htmlToImage.toPng(posterRef.current, {
        quality: 1, pixelRatio: 2, cacheBust: true, imagePlaceholder: ""
      }));
    } catch (error) {
      console.error("Failed to generate poll poster", error);
      alert("Could not create the poster. Please try again.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDownload = () => {
    if (!downloadUrl) return;
    const link = document.createElement("a");
    link.download = "GovTrack-Poll-Results-" + poll.id + ".png";
    link.href = downloadUrl;
    link.click();
  };

  const posterStyle: React.CSSProperties = {
    width: "800px",
    minHeight: "1000px",
    boxSizing: "border-box",
    padding: "48px 54px 34px",
    color: "#ffffff",
    fontFamily: "Inter, Arial, sans-serif",
    background: "radial-gradient(circle at 90% 4%, rgba(108,71,255,.30), transparent 31%), linear-gradient(145deg, #111827 0%, #17152b 58%, #241b43 100%)",
    display: "flex",
    flexDirection: "column"
  };

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/75 backdrop-blur-sm p-3 sm:p-5 overflow-y-auto">
      <div className="bg-white w-full max-w-6xl rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[94vh]">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#6C47FF]/10 text-[#6C47FF] flex items-center justify-center"><Camera className="w-4 h-4" /></div>
            <div><h2 className="text-sm font-black text-slate-900">Share poll results</h2><p className="text-[11px] text-slate-500">A GovTrack-branded result card, ready for social sharing.</p></div>
          </div>
          <button type="button" onClick={onClose} aria-label="Close poster generator" className="p-2 rounded-full hover:bg-slate-100 text-slate-500"><X className="w-5 h-5" /></button>
        </div>

        <div className="flex flex-col lg:flex-row min-h-0 flex-1">
          <aside className="w-full lg:w-72 shrink-0 border-b lg:border-b-0 lg:border-r border-slate-100 p-5 flex flex-col gap-4">
            <div><p className="text-[10px] font-black uppercase tracking-[.18em] text-slate-400 mb-2">Export</p><p className="text-xs leading-relaxed text-slate-600">Download a high-resolution PNG with current vote totals, percentages and ranking for every option.</p></div>
            {!downloadUrl ? (
              <button type="button" onClick={handleGenerate} disabled={isGenerating || totalVotes <= 0} className="w-full rounded-xl bg-[#6C47FF] hover:bg-[#5835e8] disabled:opacity-50 text-white text-xs font-bold py-3 px-4 flex items-center justify-center gap-2 transition-colors">
                <Camera className="w-4 h-4" />{isGenerating ? "Preparing poster…" : "Generate poster"}
              </button>
            ) : (
              <div className="space-y-2">
                <p className="flex items-center gap-2 text-xs font-bold text-emerald-700"><Check className="w-4 h-4" /> Poster is ready</p>
                <button type="button" onClick={handleDownload} className="w-full rounded-xl bg-[#6C47FF] hover:bg-[#5835e8] text-white text-xs font-bold py-3 px-4 flex items-center justify-center gap-2"><Download className="w-4 h-4" /> Download PNG</button>
                <button type="button" onClick={() => setDownloadUrl(null)} className="w-full rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 text-xs font-bold py-2.5">Edit and regenerate</button>
              </div>
            )}
            {totalVotes <= 0 && <p className="text-[11px] text-amber-700 bg-amber-50 border border-amber-100 rounded-lg p-3">A poster will be available once this poll has received votes.</p>}
            <div className="mt-auto pt-4 border-t border-slate-100 text-[10px] leading-relaxed text-slate-400">Results reflect the poll totals available when you generate the image.</div>
          </aside>

          <div className="flex-1 min-h-0 overflow-auto bg-[#f3f2f8] p-4 sm:p-7 flex justify-center items-start">
            {downloadUrl ? (
              <img src={downloadUrl} alt="Generated GovTrack poll results poster" className="w-full max-w-[560px] h-auto rounded-lg shadow-xl" />
            ) : (
              <div className="overflow-hidden rounded-lg shadow-xl">
                <div ref={posterRef} style={posterStyle}>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", paddingBottom: "26px", borderBottom: "1px solid rgba(255,255,255,.15)" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                      <div style={{ width: "42px", height: "42px", borderRadius: "13px", background: "#6C47FF", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "19px", fontWeight: 900 }}>G.</div>
                      <div><div style={{ fontSize: "20px", fontWeight: 900, letterSpacing: "1.5px", lineHeight: 1 }}>GOVTRACK</div><div style={{ fontSize: "9px", color: "#c4b5fd", fontWeight: 700, letterSpacing: "2.2px", marginTop: "5px" }}>VOICE & ACCOUNTABILITY</div></div>
                    </div>
                    <div style={{ padding: "8px 12px", borderRadius: "999px", border: "1px solid rgba(196,181,253,.4)", color: "#ddd6fe", fontSize: "10px", fontWeight: 800, letterSpacing: "1.4px" }}>POLL RESULTS</div>
                  </div>

                  <div style={{ paddingTop: "38px", paddingBottom: "28px" }}>
                    <div style={{ color: "#c4b5fd", fontSize: "11px", fontWeight: 800, letterSpacing: "2px", textTransform: "uppercase", marginBottom: "15px" }}>{(poll.category || "CIVIC POLL").toUpperCase()}{poll.country ? " · " + poll.country.toUpperCase() : ""}</div>
                    <div style={{ fontSize: "34px", lineHeight: 1.17, fontWeight: 900, letterSpacing: "-1.1px", overflowWrap: "anywhere" }}>{poll.title}</div>
                    <div style={{ display: "flex", alignItems: "center", gap: "10px", marginTop: "18px", color: "#cbd5e1", fontSize: "11px" }}>
                      <span style={{ display: "inline-block", width: "7px", height: "7px", borderRadius: "50%", background: isClosed ? "#94a3b8" : "#34d399" }} />
                      <span style={{ fontWeight: 800, letterSpacing: "1px" }}>{isClosed ? "POLL CLOSED" : "LIVE POLL"}</span><span style={{ color: "#64748b" }}>•</span><span>Started {createdDate}</span>
                    </div>
                  </div>

                  <div style={{ display: "flex", gap: "14px", marginBottom: "27px" }}>
                    <div style={{ flex: 1, background: "rgba(255,255,255,.08)", border: "1px solid rgba(255,255,255,.10)", borderRadius: "15px", padding: "17px 19px" }}>
                      <div style={{ color: "#a5b4fc", fontSize: "9px", fontWeight: 800, letterSpacing: "1.7px" }}>TOTAL PARTICIPATION</div><div style={{ fontSize: "30px", lineHeight: 1.1, fontWeight: 900, marginTop: "8px" }}>{totalVotes.toLocaleString()}</div><div style={{ color: "#94a3b8", fontSize: "10px", marginTop: "5px" }}>votes recorded</div>
                    </div>
                    <div style={{ width: "190px", background: "rgba(108,71,255,.18)", border: "1px solid rgba(167,139,250,.28)", borderRadius: "15px", padding: "17px 19px" }}>
                      <div style={{ color: "#c4b5fd", fontSize: "9px", fontWeight: 800, letterSpacing: "1.7px" }}>OPTIONS</div><div style={{ fontSize: "30px", lineHeight: 1.1, fontWeight: 900, marginTop: "8px" }}>{rankedOptions.length}</div><div style={{ color: "#c4b5fd", fontSize: "10px", marginTop: "5px" }}>on the ballot</div>
                    </div>
                  </div>

                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "13px" }}>
                    <div style={{ fontSize: "11px", fontWeight: 900, letterSpacing: "1.7px", color: "#e2e8f0" }}>VOTE BREAKDOWN</div><div style={{ fontSize: "9px", color: "#94a3b8", letterSpacing: "1px" }}>RANKED BY VOTES</div>
                  </div>
                  <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                    {rankedOptions.map((option, index) => {
                      const percent = percentage(option.vote_count);
                      const accent = option.party_color || (index === 0 ? "#8b75ff" : "#64748b");
                      return (
                        <div key={option.id} style={{ display: "flex", alignItems: "center", gap: "14px", padding: "13px 15px", borderRadius: "13px", background: index === 0 ? "rgba(108,71,255,.20)" : "rgba(255,255,255,.055)", border: index === 0 ? "1px solid rgba(167,139,250,.55)" : "1px solid rgba(255,255,255,.09)" }}>
                          <div style={{ width: "28px", height: "28px", borderRadius: "9px", flexShrink: 0, background: index === 0 ? "#6C47FF" : "rgba(255,255,255,.12)", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "11px", fontWeight: 900 }}>#{index + 1}</div>
                          <div style={{ width: "46px", height: "46px", borderRadius: "12px", overflow: "hidden", flexShrink: 0, background: "#312e45", display: "flex", alignItems: "center", justifyContent: "center", color: "#ddd6fe", fontSize: "14px", fontWeight: 900 }}>
                            {option.photo_url ? <img src={getProxiedImageUrl(option.photo_url)} alt="" crossOrigin="anonymous" style={{ width: "100%", height: "100%", objectFit: "cover" }} onError={(event) => { event.currentTarget.style.display = "none"; }} /> : option.label.slice(0, 2).toUpperCase()}
                          </div>
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: "12px" }}>
                              <div style={{ minWidth: 0 }}>
                                <div style={{ color: "#fff", fontSize: "14px", fontWeight: 850, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{option.label.split(",")[0]}</div>
                                <div style={{ color: "#a5b4fc", fontSize: "9px", fontWeight: 700, marginTop: "3px" }}>{option.party || (option.label.includes(",") ? option.label.split(",").slice(1).join(",").trim() : (index === 0 ? "LEADING OPTION" : "OPTION"))}</div>
                              </div>
                              <div style={{ textAlign: "right", flexShrink: 0 }}><div style={{ color: "#fff", fontSize: "17px", fontWeight: 900 }}>{percent.toFixed(1)}%</div><div style={{ color: "#94a3b8", fontSize: "9px" }}>{votesFor(option.vote_count).toLocaleString()} votes</div></div>
                            </div>
                            <div style={{ height: "5px", borderRadius: "99px", background: "rgba(255,255,255,.12)", marginTop: "9px", overflow: "hidden" }}><div style={{ height: "100%", width: Math.min(100, percent) + "%", borderRadius: "99px", background: accent }} /></div>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div style={{ marginTop: "auto", paddingTop: "28px" }}>
                    <div style={{ borderTop: "1px solid rgba(255,255,255,.16)", paddingTop: "18px", display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: "18px" }}>
                      <div><div style={{ color: "#c4b5fd", fontSize: "10px", fontWeight: 900, letterSpacing: "1.6px" }}>YOUR VOICE. PUBLIC ACCOUNTABILITY.</div><div style={{ color: "#94a3b8", fontSize: "10px", marginTop: "6px" }}>Explore polls and civic insights at govtrack.co.ke</div></div>
                      <div style={{ color: "#94a3b8", fontSize: "9px", textAlign: "right", lineHeight: 1.5 }}>RESULTS AT TIME OF EXPORT<br />{new Date().toLocaleString()}</div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};