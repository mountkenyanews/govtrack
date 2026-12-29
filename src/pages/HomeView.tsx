/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from "react";
import { Poll, Politician, NewsItem, PlatformStats } from "../types";
import { api, getSavedUser } from "../utils/api";
import { PoliticianAvatar, getPerfectPoliticianImage } from "../components/Shared";
import {
  Vote,
  TrendingUp,
  ArrowRight,
  ArrowLeft,
  ArrowUpRight,
  Sparkles,
  Globe,
  Activity,
  Users,
  BarChart3,
  Newspaper,
  Compass,
  ShieldCheck,
  MessageSquare,
  Star,
  CheckCircle2,
  Building2,
  Clock,
  Menu,
  X
} from "lucide-react";

interface HomeViewProps {
  onNavigate: (path: string) => void;
}

interface FeatureTool {
  title: string;
  description: string;
  path: string;
  icon: React.ComponentType<{ className?: string }>;
}

interface MissionPillar {
  id: string;
  label: string;
  badge: string;
  summary: string;
  path: string;
}

interface CivicVoice {
  name: string;
  role: string;
  headline: string;
  quote: string;
  image: string;
}

export const HomeView: React.FC<HomeViewProps> = ({ onNavigate }) => {
  const [polls, setPolls] = useState<Poll[]>([]);
  const [politicians, setPoliticians] = useState<Politician[]>([]);
  const [news, setNews] = useState<NewsItem[]>([]);
  const [stats, setStats] = useState<PlatformStats>({
    totalPolls: 18,
    totalVotes: 54490,
    countriesCount: 12,
    activePollsCount: 6
  });

  const [selectedMissionId, setSelectedMissionId] = useState<string>("polls");
  const [voiceIndex, setVoiceIndex] = useState<number>(0);
  const [isHeroMenuOpen, setIsHeroMenuOpen] = useState(false);
  const [heroImageUrl, setHeroImageUrl] = useState("/images/herosection.png");
  const featuresTrackRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const loadHomeData = async () => {
      try {
        const currentUser = getSavedUser();
        const [allPollsData, politiciansData, newsData, adminStats] = await Promise.all([
          api.getPolls({}).catch(() => []),
          api.getPoliticians({ sort: "Approval Rating (High→Low)" }).catch(() => []),
          api.getNews().catch(() => []),
          currentUser?.role === "admin" ? api.getAdminStats().catch(() => null) : Promise.resolve(null)
        ]);

        const pollsList = Array.isArray(allPollsData) ? allPollsData : [];
        const activePolls = pollsList.filter((p) => p.status === "active");
        setPolls(activePolls);

        const polsList = Array.isArray(politiciansData) ? politiciansData : [];
        setPoliticians(polsList);

        if (Array.isArray(newsData)) setNews(newsData.slice(0, 3));

        if (adminStats?.stats) {
          setStats(adminStats.stats);
        } else if (pollsList.length > 0) {
          const totalVotes = pollsList.reduce((sum, p) => sum + (p.total_votes || 0), 0);
          const countries = new Set([
            ...pollsList.map((p) => p.country).filter((c) => c && c !== "Global"),
            ...polsList.map((p) => p.country).filter((c) => c && c !== "Global")
          ]);
          setStats({
            totalPolls: pollsList.length,
            totalVotes,
            countriesCount: Math.max(countries.size, 1),
            activePollsCount: activePolls.length
          });
        }
      } catch (err) {
        console.error("Home data sync warning:", err);
      }
    };

    loadHomeData();
  }, []);

  useEffect(() => {
    let isMounted = true;

    const loadHeroImage = async () => {
      try {
        const settings = await api.getSettings();
        if (isMounted && settings?.hero_image_url?.trim()) {
          setHeroImageUrl(settings.hero_image_url.trim());
        }
      } catch (err) {
        console.error("Hero image settings could not be loaded:", err);
      }
    };

    const handleSettingsChange = () => {
      void loadHeroImage();
    };

    void loadHeroImage();
    window.addEventListener("govtrack_settings_change", handleSettingsChange);

    return () => {
      isMounted = false;
      window.removeEventListener("govtrack_settings_change", handleSettingsChange);
    };
  }, []);

  const featuredPoll = polls.find((p) => p.is_featured && p.status === "active") || polls[0];

  const featureTools: FeatureTool[] = [
    {
      title: "Live Political Polling",
      description:
        "Vote in single-choice, multiple-choice, yes/no, and approval rating polls with real-time tallies and IP-verified duplicate protection.",
      path: "/polls",
      icon: Vote
    },
    {
      title: "Politician Approval Index",
      description:
        "Inspect leader profiles, party affiliations, dynamic approval ratings computed from active polls, and verified development timelines.",
      path: "/politicians",
      icon: Users
    },
    {
      title: "Election & Policy Analytics",
      description:
        "Explore live referendum debates, archived election outcomes, regional breakdowns, and device-level participation metrics.",
      path: "/results",
      icon: BarChart3
    },
    {
      title: "AI Timeline & Poll Builder",
      description:
        "Powered by LLaMA 3.3 70B and Wikipedia resolution to auto-fill leader dossiers, generate timelines, and draft public polls in seconds.",
      path: "/create",
      icon: Sparkles
    },
    {
      title: "Verified Civic News Feed",
      description:
        "Read curated political news reports across regions linked directly to active public opinion polls for immediate citizen feedback.",
      path: "/news",
      icon: Newspaper
    }
  ];

  const missionPillars: MissionPillar[] = [
    {
      id: "polls",
      label: "Active Polls",
      badge: `${stats.activePollsCount} Live Polls`,
      summary: `Track ${stats.activePollsCount} open national and regional polls across elections, cabinet performance, and constitutional bills with instant verified vote tallies.`,
      path: "/polls"
    },
    {
      id: "leaders",
      label: "Leader Profiles",
      badge: `${politicians.length || 12}+ Leaders`,
      summary:
        "Compare elected officials side by side with dynamically calculated approval scores, verified biographies, and public performance records.",
      path: "/politicians"
    },
    {
      id: "parties",
      label: "Party Registry",
      badge: "Multi-Region",
      summary:
        "Explore automatic political party registries with color-coded coalitions, leadership rosters, and country-level representation.",
      path: "/politicians"
    },
    {
      id: "policy",
      label: "Policy Debates",
      badge: "Open Bills",
      summary:
        "Measure real citizen sentiment on taxation, healthcare, infrastructure, and county budgets before policies are enacted.",
      path: "/policy"
    },
    {
      id: "timelines",
      label: "Dev Timelines",
      badge: "Past → Future",
      summary:
        "Audit past promises, ongoing projects, and upcoming milestones with community-suggested and moderator-verified development logs.",
      path: "/politicians"
    },
    {
      id: "news",
      label: "News Insights",
      badge: "Fact Reports",
      summary:
        "Connect breaking political journalism directly to structured polls so readers move seamlessly from reporting to civic participation.",
      path: "/news"
    }
  ];

  const activeMission = missionPillars.find((m) => m.id === selectedMissionId) || missionPillars[0];

  const civicVoices: CivicVoice[] = [
    {
      name: "Dr. Samuel Kamau",
      role: "Senior Governance & Policy Analyst",
      headline: "GovTrack turns fragmented political debate into verifiable public metrics.",
      quote:
        "GovTrack has transformed how our research desk tracks citizen sentiment between election cycles. Combining live approval polling, party registries, and past-to-future development timelines in one transparent workspace gives analysts and voters reliable clarity every single day.",
      image: "/images/testimonial-analyst.jpg"
    },
    {
      name: "Claire Wanjiku",
      role: "Investigative Parliamentary Journalist",
      headline: "Linking breaking civic reporting directly to live polls boosts reader engagement.",
      quote:
        "Instead of guessing how citizens react to a new finance bill or county initiative, we embed and link GovTrack polls straight from our newsroom coverage. Duplicate-vote filtering and real-time breakdowns make every story measurably sharper.",
      image: "/images/testimonial-journalist.jpg"
    }
  ];

  const activeVoice = civicVoices[voiceIndex];

  const scrollFeatures = (direction: "left" | "right") => {
    const container = featuresTrackRef.current;
    if (!container) return;
    const offset = direction === "left" ? -320 : 320;
    container.scrollBy({ left: offset, behavior: "smooth" });
  };

  const cycleVoice = (delta: number) => {
    setVoiceIndex((prev) => (prev + delta + civicVoices.length) % civicVoices.length);
  };

  const heroLeaderAvatars = politicians.slice(0, 4);
  const trackedPoliticians = politicians.slice(0, 12);

  return (
    <div className="relative overflow-hidden bg-white text-[#111827]">
      {/* Subtle Ambient Radial Glows & Dashed Rings matching the design */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 right-[-10%] w-[520px] h-[520px] rounded-full bg-[radial-gradient(circle,rgba(124,92,255,0.12)_0%,transparent_70%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none hidden md:block absolute top-[430px] -left-28 w-64 h-64 rounded-full border border-dashed border-slate-200/90"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none hidden md:block absolute top-[420px] -right-24 w-72 h-72 rounded-full border border-dashed border-slate-200/80 bg-[radial-gradient(circle,rgba(124,92,255,0.09)_0%,transparent_70%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none hidden md:block absolute top-[1480px] -left-28 w-72 h-72 rounded-full border border-dashed border-slate-200/90"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none hidden md:block absolute top-[1720px] -right-24 w-64 h-64 rounded-full border border-dashed border-slate-200/90"
      />

      {/* SECTION 1: HERO */}
      <section className="landing-hero relative isolate w-full overflow-hidden bg-[#0738C5] text-white">
        <img
          src={heroImageUrl}
          alt=""
          aria-hidden="true"
          className="landing-hero-image absolute inset-0 h-full w-full object-cover"
        />
        <div
          aria-hidden="true"
          className="landing-hero-shade absolute inset-y-0 left-0 w-[65%] bg-gradient-to-r from-[#041D70]/55 via-[#041D70]/20 to-transparent"
        />

        <header className="absolute inset-x-0 top-0 z-20">
          <div className="flex h-16 items-center justify-between px-5 sm:px-8 lg:h-20 lg:px-14">
            <button
              onClick={() => onNavigate("/")}
              className="shrink-0 text-left text-lg font-bold tracking-tight text-white sm:text-xl"
            >
              GovTrack
            </button>

            <nav className="hidden items-center gap-7 md:flex lg:gap-10">
              {[
                { label: "Home", path: "/" },
                { label: "Polls", path: "/polls" },
                { label: "Elections", path: "/elections" },
                { label: "Politicians", path: "/politicians" }
              ].map((item) => (
                <button
                  key={item.path}
                  onClick={() => onNavigate(item.path)}
                  className="text-sm font-medium text-white transition-opacity hover:opacity-75"
                >
                  {item.label}
                </button>
              ))}
            </nav>

            <div className="flex items-center gap-3 sm:gap-5">
              <button
                onClick={() => onNavigate("/login")}
                className="text-sm font-medium text-white transition-opacity hover:opacity-75"
              >
                Sign In
              </button>
              <button
                onClick={() => setIsHeroMenuOpen((open) => !open)}
                aria-label={isHeroMenuOpen ? "Close menu" : "Open menu"}
                aria-expanded={isHeroMenuOpen}
                className="flex h-10 w-10 items-center justify-center text-white"
              >
                {isHeroMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
              </button>
            </div>
          </div>

          {isHeroMenuOpen && (
            <nav className="absolute right-5 top-full min-w-44 rounded-xl bg-[#06277F]/95 p-2 shadow-lg backdrop-blur-sm sm:right-8">
              {[
                { label: "Home", path: "/" },
                { label: "Polls", path: "/polls" },
                { label: "Elections", path: "/elections" },
                { label: "Politicians", path: "/politicians" }
              ].map((item) => (
                <button
                  key={item.path}
                  onClick={() => {
                    setIsHeroMenuOpen(false);
                    onNavigate(item.path);
                  }}
                  className="block w-full rounded-lg px-3 py-2 text-left text-sm font-medium text-white hover:bg-white/10"
                >
                  {item.label}
                </button>
              ))}
            </nav>
          )}
        </header>

        <div className="landing-hero-content relative z-10 flex h-full items-center px-6 pt-12 sm:px-10 lg:px-16">
          <div className="landing-hero-copy max-w-xl">
            <h1 className="text-3xl leading-none font-bold tracking-[0.035em] sm:text-5xl sm:tracking-[0.06em] lg:text-6xl">
              GOVTRACK
            </h1>
            <p className="mt-3 max-w-lg text-sm leading-relaxed text-white/95 sm:mt-5 sm:text-base lg:text-lg">
              Track the pulse of democracy with real-time polls, election tracking, and public policy insights.
            </p>
            <button
              onClick={() => onNavigate("/polls")}
              className="mt-5 rounded-full border border-white/90 px-6 py-2 text-xs font-semibold tracking-[0.12em] text-white transition-colors hover:bg-white hover:text-[#0738C5] sm:mt-7 sm:px-7 sm:py-2.5"
            >
              VOTE LIVE
            </button>
          </div>
        </div>
      </section>

      {trackedPoliticians.length > 0 && (
        <section
          aria-labelledby="tracked-politicians-title"
          className="relative z-10 py-10 sm:py-14"
        >
          <div className="mx-auto mb-6 flex max-w-7xl items-end justify-between gap-4 px-4 sm:px-6 lg:px-8">
            <div>
              <span className="block text-xs font-semibold text-[#7C5CFF]">Leadership index</span>
              <h2
                id="tracked-politicians-title"
                className="mt-1 text-2xl font-bold tracking-tight text-[#111827] sm:text-3xl"
              >
                Tracked Politicians
              </h2>
            </div>
            <button
              onClick={() => onNavigate("/politicians")}
              className="inline-flex shrink-0 items-center gap-1.5 text-xs font-semibold text-[#6C47FF] transition-colors hover:text-[#4F32D9]"
            >
              View all
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div
            className="politician-marquee-viewport"
            aria-label="Tracked politicians"
          >
            <div className="politician-marquee-track">
              {[0, 1].map((copyIndex) => (
                <div
                  key={copyIndex}
                  className="politician-marquee-group"
                  aria-hidden={copyIndex === 1}
                >
                  {trackedPoliticians.map((politician) => (
                    <button
                      key={`${copyIndex}-${politician.id}`}
                      type="button"
                      tabIndex={copyIndex === 0 ? 0 : -1}
                      onClick={() => onNavigate(`/politicians/${politician.id}`)}
                      className="flex w-[280px] shrink-0 items-center gap-3 rounded-2xl border border-slate-100 bg-white p-3.5 text-left shadow-[0_8px_30px_rgba(15,23,42,0.05)] transition-colors hover:border-[#C4B5FD] sm:w-[320px] sm:p-4"
                    >
                      <PoliticianAvatar
                        name={politician.full_name}
                        photo_url={politician.photo_url}
                        party_color={politician.party_color}
                        size="lg"
                        showTooltip={false}
                      />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-bold text-[#111827]">
                          {politician.full_name}
                        </span>
                        <span className="mt-0.5 block truncate text-xs text-slate-500">
                          {politician.title || politician.office}
                        </span>
                        <span className="mt-1.5 block truncate text-[11px] font-medium text-slate-400">
                          {politician.party} · {politician.country}
                        </span>
                      </span>
                      <span className="shrink-0 rounded-full bg-[#F3EFFF] px-2.5 py-1 text-xs font-bold text-[#6C47FF]">
                        {Math.round(politician.approval_rating || 0)}%
                      </span>
                    </button>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* SECTION 2: FEATURES CAROUSEL */}
      <section className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
        <div className="max-w-xl space-y-3 mb-10">
          <span className="block text-xs font-semibold text-[#7C5CFF]">Features</span>
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#111827] leading-[1.15]">
            Empower Your Civic Voice
            <span className="block">with Powerful Tools</span>
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
            Transparent polling, real-time politician tracking, and AI-assisted research built for citizens, analysts, and newsrooms.
          </p>
        </div>

        <div className="flex flex-col md:flex-row md:items-center gap-6">
          {/* Carousel Prev/Next Controls */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              onClick={() => scrollFeatures("left")}
              aria-label="Previous tools"
              className="w-10 h-10 rounded-full border border-slate-200 bg-white text-slate-500 hover:border-[#6C47FF] hover:text-[#6C47FF] flex items-center justify-center transition-colors shadow-xs"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => scrollFeatures("right")}
              aria-label="Next tools"
              className="w-10 h-10 rounded-full bg-gradient-to-r from-[#6C47FF] to-[#8B5CF6] text-white flex items-center justify-center shadow-[0_6px_18px_rgba(108,71,255,0.3)] hover:scale-105 transition-transform"
            >
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* Horizontal Scroll Cards */}
          <div
            ref={featuresTrackRef}
            className="flex gap-5 overflow-x-auto scrollbar-none scroll-smooth py-2 flex-1"
          >
            {featureTools.map((tool) => {
              const Icon = tool.icon;
              return (
                <div
                  key={tool.title}
                  onClick={() => onNavigate(tool.path)}
                  className="min-w-[270px] sm:min-w-[300px] max-w-[320px] bg-white rounded-2xl border border-slate-100 shadow-[0_8px_30px_rgba(15,23,42,0.04)] hover:shadow-[0_12px_36px_rgba(108,71,255,0.09)] hover:border-[#7C5CFF]/30 p-6 space-y-4 cursor-pointer transition-all shrink-0"
                >
                  <div className="w-11 h-11 rounded-full bg-[#F3EFFF] text-[#6C47FF] flex items-center justify-center">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="text-base font-bold text-[#111827] leading-snug">{tool.title}</h3>
                  <p className="text-xs text-slate-500 leading-relaxed">{tool.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION 3: OUR MISSION */}
      <section className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left Column */}
          <div className="lg:col-span-5 space-y-6">
            <div className="space-y-2.5">
              <span className="block text-xs font-semibold text-[#7C5CFF]">Our Mission</span>
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#111827] leading-[1.15]">
                Advancing the way we track democratic accountability
              </h2>
            </div>

            {/* Interactive Pill Chips */}
            <div className="flex flex-wrap gap-2.5">
              {missionPillars.map((pillar) => {
                const isActive = pillar.id === selectedMissionId;
                return (
                  <button
                    key={pillar.id}
                    onClick={() => setSelectedMissionId(pillar.id)}
                    className={`px-4 py-1.5 rounded-full text-xs font-medium border transition-all ${
                      isActive
                        ? "border-[#6C47FF] bg-[#F5F3FF] text-[#6C47FF] font-semibold shadow-xs"
                        : "border-slate-200 bg-white text-slate-700 hover:border-[#7C5CFF]/40 hover:text-[#6C47FF]"
                    }`}
                  >
                    {pillar.label}
                  </button>
                );
              })}
            </div>

            <p className="text-xs sm:text-sm text-slate-500 leading-relaxed pt-1">
              {activeMission.summary}
            </p>
          </div>

          {/* Right Column: Editorial Image Card + Floating Badges + Caption */}
          <div className="lg:col-span-7 space-y-4">
            <div
              onClick={() => onNavigate(activeMission.path)}
              className="relative rounded-2xl overflow-hidden aspect-[16/10] shadow-lg cursor-pointer group bg-slate-900"
            >
              <img
                src="/images/mission-civic.jpg"
                alt="GovTrack analysts reviewing voting trends and public approval charts"
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/60 via-transparent to-slate-950/20" />

              {/* Top-left floating white pills matching design */}
              <div className="absolute top-4 left-4 flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 bg-white/95 backdrop-blur-xs text-[#111827] text-[11px] font-semibold px-3 py-1.5 rounded-full shadow-sm">
                  <Activity className="w-3.5 h-3.5 text-[#6C47FF]" />
                  <span>{activeMission.badge}</span>
                </span>
                <span className="inline-flex items-center gap-1.5 bg-white/95 backdrop-blur-xs text-[#111827] text-[11px] font-semibold px-3 py-1.5 rounded-full shadow-sm">
                  <Globe className="w-3.5 h-3.5 text-[#6C47FF]" />
                  <span>{stats.countriesCount} Countries</span>
                </span>
              </div>

              {/* Subtle bottom-right interactive shortcut */}
              <div className="absolute bottom-4 right-4">
                <span className="inline-flex items-center gap-1.5 bg-white/95 text-[#111827] group-hover:bg-[#6C47FF] group-hover:text-white text-[11px] font-semibold px-3.5 py-1.5 rounded-full shadow-md transition-colors">
                  <span>Explore {activeMission.label}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </div>

            <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
              Through verifiable polling, {stats.totalPolls} tracked public issues, and {stats.totalVotes.toLocaleString()}+ citizen ballots, GovTrack turns civic participation into an open accountability record.
            </p>
          </div>
        </div>
      </section>

      {/* SECTION 4: HOW IT WORKS (2x2 STAGGERED BENTO) */}
      <section className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Left Column */}
          <div className="lg:col-span-5 space-y-5">
            <span className="block text-xs font-semibold text-[#7C5CFF]">How It Works</span>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#111827] leading-[1.15]">
              How Does GovTrack
              <span className="block">Accountability Work?</span>
            </h2>
            <p className="text-sm font-bold text-[#111827]">
              Transparent Civic Metrics From Vote to Verdict.
            </p>
            <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
              Every ballot is deduplicated by encrypted IP signature, every politician approval rating computes directly from live polls, and every milestone stays auditable.
            </p>

            {/* CTA + Avatars + 5 Stars */}
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                onClick={() => onNavigate("/create")}
                className="inline-flex items-center gap-2 bg-gradient-to-r from-[#6C47FF] to-[#8B5CF6] hover:opacity-95 text-white font-semibold text-xs px-6 py-3 rounded-full shadow-[0_8px_22px_rgba(108,71,255,0.28)] transition-all hover:scale-[1.02]"
              >
                <span>Get Started</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>

              <div className="flex items-center gap-2.5">
                <div className="flex items-center -space-x-2">
                  {(heroLeaderAvatars.slice(0, 3).length > 0
                    ? heroLeaderAvatars.slice(0, 3)
                    : [
                        { id: 1, full_name: "Citizen Voter", photo_url: "" },
                        { id: 2, full_name: "Policy Analyst", photo_url: "" },
                        { id: 3, full_name: "Civic Desk", photo_url: "" }
                      ]
                  ).map((item) => (
                    <img
                      key={item.id}
                      src={getPerfectPoliticianImage(item.full_name, item.photo_url)}
                      alt={item.full_name}
                      referrerPolicy="no-referrer"
                      className="w-7 h-7 rounded-full object-cover ring-2 ring-white bg-slate-100"
                    />
                  ))}
                </div>
                <div className="flex items-center gap-0.5 text-amber-400" aria-label="5 out of 5 civic trust rating">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-3.5 h-3.5 fill-amber-400" />
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Staggered 2x2 Bento Grid */}
          <div className="lg:col-span-7">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 items-start">
              {/* Staggered Column 1 */}
              <div className="space-y-5">
                <div
                  onClick={() => onNavigate("/polls")}
                  className="bg-white rounded-2xl border border-slate-100 shadow-[0_10px_34px_rgba(15,23,42,0.04)] hover:border-[#7C5CFF]/30 p-6 space-y-3.5 cursor-pointer transition-all"
                >
                  <div className="w-11 h-11 rounded-full bg-[#F3EFFF] text-[#6C47FF] flex items-center justify-center">
                    <Compass className="w-5 h-5" />
                  </div>
                  <h3 className="text-base font-bold text-[#111827]">Browse Active Polls</h3>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    Filter national elections, county budgets, referendums, and policy debates by country, poll format, or live status.
                  </p>
                </div>

                {/* Highlighted Soft Lavender Card matching design */}
                <div
                  onClick={() => onNavigate("/politicians")}
                  className="bg-gradient-to-br from-[#F7F4FF] to-[#EFEAFF] rounded-2xl border border-[#E5DCFF] shadow-[0_10px_34px_rgba(108,71,255,0.06)] hover:border-[#6C47FF]/50 p-6 space-y-3.5 cursor-pointer transition-all"
                >
                  <div className="w-11 h-11 rounded-full bg-white text-[#6C47FF] flex items-center justify-center shadow-xs">
                    <TrendingUp className="w-5 h-5" />
                  </div>
                  <h3 className="text-base font-bold text-[#111827]">Track Leader Ratings</h3>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Watch politician approval scores adjust dynamically from live polls alongside AI-verified past, present, and future development timelines.
                  </p>
                </div>
              </div>

              {/* Staggered Column 2 (offset down on desktop) */}
              <div className="space-y-5 sm:mt-10">
                <div
                  onClick={() => onNavigate("/how-it-works")}
                  className="bg-white rounded-2xl border border-slate-100 shadow-[0_10px_34px_rgba(15,23,42,0.04)] hover:border-[#7C5CFF]/30 p-6 space-y-3.5 cursor-pointer transition-all"
                >
                  <div className="w-11 h-11 rounded-full bg-[#F3EFFF] text-[#6C47FF] flex items-center justify-center">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <h3 className="text-base font-bold text-[#111827]">Cast Verified Ballots</h3>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    Participate in single-choice, ranked, or approval polls protected by encrypted IP deduplication to prevent ballot manipulation.
                  </p>
                </div>

                <div
                  onClick={() => onNavigate("/results")}
                  className="bg-white rounded-2xl border border-slate-100 shadow-[0_10px_34px_rgba(15,23,42,0.04)] hover:border-[#7C5CFF]/30 p-6 space-y-3.5 cursor-pointer transition-all"
                >
                  <div className="w-11 h-11 rounded-full bg-[#F3EFFF] text-[#6C47FF] flex items-center justify-center">
                    <MessageSquare className="w-5 h-5" />
                  </div>
                  <h3 className="text-base font-bold text-[#111827]">Analyze &amp; Debate</h3>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    Join threaded poll discussions, generate shareable result posters, and inspect closed election archives and device metrics.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 5: TESTIMONIALS / CIVIC VOICES */}
      <section className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
        <div className="space-y-2.5 mb-10">
          <span className="block text-xs font-semibold text-[#7C5CFF]">Civic Voices</span>
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#111827] leading-[1.15]">
            Citizens Trust The
            <span className="block">Impact We Create</span>
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          {/* Left Column: Subtitle + Portrait + Arrows & Speaker */}
          <div className="lg:col-span-5 space-y-6">
            <div className="space-y-2">
              <h3 className="text-sm font-bold text-[#111827]">Feedback Says It All</h3>
              <p className="text-xs text-slate-500 leading-relaxed max-w-sm">
                Analysts, journalists, and voters depend on GovTrack for transparent, non-partisan public opinion tracking.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center gap-5">
              <div className="w-44 h-48 rounded-2xl bg-[#F7F5FF] overflow-hidden shrink-0 shadow-xs">
                <img
                  src={activeVoice.image}
                  alt={activeVoice.name}
                  className="w-full h-full object-cover object-top"
                />
              </div>

              <div className="space-y-4">
                <div className="flex items-center gap-2.5">
                  <button
                    onClick={() => cycleVoice(-1)}
                    aria-label="Previous testimonial"
                    className="w-9 h-9 rounded-full border border-slate-200 bg-white text-slate-500 hover:border-[#6C47FF] hover:text-[#6C47FF] flex items-center justify-center transition-colors"
                  >
                    <ArrowLeft className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => cycleVoice(1)}
                    aria-label="Next testimonial"
                    className="w-9 h-9 rounded-full bg-gradient-to-r from-[#6C47FF] to-[#8B5CF6] text-white flex items-center justify-center shadow-[0_6px_16px_rgba(108,71,255,0.28)] hover:scale-105 transition-transform"
                  >
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>

                <div>
                  <p className="text-sm font-bold text-[#111827]">- {activeVoice.name}</p>
                  <p className="text-[11px] text-slate-400 mt-0.5">{activeVoice.role}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Gradient Quote Mark + Lavender Quote Card */}
          <div className="lg:col-span-7 space-y-4">
            <div
              className="text-5xl font-black leading-none bg-gradient-to-r from-[#6C47FF] to-[#60A5FA] bg-clip-text text-transparent select-none"
              aria-hidden="true"
            >
              “
            </div>
            <h3 className="text-base sm:text-lg font-bold text-[#111827] leading-snug max-w-xl">
              {activeVoice.headline}
            </h3>
            <div className="bg-[#F7F5FF] rounded-2xl p-6 sm:p-7 border border-[#EFEAFF]">
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{activeVoice.quote}</p>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 6: DARK ROUNDED DUAL-PHONE LIVE SHOWCASE BANNER */}
      <section id="live-showcase" className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16 pt-4">
        <div className="bg-[#0E0F14] rounded-[28px] overflow-hidden relative px-6 py-12 sm:px-12 sm:py-14 lg:px-16 text-white shadow-[0_24px_60px_rgba(15,23,42,0.18)]">
          {/* Ambient glow inside dark banner */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-16 -top-16 w-[460px] h-[460px] rounded-full bg-[radial-gradient(circle,rgba(108,71,255,0.28)_0%,transparent_65%)]"
          />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center relative z-10">
            {/* Left Copy & CTA */}
            <div className="lg:col-span-5 space-y-5">
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight leading-[1.12]">
                Live Polls &amp;
                <span className="block">Civic Integrations.</span>
              </h2>
              <p className="text-xs sm:text-sm text-slate-400 leading-relaxed max-w-md">
                Cast your vote in the featured national poll, compare live candidate standings, and explore verified politician approval ratings and breaking news — all in one hub.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  onClick={() => onNavigate(featuredPoll ? `/polls/${featuredPoll.id}` : "/polls")}
                  className="inline-flex items-center gap-2 bg-gradient-to-r from-[#6C47FF] to-[#8B5CF6] hover:opacity-95 text-white font-semibold text-xs px-6 py-3 rounded-full shadow-[0_8px_24px_rgba(108,71,255,0.4)] transition-all hover:scale-[1.02]"
                >
                  <span>Vote Featured Poll</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => onNavigate("/polls")}
                  className="inline-flex items-center gap-1.5 bg-white/10 hover:bg-white/15 text-slate-200 font-medium text-xs px-5 py-3 rounded-full border border-white/10 transition-colors"
                >
                  <span>All Polls</span>
                </button>
              </div>
            </div>

            {/* Right: Two Tilted Dark-Mode Smartphone Mockups displaying Live GovTrack Data */}
            <div className="lg:col-span-7 relative flex items-center justify-center lg:justify-end min-h-[340px]">
              <div className="relative flex items-start gap-4 sm:gap-5 -rotate-6 translate-y-4">
                {/* Phone 1: Live Featured Poll Standings */}
                <div className="w-[215px] sm:w-[235px] bg-[#161822] border border-white/15 rounded-[30px] p-3.5 shadow-2xl space-y-3">
                  {/* Dynamic Island notch */}
                  <div className="w-16 h-3.5 bg-black rounded-full mx-auto" />

                  <div className="flex items-center justify-between text-[10px]">
                    <span className="inline-flex items-center gap-1 bg-[#6C47FF]/25 text-[#C4B5FD] px-2 py-0.5 rounded-full font-semibold">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                      {featuredPoll?.category || "Election"}
                    </span>
                    <span className="text-slate-400 font-mono">
                      {(featuredPoll?.total_votes ?? stats.totalVotes).toLocaleString()} votes
                    </span>
                  </div>

                  <h4 className="text-xs font-bold text-white leading-snug line-clamp-2">
                    {featuredPoll?.title || "National Presidential & Policy Direction Poll"}
                  </h4>

                  <div className="space-y-2.5 pt-1">
                    {(featuredPoll?.options?.slice(0, 3) || [
                      { id: 1, label: "William Ruto", party: "UDA", party_color: "#32CD32", vote_count: 3624, photo_url: "" },
                      { id: 2, label: "Raila Odinga", party: "ODM", party_color: "#F08080", vote_count: 4210, photo_url: "" },
                      { id: 3, label: "Kalonzo Musyoka", party: "WDM", party_color: "#3B82F6", vote_count: 598, photo_url: "" }
                    ]).map((opt) => {
                      const total = featuredPoll?.total_votes || 8432;
                      const pct = total > 0 ? Math.round((opt.vote_count / total) * 100) : 0;
                      return (
                        <div key={opt.id} className="bg-white/5 rounded-xl p-2 space-y-1.5 border border-white/5">
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-1.5 min-w-0">
                              <PoliticianAvatar
                                name={opt.label}
                                photo_url={opt.photo_url}
                                party_color={opt.party_color}
                                size="sm"
                                showTooltip={false}
                              />
                              <div className="min-w-0">
                                <p className="text-[10px] font-bold text-white truncate">{opt.label}</p>
                                {opt.party && <p className="text-[8px] text-slate-400 truncate">{opt.party}</p>}
                              </div>
                            </div>
                            <span className="text-[10px] font-mono font-bold text-[#F5A623]">{pct}%</span>
                          </div>
                          <div className="h-1.5 w-full bg-white/10 rounded-full overflow-hidden">
                            <div
                              className="h-full rounded-full"
                              style={{ width: `${pct}%`, backgroundColor: opt.party_color || "#7C5CFF" }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <button
                    onClick={() => onNavigate(featuredPoll ? `/polls/${featuredPoll.id}` : "/polls")}
                    className="w-full py-2 rounded-full bg-gradient-to-r from-[#6C47FF] to-[#8B5CF6] text-[10px] font-bold text-white hover:opacity-95 transition-opacity"
                  >
                    Cast Your Vote →
                  </button>
                </div>

                {/* Phone 2: Tracked Leaders & Breaking News */}
                <div className="hidden sm:block w-[225px] bg-[#161822] border border-white/15 rounded-[30px] p-3.5 shadow-2xl space-y-3 translate-y-8">
                  <div className="w-16 h-3.5 bg-black rounded-full mx-auto" />

                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold text-white">Approval Index</span>
                    <button
                      onClick={() => onNavigate("/politicians")}
                      className="text-[9px] text-[#A78BFA] hover:underline"
                    >
                      View all
                    </button>
                  </div>

                  <div className="bg-gradient-to-r from-[#6C47FF]/25 to-[#8B5CF6]/15 border border-[#7C5CFF]/30 rounded-xl p-2.5 flex items-center justify-between">
                    <div>
                      <p className="text-[9px] text-[#C4B5FD] font-semibold">AI Civic Timelines</p>
                      <p className="text-[11px] font-bold text-white">Live &amp; Verified</p>
                    </div>
                    <CheckCircle2 className="w-4 h-4 text-[#A78BFA] shrink-0" />
                  </div>

                  <div className="space-y-2">
                    {(politicians.slice(0, 3).length > 0
                      ? politicians.slice(0, 3)
                      : [
                          { id: 1, full_name: "Tracked Leader", title: "Executive", party_color: "#6C47FF", approval_rating: 62, photo_url: "" },
                          { id: 2, full_name: "Opposition Lead", title: "Coalition", party_color: "#F5A623", approval_rating: 58, photo_url: "" }
                        ]
                    ).map((pol) => (
                      <div
                        key={pol.id}
                        onClick={() => onNavigate(`/politicians/${pol.id}`)}
                        className="flex items-center justify-between bg-white/5 hover:bg-white/10 rounded-xl p-2 cursor-pointer transition-colors"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <PoliticianAvatar
                            name={pol.full_name}
                            photo_url={pol.photo_url}
                            party_color={pol.party_color}
                            size="sm"
                            showTooltip={false}
                          />
                          <div className="min-w-0">
                            <p className="text-[10px] font-bold text-white truncate">{pol.full_name}</p>
                            <p className="text-[8px] text-slate-400 truncate flex items-center gap-1">
                              <Building2 className="w-2.5 h-2.5" />
                              {pol.title}
                            </p>
                          </div>
                        </div>
                        <span className="text-[10px] font-mono font-bold text-emerald-400 shrink-0">
                          {pol.approval_rating}%
                        </span>
                      </div>
                    ))}
                  </div>

                  {news[0] && (
                    <div
                      onClick={() => onNavigate(`/news/${news[0].id}`)}
                      className="bg-white/5 hover:bg-white/10 rounded-xl p-2.5 space-y-1 cursor-pointer border border-white/5 transition-colors"
                    >
                      <div className="flex items-center justify-between text-[8px] text-[#F5A623] font-bold uppercase">
                        <span>{news[0].country}</span>
                        <span className="inline-flex items-center gap-0.5 text-slate-400">
                          <Clock className="w-2.5 h-2.5" /> Latest
                        </span>
                      </div>
                      <p className="text-[10px] font-semibold text-slate-200 line-clamp-2 leading-snug">
                        {news[0].title}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
