/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { User, Poll, Vote, AppNotification } from "../types";
import { api, getSavedUser } from "../utils/api";
import { PollCard } from "../components/Shared";
import {
  History, Plus, LogOut, Bell, MessageSquare, TrendingUp,
  Check, CheckCheck, Vote as VoteIcon, FileText, ChevronRight,
  ShieldCheck, Activity, Inbox
} from "lucide-react";

interface DashboardViewProps {
  onNavigate: (path: string) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({ onNavigate }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(getSavedUser());
  const [loading, setLoading] = useState(true);
  const [myCreatedPolls, setMyCreatedPolls] = useState<Poll[]>([]);
  const [myVotesHistory, setMyVotesHistory] = useState<Vote[]>([]);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [activeTab, setActiveTab] = useState<"history" | "created" | "notifications">("history");

  useEffect(() => {
    if (!currentUser) {
      onNavigate("/login");
      return;
    }

    const loadDashboard = async () => {
      try {
        setLoading(true);
        const list = await api.getPolls();
        setMyCreatedPolls(list.filter(p => p.created_by === currentUser.id));
        const votes = await api.getUserVotesHistory(currentUser.id);
        setMyVotesHistory(votes);
        const notifsRes = await api.getNotifications();
        setNotifications(notifsRes.notifications || []);
      } catch (err) {
        console.error("Dashboard database list error", err);
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, [currentUser?.id]);

  const handleMarkAsRead = async (id: number) => {
    try {
      await api.markNotificationRead(id);
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, is_read: true } : n));
    } catch (err) {
      console.error("Failed to mark read", err);
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await api.markAllNotificationsRead();
      setNotifications(prev => prev.map(n => ({ ...n, is_read: true })));
    } catch (err) {
      console.error("Failed to mark all read", err);
    }
  };

  const handleLogout = () => {
    api.logout();
    onNavigate("/");
  };

  if (!currentUser) return null;
  const unreadCount = notifications.filter(n => !n.is_read).length;

  const tabs = [
    { id: "history" as const, label: "My votes", count: myVotesHistory.length, icon: History },
    { id: "created" as const, label: "My polls", count: myCreatedPolls.length, icon: FileText },
    { id: "notifications" as const, label: "Alerts", count: unreadCount, icon: Bell }
  ];

  return (
    <div className="min-h-screen bg-[#F4F7FB] pb-8 text-left">
      <div className="mx-auto max-w-7xl space-y-5 px-3 py-4 sm:px-6 sm:py-7 lg:px-8">
        {/* Citizen overview banner — aligned with the admin dashboard palette */}
        <section className="relative isolate overflow-hidden rounded-2xl bg-[#0645C0] px-4 py-5 text-white shadow-[0_12px_32px_rgba(6,69,192,0.16)] sm:rounded-2xl sm:px-7 sm:py-7">
          <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(circle_at_85%_10%,rgba(255,255,255,0.18),transparent_34%),linear-gradient(110deg,#062F8D_0%,#0645C0_60%,#1765D8_100%)]" />
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex min-w-0 items-center gap-3.5">
              <img
                src={currentUser.avatar_url}
                alt={currentUser.display_name}
                className="h-14 w-14 shrink-0 rounded-2xl border-2 border-white/60 bg-white/15 object-cover shadow-md sm:h-[68px] sm:w-[68px]"
                referrerPolicy="no-referrer"
              />
              <div className="min-w-0">
                <div className="mb-1 flex flex-wrap items-center gap-2">
                  <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-blue-100">Citizen dashboard</span>
                  {currentUser.verified && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2 py-0.5 text-[9px] font-semibold text-white">
                      <ShieldCheck className="h-3 w-3" /> Verified
                    </span>
                  )}
                </div>
                <h1 className="truncate text-xl font-bold leading-tight tracking-tight sm:text-2xl">{currentUser.display_name}</h1>
                <p className="mt-1 truncate text-[11px] text-blue-100 sm:text-xs">{currentUser.email}</p>
                <p className="mt-1 text-[10px] capitalize text-white/75">{currentUser.role} account · GovTrack</p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2 sm:flex sm:shrink-0">
              <button
                onClick={() => onNavigate("/create")}
                className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-lg bg-white px-3.5 py-2 text-[11px] font-bold text-[#0645C0] shadow-sm transition hover:bg-blue-50 sm:px-4"
              >
                <Plus className="h-4 w-4" /> Launch a poll
              </button>
              <button
                onClick={handleLogout}
                className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-lg border border-white/30 bg-white/10 px-3.5 py-2 text-[11px] font-semibold text-white transition hover:bg-white/20 sm:px-4"
              >
                <LogOut className="h-3.5 w-3.5" /> Sign out
              </button>
            </div>
          </div>
        </section>

        {/* At-a-glance metrics */}
        <section className="grid grid-cols-3 gap-2.5 sm:gap-3" aria-label="Account activity summary">
          {[
            { label: "Votes cast", value: myVotesHistory.length, icon: VoteIcon, tone: "text-[#1558D6]", bg: "bg-blue-50" },
            { label: "Polls created", value: myCreatedPolls.length, icon: FileText, tone: "text-emerald-600", bg: "bg-emerald-50" },
            { label: "Unread alerts", value: unreadCount, icon: Bell, tone: "text-amber-600", bg: "bg-amber-50" }
          ].map(item => (
            <div key={item.label} className="min-w-0 rounded-xl border border-[#E0E6ED] bg-white p-3 shadow-[0_3px_12px_rgba(15,23,42,0.035)] sm:flex sm:items-center sm:gap-3 sm:p-4">
              <span className={`mb-2 flex h-8 w-8 items-center justify-center rounded-lg sm:mb-0 sm:h-10 sm:w-10 ${item.bg}`}>
                <item.icon className={`h-4 w-4 ${item.tone}`} />
              </span>
              <span className="block min-w-0">
                <span className="block text-lg font-bold leading-none tabular-nums text-[#17212B] sm:text-2xl">{item.value}</span>
                <span className="mt-1 block truncate text-[9px] font-medium text-[#75808B] sm:text-[10px]">{item.label}</span>
              </span>
            </div>
          ))}
        </section>

        {/* Responsive dashboard navigation */}
        <section className="overflow-hidden rounded-xl border border-[#E0E6ED] bg-white shadow-[0_3px_12px_rgba(15,23,42,0.03)]">
          <div className="flex items-center justify-between border-b border-[#EEF1F4] px-3.5 py-3 sm:px-5">
            <div>
              <h2 className="text-xs font-bold text-[#202B36] sm:text-sm">Your activity</h2>
              <p className="mt-0.5 text-[9px] text-[#87919B] sm:text-[10px]">Manage your participation on GovTrack</p>
            </div>
            <Activity className="h-4 w-4 text-[#8B98A5]" />
          </div>
          <nav className="grid grid-cols-3 gap-1 p-1.5 sm:gap-2 sm:p-2" aria-label="Dashboard sections">
            {tabs.map(tab => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  aria-current={active ? "page" : undefined}
                  className={`flex min-w-0 flex-col items-center justify-center gap-1 rounded-lg px-1.5 py-2.5 text-center transition sm:flex-row sm:gap-2 sm:py-3 ${active ? "bg-[#EAF1FF] text-[#1558D6]" : "text-[#66727E] hover:bg-[#F5F7FA]"}`}
                >
                  <span className="flex items-center gap-1.5">
                    <Icon className="h-4 w-4 shrink-0" />
                    <span className="text-[10px] font-bold sm:text-xs">{tab.label}</span>
                  </span>
                  <span className={`rounded-full px-1.5 py-0.5 text-[9px] font-bold tabular-nums ${active ? "bg-white text-[#1558D6]" : "bg-[#F0F3F6] text-[#687583]"}`}>{tab.count}</span>
                </button>
              );
            })}
          </nav>
        </section>

        <main className="min-h-[220px]">
          {loading ? (
            <div className="flex min-h-[220px] items-center justify-center gap-2 rounded-xl border border-[#E0E6ED] bg-white text-[11px] text-[#788491]">
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-[#D7E3F5] border-t-[#1558D6]" />
              Loading your dashboard…
            </div>
          ) : activeTab === "history" ? (
            myVotesHistory.length > 0 ? (
              <>
                {/* Compact vote cards for phones */}
                <div className="space-y-2.5 md:hidden">
                  {myVotesHistory.map(v => (
                    <article key={v.id} className="rounded-xl border border-[#E0E6ED] bg-white p-3.5 shadow-[0_3px_12px_rgba(15,23,42,0.03)]">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="text-[9px] font-semibold uppercase tracking-wide text-[#87919B]">Poll question</p>
                          <h3 className="mt-1 text-xs font-bold leading-snug text-[#202B36]">{v.poll_title}</h3>
                        </div>
                        <span className="shrink-0 rounded-lg bg-blue-50 p-2 text-[#1558D6]"><VoteIcon className="h-4 w-4" /></span>
                      </div>
                      <div className="mt-3 rounded-lg bg-[#F5F8FC] px-3 py-2">
                        <p className="text-[9px] font-medium text-[#83909C]">Your selection</p>
                        <p className="mt-0.5 text-[11px] font-bold text-[#263746]">{v.voted_option_label}</p>
                      </div>
                      <div className="mt-3 flex items-center justify-between gap-2">
                        <span className="text-[9px] text-[#87919B]">{new Date(v.created_at).toLocaleDateString()}</span>
                        <button onClick={() => onNavigate(`/polls/${v.poll_id}`)} className="inline-flex min-h-8 items-center gap-1 rounded-lg bg-[#1558D6] px-3 py-1.5 text-[10px] font-semibold text-white transition hover:bg-[#0645C0]">
                          View poll <ChevronRight className="h-3 w-3" />
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
                {/* Full data table on larger screens */}
                <div className="hidden overflow-hidden rounded-xl border border-[#E0E6ED] bg-white shadow-sm md:block">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="border-b border-[#E7ECF1] bg-[#F5F8FC] text-[10px] font-bold uppercase tracking-wide text-[#617080]">
                        <tr>
                          <th className="p-4">Poll title</th><th className="p-4">Your choice</th><th className="p-4">Tracking code</th><th className="p-4">Date voted</th><th className="p-4 text-right">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#EEF1F4] text-[#465360]">
                        {myVotesHistory.map(v => (
                          <tr key={v.id} className="transition hover:bg-[#F8FAFC]">
                            <td className="p-4"><button onClick={() => onNavigate(`/polls/${v.poll_id}`)} className="block max-w-sm truncate text-left font-bold text-[#243445] hover:text-[#1558D6]">{v.poll_title}</button></td>
                            <td className="p-4 font-semibold">{v.voted_option_label}</td>
                            <td className="p-4 font-mono text-[10px] text-[#87919B]">{v.ip_hash_identifier}</td>
                            <td className="p-4 text-[#75808B]">{new Date(v.created_at).toLocaleDateString()}</td>
                            <td className="p-4 text-right"><button onClick={() => onNavigate(`/polls/${v.poll_id}`)} className="rounded-lg bg-blue-50 px-3 py-1.5 text-[10px] font-bold text-[#1558D6] hover:bg-blue-100">View poll</button></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </>
            ) : (
              <div className="rounded-xl border border-dashed border-[#CBD6E2] bg-white px-5 py-12 text-center">
                <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-[#1558D6]"><History className="h-5 w-5" /></span>
                <h3 className="mt-3 text-sm font-bold text-[#263746]">No votes yet</h3>
                <p className="mx-auto mt-1 max-w-xs text-[11px] leading-relaxed text-[#82909D]">Explore active polls and make your voice count.</p>
                <button onClick={() => onNavigate("/polls")} className="mt-4 inline-flex min-h-10 items-center gap-2 rounded-lg bg-[#1558D6] px-4 py-2 text-[11px] font-bold text-white hover:bg-[#0645C0]">Browse polls <ChevronRight className="h-3.5 w-3.5" /></button>
              </div>
            )
          ) : activeTab === "created" ? (
            myCreatedPolls.length > 0 ? (
              <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
                {myCreatedPolls.map(poll => <PollCard key={poll.id} poll={poll} onSelect={id => onNavigate(`/polls/${id}`)} />)}
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-[#CBD6E2] bg-white px-5 py-12 text-center">
                <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-[#1558D6]"><FileText className="h-5 w-5" /></span>
                <h3 className="mt-3 text-sm font-bold text-[#263746]">You haven't created any polls</h3>
                <p className="mx-auto mt-1 max-w-xs text-[11px] leading-relaxed text-[#82909D]">Start a public conversation by creating your first poll.</p>
                <button onClick={() => onNavigate("/create")} className="mt-4 inline-flex min-h-10 items-center gap-2 rounded-lg bg-[#1558D6] px-4 py-2 text-[11px] font-bold text-white hover:bg-[#0645C0]"><Plus className="h-3.5 w-3.5" /> Create a poll</button>
              </div>
            )
          ) : (
            <div className="space-y-3">
              <div className="flex flex-col gap-2 rounded-xl border border-[#E0E6ED] bg-white p-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-4">
                <div>
                  <h3 className="text-xs font-bold text-[#263746]">Notifications</h3>
                  <p className="mt-0.5 text-[10px] text-[#82909D]">Updates about your polls and activity.</p>
                </div>
                {unreadCount > 0 && <button onClick={handleMarkAllRead} className="inline-flex min-h-9 items-center justify-center gap-1.5 self-start rounded-lg border border-[#DCE4EC] px-3 py-2 text-[10px] font-bold text-[#526170] hover:bg-[#F5F8FC] sm:self-auto"><CheckCheck className="h-3.5 w-3.5" /> Mark all as read</button>}
              </div>
              {notifications.length > 0 ? (
                <div className="space-y-2">
                  {notifications.map(n => {
                    const Icon = n.type === "comment" ? MessageSquare : TrendingUp;
                    return (
                      <article key={n.id} onClick={async () => { if (!n.is_read) await handleMarkAsRead(n.id); onNavigate(`/polls/${n.poll_id}`); }} className={`relative flex cursor-pointer items-start gap-3 rounded-xl border bg-white p-3.5 shadow-[0_3px_12px_rgba(15,23,42,0.025)] transition hover:border-[#B9CBE0] ${n.is_read ? "border-[#E0E6ED]" : "border-blue-200 bg-blue-50/40"}`}>
                        <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${n.type === "comment" ? "bg-blue-50 text-blue-600" : "bg-amber-50 text-amber-600"}`}><Icon className="h-4 w-4" /></span>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center justify-between gap-1.5">
                            <h4 className="text-[10px] font-bold text-[#263746]">{n.type === "comment" ? "New comment" : "Poll activity"}</h4>
                            <time className="text-[9px] text-[#87919B]">{new Date(n.created_at).toLocaleString()}</time>
                          </div>
                          <p className="mt-1 text-[11px] leading-relaxed text-[#5D6B78]">{n.message}</p>
                          <span className="mt-2 inline-flex items-center gap-1 text-[9px] font-bold text-[#1558D6]">Open poll <ChevronRight className="h-3 w-3" /></span>
                        </div>
                        {!n.is_read && <button aria-label="Mark notification as read" onClick={async e => { e.stopPropagation(); await handleMarkAsRead(n.id); }} className="rounded-lg border border-[#E1E7ED] bg-white p-2 text-[#718090] hover:text-[#1558D6]"><Check className="h-3.5 w-3.5" /></button>}
                      </article>
                    );
                  })}
                </div>
              ) : (
                <div className="rounded-xl border border-dashed border-[#CBD6E2] bg-white px-5 py-12 text-center">
                  <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-[#1558D6]"><Inbox className="h-5 w-5" /></span>
                  <h3 className="mt-3 text-sm font-bold text-[#263746]">You're all caught up</h3>
                  <p className="mt-1 text-[11px] text-[#82909D]">New updates will appear here.</p>
                </div>
              )}
            </div>
          )}
        </main>
      </div>
    </div>
  );
};
