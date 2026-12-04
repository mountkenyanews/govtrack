/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { Poll } from "../types";
import { api } from "../utils/api";
import { PollCard } from "../components/Shared";

interface PolicyViewProps {
  onNavigate: (path: string) => void;
}

export const PolicyView: React.FC<PolicyViewProps> = ({ onNavigate }) => {
  const [loading, setLoading] = useState(true);
  const [polls, setPolls] = useState<Poll[]>([]);
  const [activeChip, setActiveChip] = useState<string>("All");

  const chips = ["All", "Healthcare", "Economy", "Education", "Security", "Environment", "Infrastructure", "Taxation"];

  useEffect(() => {
    const fetchPolicyPolls = async () => {
      try {
        setLoading(true);
        const list = await api.getPolls();
        const policyItems = list.filter(
          (p) => p.category === "Policy" || p.category === "Referendum" || p.tags.includes("Policy")
        );
        setPolls(policyItems);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchPolicyPolls();
  }, []);

  const filteredPolls =
    activeChip === "All"
      ? polls
      : polls.filter(
          (p) =>
            p.tags.map((t) => t.toLowerCase()).includes(activeChip.toLowerCase()) ||
            p.title.toLowerCase().includes(activeChip.toLowerCase())
        );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Policy banner */}
      <section className="bg-[#0E0F14] rounded-[28px] p-8 md:p-10 text-white relative overflow-hidden shadow-[0_20px_50px_rgba(15,23,42,0.14)]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 -top-16 w-80 h-80 rounded-full bg-[radial-gradient(circle,rgba(108,71,255,0.28)_0%,transparent_65%)]"
        />
        <div className="max-w-2xl text-left space-y-3 relative z-10">
          <span className="text-[#C4B5FD] font-semibold text-xs block">Constitutional Debates &amp; Bills</span>
          <h1 className="text-3xl md:text-4xl font-extrabold leading-tight tracking-tight">
            Policy &amp; Referendum Audits
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            Vote on non-partisan issues shaping health, education funding, climate legislation, and national economic plans. Support or oppose with transparent breakdowns.
          </p>
        </div>
      </section>

      {/* Filter Chips row */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 -mx-4 px-4 scrollbar-none">
        {chips.map((chip) => (
          <button
            key={chip}
            onClick={() => setActiveChip(chip)}
            className={`px-4 py-1.5 rounded-full text-xs font-medium border whitespace-nowrap transition-all ${
              activeChip === chip
                ? "border-[#6C47FF] bg-[#F5F3FF] text-[#6C47FF] font-semibold shadow-2xs"
                : "border-slate-200 bg-white text-slate-600 hover:border-[#7C5CFF]/40 hover:text-[#6C47FF]"
            }`}
          >
            {chip}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((n) => (
            <div key={n} className="bg-white border border-slate-100 p-6 rounded-2xl animate-pulse h-44" />
          ))}
        </div>
      ) : filteredPolls.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredPolls.map((poll) => (
            <PollCard key={poll.id} poll={poll} onSelect={(id) => onNavigate(`/polls/${id}`)} />
          ))}
        </div>
      ) : (
        <div className="bg-[#F7F5FF] rounded-2xl p-16 text-center border border-[#EFEAFF]">
          <span className="text-3xl block">📊</span>
          <h3 className="font-bold text-[#111827] mt-2">No active debates under &ldquo;{activeChip}&rdquo;</h3>
          <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
            Click &ldquo;All&rdquo; above to inspect standard cross-border public policy referendums.
          </p>
        </div>
      )}
    </div>
  );
};
