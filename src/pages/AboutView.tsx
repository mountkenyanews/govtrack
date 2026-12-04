/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { Shield, Award, Users } from "lucide-react";

export const AboutView: React.FC = () => {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10 text-left">
      <div className="space-y-2.5">
        <span className="block text-xs font-semibold text-[#7C5CFF]">About GovTrack</span>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-[#111827] tracking-tight">
          Neutral Democratic Transparency
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 max-w-2xl">
          Platform values, non-partisan editorial standards, and mathematical transparency.
        </p>
      </div>

      <section className="bg-[#0E0F14] text-white p-8 sm:p-10 rounded-[28px] relative overflow-hidden shadow-[0_20px_50px_rgba(15,23,42,0.14)] space-y-3">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 -top-16 w-80 h-80 rounded-full bg-[radial-gradient(circle,rgba(108,71,255,0.28)_0%,transparent_65%)]"
        />
        <span className="inline-block text-[#C4B5FD] font-semibold tracking-wide text-xs relative z-10">
          Our Core Ethos
        </span>
        <h2 className="text-2xl sm:text-3xl font-bold leading-tight relative z-10">
          &ldquo;Your Voice. Their Accountability.&rdquo;
        </h2>
        <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-3xl relative z-10">
          GovTrack is an aggregate citizen opinion tracking indexed directory, delivering granular datasets on ongoing debates, bills, leadership ratings, and candidate stands. We serve no political interests. Our only mission is structural, mathematical transparency.
        </p>
      </section>

      {/* Grid of values */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          {
            label: "Aggregate Neutrality",
            val: "We formulate opinions without bias. No editorial changes block natural balance ratios.",
            icon: Shield
          },
          {
            label: "IP Anti-Spam Blacklists",
            val: "Automatic duplicate checking maps IP parameters anonymously to avoid ballot manipulation.",
            icon: Users
          },
          {
            label: "Real Profile Avatars",
            val: "Mandatory official photo references let constituents inspect candidates quickly.",
            icon: Award
          }
        ].map((item, idx) => {
          const Icon = item.icon;
          return (
            <div
              key={idx}
              className={`rounded-2xl p-6 space-y-3.5 transition-all ${
                idx === 1
                  ? "bg-gradient-to-br from-[#F7F4FF] to-[#EFEAFF] border border-[#E5DCFF] shadow-[0_10px_34px_rgba(108,71,255,0.06)]"
                  : "bg-white border border-slate-100 shadow-[0_8px_30px_rgba(15,23,42,0.04)]"
              }`}
            >
              <span className="w-11 h-11 rounded-full bg-[#F3EFFF] text-[#6C47FF] flex items-center justify-center">
                <Icon className="w-5 h-5" />
              </span>
              <h3 className="font-bold text-[#111827] text-base">{item.label}</h3>
              <p className="text-xs text-slate-500 leading-relaxed">{item.val}</p>
            </div>
          );
        })}
      </div>

      <section className="bg-[#F7F5FF] p-6 sm:p-8 rounded-2xl border border-[#EFEAFF] space-y-2.5 text-xs sm:text-sm leading-relaxed text-slate-600">
        <h3 className="font-bold text-[#111827] text-sm">Constituent Editorial Integrity Code</h3>
        <p>
          Unlike standard internet platforms, any citizen can draft state-level debates. Once produced, our system moderators review parameters merely to prevent defamatory or abusive content. We track and log all audit events transparently in our public directory.
        </p>
      </section>
    </div>
  );
};
