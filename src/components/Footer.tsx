/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { Vote, Twitter, Instagram, Globe, Plus, BarChart3 } from "lucide-react";

interface FooterProps {
  onNavigate: (path: string) => void;
  isLanding?: boolean;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  const currentYear = new Date().getFullYear();

  const footerLinks = [
    { label: "Home", path: "/" },
    { label: "Polls", path: "/polls" },
    { label: "Politicians", path: "/politicians" },
    { label: "Elections", path: "/elections" },
    { label: "Policy", path: "/policy" },
    { label: "News", path: "/news" },
    { label: "Analytics", path: "/results" },
    { label: "About", path: "/about" },
    { label: "How It Works", path: "/how-it-works" }
  ];

  return (
    <footer className="bg-white text-slate-600 border-t border-slate-100 pt-14 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row justify-between gap-10">
          {/* Left Brand + Nav row */}
          <div className="space-y-5">
            <button
              onClick={() => onNavigate("/")}
              className="flex items-center gap-2.5 text-left group"
            >
              <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#6C47FF] via-[#7C5CFF] to-[#9D7BFF] flex items-center justify-center text-white shadow-[0_6px_16px_rgba(108,71,255,0.28)] ring-4 ring-[#F3EFFF]">
                <Vote className="w-4 h-4" />
              </div>
              <span className="text-xl font-extrabold tracking-tight text-[#111827] group-hover:text-[#6C47FF] transition-colors">
                GovTrack
              </span>
            </button>

            <div className="text-xs text-slate-400 leading-relaxed space-y-0.5">
              <p>Mount Kenya Civic Hub · Nairobi</p>
              <p>Non-Partisan Democratic Polling Index</p>
            </div>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-2">
              {footerLinks.map((link) => (
                <button
                  key={link.path}
                  onClick={() => onNavigate(link.path)}
                  className="text-xs font-semibold text-slate-700 hover:text-[#6C47FF] transition-colors"
                >
                  {link.label}
                </button>
              ))}
            </div>
          </div>

          {/* Right Platform Action Badges */}
          <div className="space-y-3 md:text-right">
            <span className="block text-[10px] font-bold uppercase tracking-widest text-slate-400">
              Explore Platform
            </span>
            <div className="flex flex-col sm:flex-row md:flex-col gap-2.5 items-start md:items-end">
              <button
                onClick={() => onNavigate("/polls")}
                className="w-44 bg-[#111827] hover:bg-[#1E293B] text-white rounded-lg px-3.5 py-2 flex items-center gap-2.5 transition-all shadow-sm"
              >
                <BarChart3 className="w-5 h-5 text-[#A78BFA] shrink-0" />
                <div className="text-left leading-tight">
                  <span className="block text-[9px] text-slate-400 uppercase tracking-wider">Cast Your Vote</span>
                  <span className="block text-xs font-bold">Live Public Polls</span>
                </div>
              </button>

              <button
                onClick={() => onNavigate("/create")}
                className="w-44 bg-[#111827] hover:bg-[#1E293B] text-white rounded-lg px-3.5 py-2 flex items-center gap-2.5 transition-all shadow-sm"
              >
                <Plus className="w-5 h-5 text-[#C4B5FD] shrink-0" />
                <div className="text-left leading-tight">
                  <span className="block text-[9px] text-slate-400 uppercase tracking-wider">Launch In 60s</span>
                  <span className="block text-xs font-bold">Create a Poll</span>
                </div>
              </button>
            </div>
          </div>
        </div>

        {/* Bottom Legal & Social Row */}
        <div className="mt-10 pt-6 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-x-4 gap-y-1 text-[11px] text-slate-400">
            <span>&copy; {currentYear} GovTrack. All rights reserved.</span>
            <span className="hidden sm:inline text-slate-300">·</span>
            <button
              onClick={() => onNavigate("/privacy")}
              className="text-slate-500 hover:text-[#6C47FF] transition-colors underline underline-offset-2"
            >
              Data Privacy Policy (Act, 2019)
            </button>
          </div>

          <div className="flex items-center gap-4 text-slate-400">
            <a href="https://x.com" target="_blank" rel="noreferrer" className="hover:text-[#6C47FF] transition-colors" title="Twitter / X">
              <Twitter className="w-4 h-4" />
            </a>
            <a href="https://instagram.com" target="_blank" rel="noreferrer" className="hover:text-[#6C47FF] transition-colors" title="Instagram">
              <Instagram className="w-4 h-4" />
            </a>
            <a href="https://govtrack.co.ke" target="_blank" rel="noreferrer" className="hover:text-[#6C47FF] transition-colors" title="Global Outreach">
              <Globe className="w-4 h-4" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};
