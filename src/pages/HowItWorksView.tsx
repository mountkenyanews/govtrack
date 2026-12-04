/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { HelpCircle, ChevronDown, ChevronUp } from "lucide-react";

export const HowItWorksView: React.FC = () => {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  const faqs = [
    {
      q: "How does GovTrack secure surveys against duplicate voting?",
      a: "Our system combines browser cookies with unique IP hash tracking identifiers. This blocks double submissions instantly on the backend database level while never recording your personal address or compromising voting anonymity."
    },
    {
      q: "What defines a 'Verified' Blue Ribbon status on representative cards?",
      a: "Registered representatives, parliamentary researchers, or certified civic journalists can submit official credential records. Once verified, their profile lists a verify-badge and their drafted polls are published directly bypassing moderator scheduled queues."
    },
    {
      q: "Am I permitted to embed GovTrack polling widgets onto external websites?",
      a: "Absolutely! Under every active poll, we specify a visual 'Embed' option containing pre-formed iframe code snippets. You are free to copy these into news articles, forums, or community sheets."
    },
    {
      q: "How often do active stands refresh during heated elections?",
      a: "Our dashboard schedules 5-second recurring micro-queries. Active page sessions sync in real time automatically so you see standings adjust instantly during televised leadership debates."
    }
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8 text-left">
      <div className="flex items-start gap-4">
        <div className="w-12 h-12 rounded-full bg-[#F3EFFF] text-[#6C47FF] flex items-center justify-center shrink-0">
          <HelpCircle className="w-6 h-6" />
        </div>
        <div className="space-y-1">
          <span className="block text-xs font-semibold text-[#7C5CFF]">Platform Guide</span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#111827] tracking-tight">How It Works</h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Mechanisms of aggregate public opinion, verification, and transparent polling.
          </p>
        </div>
      </div>

      <div className="space-y-4">
        {faqs.map((faq, idx) => {
          const isOpen = openIdx === idx;
          return (
            <div
              key={idx}
              className={`rounded-2xl border transition-all overflow-hidden ${
                isOpen
                  ? "bg-[#F7F5FF]/60 border-[#E5DCFF] shadow-[0_8px_30px_rgba(108,71,255,0.06)]"
                  : "bg-white border-slate-100 shadow-[0_8px_30px_rgba(15,23,42,0.04)]"
              }`}
            >
              <button
                onClick={() => setOpenIdx(isOpen ? null : idx)}
                className="w-full p-5 text-left font-bold text-[#111827] text-sm flex items-center justify-between gap-4 hover:text-[#6C47FF] transition-colors"
              >
                <span>{faq.q}</span>
                <span className="w-8 h-8 rounded-full bg-white border border-slate-100 flex items-center justify-center shrink-0 text-[#6C47FF]">
                  {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </span>
              </button>
              {isOpen && (
                <div className="px-5 pb-5 text-xs sm:text-sm text-slate-600 leading-relaxed border-t border-[#EFEAFF] pt-3">
                  {faq.a}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
