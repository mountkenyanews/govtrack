/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { User } from "../types";
import { getSavedUser, clearSession, broadcastSessionChange } from "../utils/api";
import { 
  Menu, 
  X, 
  User as UserIcon, 
  LogOut, 
  Plus, 
  ShieldAlert, 
  Info,
  Sliders,
  Vote,
  Compass,
  FileText
} from "lucide-react";

interface NavigationProps {
  currentPath: string;
  onNavigate: (path: string) => void;
}

export const Navigation: React.FC<NavigationProps> = ({ currentPath, onNavigate }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(getSavedUser());
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  useEffect(() => {
    const handleSessionChange = () => {
      setCurrentUser(getSavedUser());
    };

    window.addEventListener("govtrack_session_change", handleSessionChange);
    return () => {
      window.removeEventListener("govtrack_session_change", handleSessionChange);
    };
  }, []);

  const handleLogout = () => {
    clearSession();
    broadcastSessionChange();
    setIsDropdownOpen(false);
    onNavigate("/");
  };

  const navMenuItems = [
    { label: "Home", path: "/", icon: Compass },
    { label: "Polls", path: "/polls", icon: Vote },
    { label: "Elections", path: "/elections", icon: Sliders },
    { label: "Politicians", path: "/politicians", icon: UserIcon },
    { label: "Policy", path: "/policy", icon: FileText },
    { label: "News Feed", path: "/news", icon: Info },
    { label: "Analytics", path: "/results", icon: ShieldAlert }
  ];

  const handleNavClick = (path: string) => {
    onNavigate(path);
    setIsMobileMenuOpen(false);
    setIsDropdownOpen(false);
  };

  const isSelected = (path: string) => {
    if (path === "/") return currentPath === "/";
    return currentPath.startsWith(path);
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md text-[#111827] border-b border-slate-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Logo Brand Mark */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => handleNavClick("/")}
              className="flex items-center gap-2.5 group text-left"
            >
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#6C47FF] via-[#7C5CFF] to-[#9D7BFF] flex items-center justify-center text-white shadow-[0_6px_18px_rgba(108,71,255,0.35)] transition-transform group-hover:scale-105 ring-4 ring-[#F3EFFF]">
                <Vote className="w-5 h-5" />
              </div>
              <div>
                <span className="block text-xl font-extrabold tracking-tight text-[#111827] group-hover:text-[#6C47FF] transition-colors">
                  GovTrack
                </span>
              </div>
            </button>
          </div>

          {/* Desktop Navigation Link Menu */}
          <nav className="hidden lg:flex items-center gap-1">
            {navMenuItems.map((item) => {
              const active = isSelected(item.path);
              return (
                <button
                  key={item.path}
                  onClick={() => handleNavClick(item.path)}
                  className={`px-3.5 py-2 rounded-full font-medium text-xs tracking-wide transition-all ${
                    active
                      ? "text-[#6C47FF] font-semibold bg-[#F5F3FF]"
                      : "text-slate-600 hover:text-[#6C47FF] hover:bg-slate-50"
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Quick CTA and User details */}
          <div className="hidden md:flex items-center gap-3">
            {currentUser ? (
              <div className="relative">
                <button
                  onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                  className="flex items-center gap-2 bg-white hover:bg-slate-50 p-1 rounded-full pr-3.5 border border-slate-200 transition shadow-xs"
                >
                  <img
                    src={currentUser.avatar_url}
                    alt={currentUser.display_name}
                    className="w-8 h-8 rounded-full object-cover border border-slate-200"
                    referrerPolicy="no-referrer"
                  />
                  <div className="text-left leading-tight hidden lg:block">
                    <span className="block text-xs font-bold max-w-[100px] truncate text-[#111827]">
                      {currentUser.display_name}
                    </span>
                    <span className="block text-[9px] font-semibold uppercase text-[#6C47FF]">
                      {currentUser.role}
                    </span>
                  </div>
                </button>

                {isDropdownOpen && (
                  <div className="absolute right-0 mt-2.5 w-52 bg-white rounded-2xl shadow-xl text-slate-800 overflow-hidden border border-slate-100 z-50">
                    <div className="p-3 border-b border-slate-50">
                      <p className="font-bold text-sm text-[#111827] truncate">{currentUser.display_name}</p>
                      <p className="text-[10px] text-slate-400 font-mono truncate">{currentUser.email}</p>
                    </div>

                    <button
                      onClick={() => handleNavClick("/dashboard")}
                      className="w-full text-left px-4 py-2.5 text-xs hover:bg-[#F7F5FF] font-semibold text-slate-700 hover:text-[#6C47FF] flex items-center gap-2 transition-colors"
                    >
                      <UserIcon className="w-4 h-4 text-slate-400" />
                      <span>My Dashboard</span>
                    </button>

                    {currentUser.role === "admin" && (
                      <button
                        onClick={() => handleNavClick("/admin")}
                        className="w-full text-left px-4 py-2.5 text-xs hover:bg-red-50 font-bold text-red-600 flex items-center gap-2 bg-red-50/20 border-y border-red-50"
                      >
                        <ShieldAlert className="w-4 h-4" />
                        <span>Platform Admin</span>
                      </button>
                    )}

                    <button
                      onClick={handleLogout}
                      className="w-full text-left px-4 py-2.5 text-xs hover:bg-slate-50 font-semibold text-red-500 flex items-center gap-2"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>Log Out</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <button
                onClick={() => handleNavClick("/login")}
                className="bg-white hover:bg-slate-50 text-[#111827] font-semibold text-xs px-5 py-2.5 rounded-full border border-slate-300 transition-all"
              >
                Sign In
              </button>
            )}

            <button
              onClick={() => handleNavClick("/create")}
              className="inline-flex items-center gap-1.5 bg-gradient-to-r from-[#6C47FF] to-[#8B5CF6] hover:opacity-95 text-white font-semibold text-xs px-5 py-2.5 rounded-full shadow-[0_6px_18px_rgba(108,71,255,0.28)] transition-all hover:scale-[1.02]"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Create Poll</span>
            </button>
          </div>

          {/* Hamburger Menu Icon for Mobile screens */}
          <div className="flex lg:hidden items-center gap-2">
            {!currentUser && (
              <button
                onClick={() => handleNavClick("/login")}
                className="text-xs bg-white text-[#111827] font-semibold px-3.5 py-1.5 rounded-full border border-slate-300 mr-1"
              >
                Login
              </button>
            )}
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="p-2 rounded-full bg-slate-100 hover:bg-slate-200 text-[#111827]"
            >
              {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Overlay */}
      {isMobileMenuOpen && (
        <div className="lg:hidden bg-white border-t border-slate-100 divide-y divide-slate-100 pb-4 shadow-lg">
          <div className="p-3 flex items-center justify-between">
            {currentUser && (
              <div
                onClick={() => handleNavClick("/dashboard")}
                className="flex items-center gap-2 cursor-pointer"
              >
                <img src={currentUser.avatar_url} className="w-9 h-9 rounded-full object-cover" />
                <div className="text-left leading-tight">
                  <p className="text-xs font-bold text-[#111827]">{currentUser.display_name}</p>
                  <p className="text-[9px] font-bold uppercase text-[#6C47FF]">{currentUser.role}</p>
                </div>
              </div>
            )}
            <button
              onClick={() => handleNavClick("/create")}
              className="inline-flex items-center gap-1 bg-gradient-to-r from-[#6C47FF] to-[#8B5CF6] text-white font-semibold text-xs px-4 py-2 rounded-full"
            >
              <Plus className="w-4 h-4" />
              <span>Create Poll</span>
            </button>
          </div>

          <div className="p-2 space-y-1">
            {navMenuItems.map((item) => {
              const active = isSelected(item.path);
              const IconComp = item.icon;
              return (
                <button
                  key={item.path}
                  onClick={() => handleNavClick(item.path)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-left text-sm font-semibold ${
                    active
                      ? "bg-[#F5F3FF] text-[#6C47FF]"
                      : "text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  <IconComp className="w-4 h-4 text-[#6C47FF]" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>

          <div className="p-3">
            {currentUser ? (
              <div className="space-y-1.5">
                {currentUser.role === "admin" && (
                  <button
                    onClick={() => handleNavClick("/admin")}
                    className="w-full flex items-center gap-2 bg-red-50 text-red-600 hover:bg-red-100 border border-red-200 px-4 py-2.5 rounded-xl font-bold text-xs"
                  >
                    <ShieldAlert className="w-4 h-4" />
                    <span>Admin Dashboard</span>
                  </button>
                )}
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-2 bg-slate-100 text-slate-700 hover:bg-slate-200 px-4 py-2.5 rounded-xl font-bold text-xs"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Log Out of Account</span>
                </button>
              </div>
            ) : (
              <button
                onClick={() => handleNavClick("/login")}
                className="w-full bg-gradient-to-r from-[#6C47FF] to-[#8B5CF6] text-white font-semibold py-2.5 rounded-full text-xs"
              >
                Sign In / Join GovTrack
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
