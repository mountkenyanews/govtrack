/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { Poll } from "../types";
import { api } from "../utils/api";
import { Calendar, ChevronRight } from "lucide-react";

interface ElectionsViewProps {
  onNavigate: (path: string) => void;
}

export const ElectionsView: React.FC<ElectionsViewProps> = ({ onNavigate }) => {
  const [polls, setPolls] = useState<Poll[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadElections = async () => {
      try {
        setLoading(true);
        const list = await api.getPolls();
        const elections = list.filter((p) => p.category === "Election");
        setPolls(elections);
      } catch (err) {
        console.log(err);
      } finally {
        setLoading(false);
      }
    };
    loadElections();
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Hero Header banner */}
      <section className="bg-[#0E0F14] rounded-[28px] p-8 md:p-10 text-white relative overflow-hidden shadow-[0_20px_50px_rgba(15,23,42,0.14)]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 -top-16 w-80 h-80 rounded-full bg-[radial-gradient(circle,rgba(108,71,255,0.3)_0%,transparent_65%)]"
        />
        <div className="absolute top-5 right-5 inline-flex items-center gap-1.5 bg-[#6C47FF]/25 border border-[#7C5CFF]/40 text-[#C4B5FD] font-semibold text-[11px] px-3 py-1 rounded-full">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
          Live Democracy Tracker
        </div>
        <div className="max-w-2xl text-left space-y-3 relative z-10">
          <span className="text-[#C4B5FD] font-semibold text-xs block">National Electoral Milestones</span>
          <h1 className="text-3xl md:text-4xl font-extrabold leading-tight tracking-tight">
            Elections Hub &amp; Race Polls 2025–2026
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            Follow critical state, federal, and global general elections. Cast your ballot, analyze consolidated public margin grids, and examine legislative standoffs in real-time.
          </p>
        </div>
      </section>

      {/* Quicklinks */}
      <div className="flex flex-wrap items-center gap-2.5 border-b border-slate-100 pb-5">
        <span className="text-xs font-semibold text-slate-400 mr-1">Featured Lists:</span>
        {["Kenya General Election", "US Midterm Contests", "UK Westminster Seats", "General Referendums"].map((link) => (
          <button
            key={link}
            onClick={() => onNavigate("/polls")}
            className="bg-white hover:bg-[#F5F3FF] text-slate-700 hover:text-[#6C47FF] font-medium text-xs px-4 py-1.5 rounded-full border border-slate-200 hover:border-[#7C5CFF]/40 transition-all"
          >
            {link}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {[1, 2].map((n) => (
            <div key={n} className="bg-white border border-slate-100 p-6 rounded-2xl animate-pulse h-48" />
          ))}
        </div>
      ) : polls.length > 0 ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {polls.map((poll) => (
            <div
              key={poll.id}
              className="bg-white rounded-2xl border border-slate-100 p-6 shadow-[0_8px_30px_rgba(15,23,42,0.04)] flex flex-col justify-between h-full space-y-4 hover:border-[#7C5CFF]/30 hover:shadow-[0_12px_36px_rgba(108,71,255,0.08)] transition-all duration-200"
            >
              <div className="space-y-3 text-left">
                <div className="flex items-center justify-between text-xs font-mono text-slate-400">
                  <span className="flex items-center gap-1.5">
                    <Calendar className="w-4 h-4 text-[#6C47FF]" />
                    Closes: {poll.closes_at ? new Date(poll.closes_at).toLocaleDateString() : "Ongoing"}
                  </span>
                  <span className="bg-[#F5F3FF] text-[#6C47FF] px-3 py-1 rounded-full text-[11px] font-semibold">
                    {poll.country} Race
                  </span>
                </div>

                <h3
                  className="font-bold text-[#111827] text-lg hover:text-[#6C47FF] cursor-pointer transition-colors"
                  onClick={() => onNavigate(`/polls/${poll.id}`)}
                >
                  {poll.title}
                </h3>
                <p className="text-xs text-slate-500 leading-relaxed line-clamp-2">{poll.description}</p>
              </div>

              {/* Candidate Standing rows */}
              <div className="space-y-2.5 bg-[#F7F5FF]/70 p-4 rounded-xl border border-[#EFEAFF]">
                <span className="block text-[10px] font-bold tracking-wider text-[#6C47FF] uppercase">
                  Contenders Standings
                </span>
                {poll.options.slice(0, 3).map((opt) => {
                  const pct = poll.total_votes > 0 ? (opt.vote_count / poll.total_votes) * 100 : 0;
                  return (
                    <div key={opt.id} className="space-y-1">
                      <div className="flex justify-between items-center text-xs text-slate-700 font-semibold">
                        <span className="truncate">
                          {opt.label} ({opt.party || "Ind"})
                        </span>
                        <span className="font-mono text-[#111827] font-bold">{pct.toFixed(1)}%</span>
                      </div>
                      <div className="w-full h-2 bg-white rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full"
                          style={{ width: `${pct}%`, backgroundColor: opt.party_color || "#6C47FF" }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Action CTA */}
              <div className="pt-2 flex items-center justify-between border-t border-slate-100 text-xs">
                <span className="font-mono text-slate-400 font-bold">
                  {poll.total_votes.toLocaleString()} votes cast
                </span>
                <button
                  onClick={() => onNavigate(`/polls/${poll.id}`)}
                  className="bg-gradient-to-r from-[#6C47FF] to-[#8B5CF6] hover:opacity-95 text-white font-semibold text-xs px-5 py-2 rounded-full inline-flex items-center gap-1 shadow-[0_6px_16px_rgba(108,71,255,0.28)] transition-all"
                >
                  <span>Cast Your Ballot</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-[#F7F5FF] p-16 text-center rounded-2xl border border-[#EFEAFF]">
          <span className="text-4xl">🗳</span>
          <h4 className="font-bold text-[#111827] mt-2">No active legislative elections listed</h4>
          <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
            Citizen-level polls can be added in categories like Referendums or Local Government.
          </p>
        </div>
      )}
    </div>
  );
};
