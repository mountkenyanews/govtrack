/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Activity, CalendarDays, ChevronRight, Clock3, Globe, Search, Vote } from "lucide-react";
import { getCountryFlag, getPerfectPoliticianImage } from "../components/Shared";
import { Poll } from "../types";
import { api } from "../utils/api";

interface ElectionsViewProps {
  onNavigate: (path: string) => void;
}

type StatusFilter = "all" | "active" | "scheduled" | "closed";
type SortOrder = "Most votes" | "Closing soon" | "Most recent";
type PublishedElectionPoll = Poll & { status: Exclude<Poll["status"], "draft"> };

const statusLabels: Record<Exclude<StatusFilter, "all">, string> = {
  active: "Live",
  scheduled: "Upcoming",
  closed: "Closed",
};

const statusStyles: Record<Exclude<StatusFilter, "all">, string> = {
  active: "border-emerald-200 bg-emerald-50 text-emerald-700",
  scheduled: "border-amber-200 bg-amber-50 text-amber-700",
  closed: "border-slate-200 bg-slate-100 text-slate-600",
};

const formatDate = (date: string) =>
  new Date(date).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

export const ElectionsView: React.FC<ElectionsViewProps> = ({ onNavigate }) => {
  const [polls, setPolls] = useState<PublishedElectionPoll[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [countryFilter, setCountryFilter] = useState("All countries");
  const [sortOrder, setSortOrder] = useState<SortOrder>("Most votes");

  const loadElections = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const list = await api.getPolls({ category: "Election", status: "all" });
      setPolls(list.filter(
        (poll): poll is PublishedElectionPoll =>
          poll.category === "Election" && poll.status !== "draft",
      ));
    } catch (err) {
      console.error("Unable to load election polls", err);
      setError(err instanceof Error ? err.message : "Election polls could not be loaded.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadElections();
  }, [loadElections]);

  const counts = useMemo(() => ({
    active: polls.filter((poll) => poll.status === "active").length,
    scheduled: polls.filter((poll) => poll.status === "scheduled").length,
    closed: polls.filter((poll) => poll.status === "closed").length,
    votes: polls.reduce((total, poll) => total + poll.total_votes, 0),
  }), [polls]);

  const countries = useMemo(
    () => Array.from(new Set(polls.map((poll) => poll.country).filter(Boolean))).sort(),
    [polls],
  );

  const visiblePolls = useMemo(() => {
    const query = search.trim().toLowerCase();
    const filtered = polls.filter((poll) => {
      const matchesSearch = !query
        || poll.title.toLowerCase().includes(query)
        || poll.description.toLowerCase().includes(query);
      const matchesStatus = statusFilter === "all" || poll.status === statusFilter;
      const matchesCountry = countryFilter === "All countries" || poll.country === countryFilter;
      return matchesSearch && matchesStatus && matchesCountry;
    });

    return filtered.sort((a, b) => {
      if (sortOrder === "Most recent") {
        return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      }
      if (sortOrder === "Closing soon") {
        const aClose = a.closes_at ? new Date(a.closes_at).getTime() : Number.POSITIVE_INFINITY;
        const bClose = b.closes_at ? new Date(b.closes_at).getTime() : Number.POSITIVE_INFINITY;
        return aClose - bClose;
      }
      return b.total_votes - a.total_votes;
    });
  }, [polls, search, statusFilter, countryFilter, sortOrder]);

  const statusTabs: { value: StatusFilter; label: string; count: number }[] = [
    { value: "all", label: "All elections", count: polls.length },
    { value: "active", label: "Live", count: counts.active },
    { value: "scheduled", label: "Upcoming", count: counts.scheduled },
    { value: "closed", label: "Closed", count: counts.closed },
  ];

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-7">
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0A1628] via-[#174EBD] to-[#2563EB] p-6 sm:p-8 lg:p-10 text-white shadow-[0_20px_50px_rgba(15,23,42,0.14)]">
        <div aria-hidden="true" className="pointer-events-none absolute -right-20 -top-24 h-80 w-80 rounded-full bg-white/10 blur-2xl" />
        <div aria-hidden="true" className="pointer-events-none absolute -bottom-28 right-1/4 h-64 w-64 rounded-full bg-cyan-300/10 blur-2xl" />
        <div className="relative z-10 grid gap-8 lg:grid-cols-[1fr_auto] lg:items-end">
          <div className="max-w-2xl space-y-4">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-semibold text-blue-100">
              <Activity className="h-3.5 w-3.5" />
              GovTrack election tracker
            </span>
            <div className="space-y-2">
              <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl lg:text-5xl">Election polls</h1>
              <p className="max-w-xl text-sm leading-relaxed text-blue-100 sm:text-base">
                Follow public opinion across live races, upcoming elections, and past results—all in one place.
              </p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:min-w-[340px]">
            <div className="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-sm">
              <span className="text-xs font-medium text-blue-100">Elections tracked</span>
              <strong className="mt-1 block text-2xl font-bold">{polls.length.toLocaleString()}</strong>
            </div>
            <div className="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-sm">
              <span className="text-xs font-medium text-blue-100">Countries</span>
              <strong className="mt-1 block text-2xl font-bold">{countries.length.toLocaleString()}</strong>
            </div>
            <div className="col-span-2 flex items-center justify-between rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-sm">
              <span className="inline-flex items-center gap-2 text-sm font-medium text-blue-100">
                <Vote className="h-4 w-4" />
                Votes recorded
              </span>
              <strong className="text-xl font-bold">{counts.votes.toLocaleString()}</strong>
            </div>
          </div>
        </div>
      </section>

      <section aria-label="Election poll summary" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          { label: "Total elections", value: polls.length, icon: Globe, accent: "text-blue-700 bg-blue-50" },
          { label: "Live now", value: counts.active, icon: Activity, accent: "text-emerald-700 bg-emerald-50" },
          { label: "Upcoming", value: counts.scheduled, icon: CalendarDays, accent: "text-amber-700 bg-amber-50" },
          { label: "Closed", value: counts.closed, icon: Clock3, accent: "text-slate-600 bg-slate-100" },
        ].map(({ label, value, icon: Icon, accent }) => (
          <div key={label} className="flex items-center gap-3 rounded-2xl border border-slate-100 bg-white p-4 shadow-[0_8px_24px_rgba(15,23,42,0.035)] sm:p-5">
            <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${accent}`}>
              <Icon className="h-5 w-5" />
            </span>
            <div className="min-w-0">
              <strong className="block text-xl font-bold text-slate-900">{value.toLocaleString()}</strong>
              <span className="text-xs font-medium text-slate-500">{label}</span>
            </div>
          </div>
        ))}
      </section>

      <section className="space-y-4">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="text-xs font-bold uppercase tracking-[0.16em] text-blue-700">Public opinion</span>
            <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">Explore election polls</h2>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row">
            <label className="relative block sm:w-64">
              <Search aria-hidden="true" className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search election polls"
                aria-label="Search election polls"
                className="w-full rounded-full border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm text-slate-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </label>
            <label className="sr-only" htmlFor="election-country">Filter by country</label>
            <select
              id="election-country"
              value={countryFilter}
              onChange={(event) => setCountryFilter(event.target.value)}
              className="rounded-full border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            >
              <option>All countries</option>
              {countries.map((country) => <option key={country}>{country}</option>)}
            </select>
            <label className="sr-only" htmlFor="election-sort">Sort election polls</label>
            <select
              id="election-sort"
              value={sortOrder}
              onChange={(event) => setSortOrder(event.target.value as SortOrder)}
              className="rounded-full border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            >
              <option>Most votes</option>
              <option>Closing soon</option>
              <option>Most recent</option>
            </select>
          </div>
        </div>

        <div className="flex gap-2 overflow-x-auto border-b border-slate-200 pb-3">
          {statusTabs.map((tab) => (
            <button
              key={tab.value}
              type="button"
              onClick={() => setStatusFilter(tab.value)}
              aria-pressed={statusFilter === tab.value}
              className={`inline-flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition ${
                statusFilter === tab.value
                  ? "bg-[#0A1628] text-white"
                  : "bg-white text-slate-600 hover:bg-blue-50 hover:text-blue-700"
              }`}
            >
              {tab.label}
              <span className={`rounded-full px-2 py-0.5 text-[11px] ${
                statusFilter === tab.value ? "bg-white/15 text-white" : "bg-slate-100 text-slate-500"
              }`}>
                {tab.count}
              </span>
            </button>
          ))}
        </div>

        {loading ? (
          <div className="grid gap-5 md:grid-cols-2">
            {[1, 2, 3, 4].map((item) => (
              <div key={item} className="h-72 animate-pulse rounded-2xl border border-slate-100 bg-white" />
            ))}
          </div>
        ) : error ? (
          <div role="alert" className="rounded-2xl border border-red-200 bg-red-50 px-6 py-10 text-center">
            <p className="font-semibold text-red-800">Election polls are unavailable</p>
            <p className="mt-1 text-sm text-red-700">{error}</p>
            <button
              type="button"
              onClick={() => void loadElections()}
              className="mt-4 rounded-full bg-red-700 px-5 py-2 text-sm font-semibold text-white transition hover:bg-red-800"
            >
              Try again
            </button>
          </div>
        ) : visiblePolls.length > 0 ? (
          <div className="grid gap-5 md:grid-cols-2">
            {visiblePolls.map((poll) => {
              const status = poll.status;
              const rankedOptions = [...poll.options].sort((a, b) => b.vote_count - a.vote_count);

              return (
                <article
                  key={poll.id}
                  className="group flex min-w-0 flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_8px_30px_rgba(15,23,42,0.04)] transition duration-200 hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-[0_16px_40px_rgba(15,23,42,0.09)]"
                >
                  <div className="h-1.5 bg-gradient-to-r from-[#0A1628] via-blue-600 to-cyan-400" />
                  <div className="flex flex-1 flex-col p-5 sm:p-6">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-2">
                        <span className="text-xl" aria-label={poll.country}>{getCountryFlag(poll.country)}</span>
                        <span className="truncate text-sm font-semibold text-slate-600">{poll.country}</span>
                      </div>
                      <span className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold ${statusStyles[status]}`}>
                        <span className={`h-1.5 w-1.5 rounded-full ${status === "active" ? "animate-pulse bg-emerald-500" : status === "scheduled" ? "bg-amber-500" : "bg-slate-400"}`} />
                        {statusLabels[status]}
                      </span>
                    </div>

                    <div className="mt-4">
                      <h3 className="text-lg font-bold leading-snug text-slate-900 transition-colors group-hover:text-blue-800">
                        {poll.title}
                      </h3>
                      {poll.description && (
                        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-slate-500">{poll.description}</p>
                      )}
                    </div>

                    <div className="mt-5 flex items-center justify-between rounded-xl bg-slate-50 px-3.5 py-3 text-xs">
                      <span className="inline-flex items-center gap-1.5 font-medium text-slate-600">
                        <CalendarDays className="h-4 w-4 text-blue-600" />
                        {poll.closes_at ? `${status === "closed" ? "Closed" : "Closes"} ${formatDate(poll.closes_at)}` : "No closing date"}
                      </span>
                      <span className="font-semibold text-slate-700">{poll.total_votes.toLocaleString()} votes</span>
                    </div>

                    <div className="mt-5 flex-1">
                      <div className="mb-3 flex items-center justify-between">
                        <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Candidate standings</span>
                        <span className="text-[11px] text-slate-400">Vote share</span>
                      </div>
                      {rankedOptions.length > 0 ? (
                        <div className="space-y-3">
                          {rankedOptions.slice(0, 3).map((option) => {
                            const percentage = poll.total_votes > 0
                              ? Math.min((option.vote_count / poll.total_votes) * 100, 100)
                              : 0;
                            const imageUrl = getPerfectPoliticianImage(option.label, option.photo_url);

                            return (
                              <div key={option.id}>
                                <div className="mb-1.5 flex items-center gap-2">
                                  <img
                                    src={imageUrl}
                                    alt=""
                                    aria-hidden="true"
                                    className="h-7 w-7 shrink-0 rounded-full object-cover ring-1 ring-slate-200"
                                    referrerPolicy="no-referrer"
                                  />
                                  <span className="min-w-0 flex-1 truncate text-sm font-semibold text-slate-700">
                                    {option.label}
                                    {option.party && <span className="ml-1.5 text-xs font-normal text-slate-400">{option.party}</span>}
                                  </span>
                                  <span className="text-xs font-bold tabular-nums text-slate-700">{percentage.toFixed(1)}%</span>
                                </div>
                                <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                                  <div
                                    className="h-full rounded-full transition-[width] duration-500"
                                    style={{ width: `${percentage}%`, backgroundColor: option.party_color || "#2563EB" }}
                                  />
                                </div>
                              </div>
                            );
                          })}
                          {rankedOptions.length > 3 && (
                            <p className="text-right text-xs font-medium text-slate-400">+{rankedOptions.length - 3} more candidates</p>
                          )}
                        </div>
                      ) : (
                        <p className="rounded-xl bg-slate-50 px-4 py-5 text-center text-sm text-slate-500">Candidate details are not available yet.</p>
                      )}
                    </div>

                    <div className="mt-5 border-t border-slate-100 pt-4">
                      <button
                        type="button"
                        onClick={() => onNavigate(`/polls/${poll.id}`)}
                        className="flex w-full items-center justify-between rounded-xl bg-blue-50 px-4 py-3 text-sm font-bold text-blue-800 transition hover:bg-blue-100"
                      >
                        <span>{status === "active" ? "Vote in this poll" : "View poll details"}</span>
                        <ChevronRight className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-700">
              <Globe className="h-6 w-6" />
            </span>
            <h3 className="mt-4 text-lg font-bold text-slate-900">
              {polls.length === 0 ? "No election polls yet" : "No matching election polls"}
            </h3>
            <p className="mx-auto mt-1 max-w-md text-sm text-slate-500">
              {polls.length === 0
                ? "Election polls will appear here when they are published."
                : "Try another search or adjust your filters to see more polls."}
            </p>
            {polls.length > 0 && (search || statusFilter !== "all" || countryFilter !== "All countries") && (
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setStatusFilter("all");
                  setCountryFilter("All countries");
                }}
                className="mt-4 text-sm font-semibold text-blue-700 hover:text-blue-900"
              >
                Clear filters
              </button>
            )}
          </div>
        )}
      </section>
    </main>
  );
};
