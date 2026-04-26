import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Home, Search, Briefcase, User,
  Star, ShieldCheck, Lock, Users,
  AlertCircle, Pencil,
  Bell, CreditCard, Info, HelpCircle,
  ChevronRight, LogOut, ArrowLeft,
  Wifi, Battery,
  Droplets, Zap, Hammer, Paintbrush, Layers,
} from "lucide-react";
import { SignInFlow, SignInIntent } from "@/components/ui/sign-in-flow";
import { Fundi } from "./types";

// ── Mock data ─────────────────────────────────────────────────────────────────

const MOCK_FUNDIS: Fundi[] = [
  { id: "1", name: "James Kamau", category: "Plumber", rating: 4.9, experienceYears: 8, status: "idle", verified: true, photoUrl: "https://picsum.photos/seed/james/200/200", neighborhood: "Kilimani", repeatHires: 12, location: { lat: -1.2921, lng: 36.8219 }, bio: "Expert plumber with 8+ years in residential and commercial repairs.", workEthic: "Punctual, clean, always explains the problem first.", totalJobs: 156 },
  { id: "2", name: "Sarah Wanjiku", category: "Electrician", rating: 4.8, experienceYears: 5, status: "idle", verified: true, photoUrl: "https://picsum.photos/seed/sarah/200/200", neighborhood: "Ngong", repeatHires: 8, location: { lat: -1.3021, lng: 36.8319 }, bio: "Certified electrician focused on home automation and safety audits.", workEthic: "Safety first. Detailed reports, quality materials.", totalJobs: 89 },
  { id: "3", name: "David Maina", category: "Carpenter", rating: 4.7, experienceYears: 12, status: "idle", verified: true, photoUrl: "https://picsum.photos/seed/david/200/200", neighborhood: "Roysambu", repeatHires: 15, location: { lat: -1.2121, lng: 36.8919 }, bio: "Master carpenter specialising in custom furniture and kitchen fittings.", workEthic: "Attention to detail is my signature.", totalJobs: 210 },
  { id: "4", name: "John Omondi", category: "Painter", rating: 4.9, experienceYears: 6, status: "idle", verified: true, photoUrl: "https://picsum.photos/seed/john/200/200", neighborhood: "Lavington", repeatHires: 20, location: { lat: -1.2721, lng: 36.7819 }, bio: "Professional painter delivering flawless results every time.", workEthic: "Cover furniture, leave the place spotless.", totalJobs: 134 },
  { id: "5", name: "Aisha Hassan", category: "Electrician", rating: 4.6, experienceYears: 4, status: "idle", verified: true, photoUrl: "https://picsum.photos/seed/aisha/200/200", neighborhood: "Westlands", repeatHires: 6, location: { lat: -1.2621, lng: 36.8019 }, bio: "Skilled in diagnosing and repairing domestic electrical faults.", workEthic: "Very responsive and precise.", totalJobs: 45 },
  { id: "6", name: "Peter Njuguna", category: "Mason", rating: 4.8, experienceYears: 10, status: "idle", verified: true, photoUrl: "https://picsum.photos/seed/peter/200/200", neighborhood: "Langata", repeatHires: 18, location: { lat: -1.3321, lng: 36.7819 }, bio: "Extensive experience in bricklaying, concreting, and wall repairs.", workEthic: "Hard-working and always delivers on time.", totalJobs: 98 },
  { id: "7", name: "Grace Nduta", category: "Plumber", rating: 4.9, experienceYears: 7, status: "idle", verified: true, photoUrl: "https://picsum.photos/seed/grace/200/200", neighborhood: "Kileleshwa", repeatHires: 22, location: { lat: -1.2821, lng: 36.7919 }, bio: "Solar heating systems and indoor plumbing specialist.", workEthic: "I leave the workspace cleaner than I found it.", totalJobs: 176 },
  { id: "8", name: "Vincent Kariuki", category: "Carpenter", rating: 4.5, experienceYears: 3, status: "idle", verified: true, photoUrl: "https://picsum.photos/seed/vincent/200/200", neighborhood: "Kasarani", repeatHires: 4, location: { lat: -1.2221, lng: 36.8919 }, bio: "Furniture repair and assembly.", workEthic: "Passionate about modern furniture design.", totalJobs: 21 },
];

const CATEGORY_PRICE: Record<string, string> = {
  Plumber: "KSh 2–4K", Electrician: "KSh 3–6K",
  Carpenter: "KSh 2.5–5K", Painter: "KSh 5–15K", Mason: "KSh 3.5–8K",
};

const CATEGORIES = ["All", "Plumber", "Electrician", "Carpenter", "Painter", "Mason"];

const SERVICES = [
  { label: "Plumber",     Icon: Droplets },
  { label: "Electrician", Icon: Zap },
  { label: "Carpenter",   Icon: Hammer },
  { label: "Painter",     Icon: Paintbrush },
  { label: "Mason",       Icon: Layers },
] as const;

// ── Design tokens ─────────────────────────────────────────────────────────────

const GLOW = {
  iconStrong: { filter: "drop-shadow(0 0 6px rgba(16,185,129,0.7))" },
  iconSoft:   { filter: "drop-shadow(0 0 4px rgba(16,185,129,0.55))" },
  ringStrong: { boxShadow: "0 0 20px rgba(16,185,129,0.45), inset 0 0 14px rgba(16,185,129,0.18)" },
  pillStrong: { boxShadow: "0 0 14px rgba(16,185,129,0.55)" },
  pillSoft:   { boxShadow: "0 0 10px rgba(16,185,129,0.35)" },
} as const;

const CARD_SHADOW = "shadow-[0_1px_2px_rgba(0,0,0,0.04),0_4px_14px_rgba(0,0,0,0.04)]";
const PRESS = "transition-transform duration-150 active:scale-[0.97] motion-reduce:transition-none motion-reduce:active:scale-100";
const FOCUS_RING = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#10B981]/70 focus-visible:ring-offset-2 focus-visible:ring-offset-white";

// ── Types ─────────────────────────────────────────────────────────────────────

type AppTab = "home" | "explore" | "jobs" | "profile";
interface AppUser { name: string; email: string; phone: string; location: string; }
interface FundiAppProps {
  onBackToSite: () => void;
  user: AppUser | null;
  onUserChange: (u: AppUser | null) => void;
}

// ── Clock hook ────────────────────────────────────────────────────────────────

function useTime() {
  const [time, setTime] = useState(() => {
    const d = new Date();
    return `${d.getHours().toString().padStart(2, "0")}:${d.getMinutes().toString().padStart(2, "0")}`;
  });
  useEffect(() => {
    const id = setInterval(() => {
      const d = new Date();
      setTime(`${d.getHours().toString().padStart(2, "0")}:${d.getMinutes().toString().padStart(2, "0")}`);
    }, 10000);
    return () => clearInterval(id);
  }, []);
  return time;
}

// ── Mini card (top-rated horizontal scroll) ───────────────────────────────────

function MiniCard({ fundi, onBook }: { fundi: Fundi; onBook: () => void }) {
  return (
    <div className={`flex-shrink-0 w-[160px] bg-white rounded-2xl border border-[#E5E7EB] overflow-hidden ${CARD_SHADOW} hover:border-[#10B981]/40 transition-colors`}>
      <div className="relative">
        <img src={fundi.photoUrl} alt={`${fundi.name}, ${fundi.category}`} className="w-full h-[104px] object-cover" loading="lazy" />
        {fundi.verified && (
          <div
            className="absolute top-2 right-2 w-2.5 h-2.5 rounded-full bg-[#10B981] ring-2 ring-white"
            style={GLOW.pillSoft}
            aria-label="Verified fundi"
          />
        )}
      </div>
      <div className="p-3">
        <p className="text-[13px] font-semibold text-[#0A0A0A] truncate">{fundi.name}</p>
        <p className="text-[11px] text-[#6B7280] truncate">{fundi.category} · {fundi.neighborhood}</p>
        <div className="flex items-center justify-between mt-2.5">
          <div className="flex items-center gap-1">
            <Star className="w-3.5 h-3.5 fill-[#10B981] text-[#10B981]" strokeWidth={1.5} />
            <span className="font-mono tabular-nums text-[12px] text-[#0A0A0A] font-semibold">{fundi.rating}</span>
          </div>
          <button
            onClick={onBook}
            aria-label={`Book ${fundi.name}`}
            className={`text-[11px] font-bold text-[#10B981] hover:text-[#059669] px-2 py-1 -mr-1 rounded-md ${PRESS} ${FOCUS_RING}`}
          >
            Book →
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Escrow progress bar ───────────────────────────────────────────────────────

const ESCROW_STEPS = [
  { label: "Deposited",   state: "done"    as const },
  { label: "Secured",     state: "done"    as const },
  { label: "In Progress", state: "active"  as const },
  { label: "Complete",    state: "pending" as const },
];

function EscrowBar() {
  return (
    <div className="flex items-start">
      {ESCROW_STEPS.map((step, i) => (
        <div key={step.label} className="flex items-start flex-1">
          <div className="flex flex-col items-center gap-1 flex-1">
            <div
              className={`w-3 h-3 rounded-sm ${
                step.state === "active"
                  ? "bg-[#10B981]"
                  : step.state === "done"
                  ? "bg-[#10B981] opacity-40"
                  : "bg-[#E5E7EB]"
              }`}
            />
            <span className="text-[9px] text-[#9CA3AF] text-center leading-tight">{step.label}</span>
          </div>
          {i < ESCROW_STEPS.length - 1 && (
            <div className="h-px bg-[#E5E7EB] flex-1 mt-1.5 shrink-0" />
          )}
        </div>
      ))}
    </div>
  );
}

// ── Auth wall ─────────────────────────────────────────────────────────────────

function AuthWall({ tabName, onSignIn }: { tabName: string; onSignIn: () => void }) {
  return (
    <div className={`bg-white rounded-2xl border border-[#E5E7EB] p-6 mx-4 mt-6 text-center ${CARD_SHADOW}`}>
      <Briefcase size={32} strokeWidth={1.5} className="text-[#9CA3AF] mx-auto" />
      <p className="text-[16px] font-semibold text-[#0A0A0A] mt-3">
        {tabName === "jobs" ? "Your bookings" : "Your profile"}
      </p>
      <p className="text-[13px] text-[#4B5563] mt-1">
        {tabName === "jobs"
          ? "Sign in to manage your jobs and escrow."
          : "Sign in to view and manage your account."}
      </p>
      <button
        onClick={onSignIn}
        className={`bg-[#0A0A0A] text-white rounded-xl py-3.5 px-6 text-[13px] font-semibold mt-4 w-full border border-[#10B981]/40 ${PRESS} ${FOCUS_RING}`}
        style={GLOW.pillSoft}
      >
        Sign In
      </button>
    </div>
  );
}

// ── Main App Component ────────────────────────────────────────────────────────

export default function FundiApp({ onBackToSite, user, onUserChange }: FundiAppProps) {
  const time = useTime();
  const [tab, setTab] = useState<AppTab>("home");
  const [searchQ, setSearchQ] = useState("");
  const [filterCat, setFilterCat] = useState("All");

  // Sign-in state
  const [signInVisible, setSignInVisible] = useState(false);
  const [signInIntent, setSignInIntent] = useState<SignInIntent>("login");
  const [signInFundiName, setSignInFundiName] = useState<string | undefined>(undefined);

  const requireAuth = (intent: SignInIntent, fundi?: Fundi) => {
    if (user) return true;
    setSignInIntent(intent);
    setSignInFundiName(fundi?.name);
    setSignInVisible(true);
    return false;
  };

  const handleSignInSuccess = (u: AppUser) => {
    onUserChange(u);
    setSignInVisible(false);
  };

  const handleBook = (fundi: Fundi) => {
    if (!requireAuth("book", fundi)) return;
  };

  const handleJobsTab = () => {
    if (!requireAuth("login")) return;
    setTab("jobs");
  };

  const handleProfileTab = () => {
    if (!requireAuth("login")) return;
    setTab("profile");
  };

  const filteredFundis = MOCK_FUNDIS.filter((f) => {
    const matchQ =
      !searchQ ||
      f.name.toLowerCase().includes(searchQ.toLowerCase()) ||
      f.category.toLowerCase().includes(searchQ.toLowerCase()) ||
      f.neighborhood.toLowerCase().includes(searchQ.toLowerCase());
    const matchCat = filterCat === "All" || f.category === filterCat;
    return matchQ && matchCat;
  });

  const topFundis = [...MOCK_FUNDIS].sort((a, b) => b.rating - a.rating).slice(0, 5);

  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning," : hour < 17 ? "Good afternoon," : "Good evening,";

  return (
    <div className="flex items-center justify-center min-h-screen bg-zinc-950 p-4 lg:p-8">
      {/* Phone Frame */}
      <div
        className="relative w-full max-w-[390px] h-[844px] rounded-[48px] overflow-hidden bg-[#FFFFFF] flex flex-col"
        style={{ boxShadow: "0 0 0 8px #111, 0 0 0 9px #333, 0 40px 120px rgba(0,0,0,0.8)" }}
      >
        {/* Notch */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-7 bg-black rounded-b-2xl z-30 flex items-center justify-center">
          <div className="w-16 h-4 bg-black rounded-full" />
        </div>

        {/* Status Bar */}
        <div className="relative z-20 flex items-center justify-between px-7 pt-2 pb-1 shrink-0">
          <span className="text-[#0A0A0A] text-xs font-semibold">{time}</span>
          <div className="flex items-center gap-1 text-[#0A0A0A]">
            <Wifi className="w-3.5 h-3.5" strokeWidth={1.5} />
            <Battery className="w-4 h-4" strokeWidth={1.5} />
          </div>
        </div>

        {/* Screen Content */}
        <div
          className="flex-1 overflow-y-auto overflow-x-hidden scrollbar-none"
          style={{ msOverflowStyle: "none", scrollbarWidth: "none" } as React.CSSProperties}
        >
          <AnimatePresence mode="wait">

            {/* ════ HOME TAB ════ */}
            {tab === "home" && (
              <motion.div
                key="home"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.28, ease: "easeOut" }}
                className="px-4 pb-28"
              >
                {/* Header row */}
                <div className="flex items-center justify-between pt-3 pb-4">
                  <div>
                    <p className="text-[13px] text-[#9CA3AF]">{greeting}</p>
                    <h1 className="text-[18px] font-semibold text-[#0A0A0A] leading-tight">
                      {user ? user.name.split(" ")[0] : "Nairobi"}
                    </h1>
                  </div>
                  <button
                    onClick={() => requireAuth("login") && setTab("profile")}
                    aria-label={user ? "Open profile" : "Sign in to open profile"}
                    className={`w-10 h-10 rounded-full bg-[#10B981] text-white flex items-center justify-center text-sm font-semibold flex-shrink-0 ${PRESS} ${FOCUS_RING}`}
                    style={GLOW.pillStrong}
                  >
                    {user
                      ? <span className="text-[14px] font-semibold">{user.name[0].toUpperCase()}</span>
                      : <User size={16} strokeWidth={1.5} />}
                  </button>
                </div>

                {/* Search bar */}
                <button
                  onClick={() => setTab("explore")}
                  aria-label="Open search"
                  className={`w-full flex items-center gap-3 h-12 px-4 rounded-2xl bg-white border border-[#E5E7EB] mb-5 text-left ${CARD_SHADOW} hover:border-[#10B981]/40 transition-colors ${FOCUS_RING}`}
                >
                  <Search size={16} strokeWidth={1.75} className="text-[#9CA3AF] shrink-0" />
                  <span className="text-[#6B7280] text-sm flex-1">Search for a fundi or trade...</span>
                  <kbd className="hidden text-[10px] font-mono tabular-nums text-[#9CA3AF] bg-[#F4F4F5] px-1.5 py-0.5 rounded">⌘K</kbd>
                </button>

                {/* Services */}
                <div className="mb-5">
                  <p className="text-xs tracking-[0.12em] uppercase font-medium text-[#9CA3AF] mb-3">Services</p>
                  <div
                    className="flex gap-4 overflow-x-auto pb-1 scrollbar-none -mx-4 px-4"
                    style={{ msOverflowStyle: "none", scrollbarWidth: "none" } as React.CSSProperties}
                  >
                    {SERVICES.map(({ label, Icon }) => (
                      <button
                        key={label}
                        onClick={() => { setFilterCat(label); setTab("explore"); }}
                        aria-label={`Browse ${label}s`}
                        className={`flex flex-col items-center gap-2 flex-shrink-0 ${PRESS} ${FOCUS_RING} rounded-2xl`}
                      >
                        <div
                          className="w-16 h-16 rounded-2xl bg-[#0A0A0A] border border-[#10B981]/40 flex items-center justify-center transition-shadow hover:border-[#10B981]/70"
                          style={GLOW.ringStrong}
                        >
                          <Icon size={24} strokeWidth={1.75} className="text-[#34D399]" style={GLOW.iconStrong} />
                        </div>
                        <span className="text-[11px] text-[#4B5563] text-center font-medium">{label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Emergency strip */}
                <div
                  className="bg-[#0A0A0A] rounded-2xl px-4 py-4 flex items-center justify-between mb-5 border border-[#10B981]/20"
                  style={{ boxShadow: "0 0 24px rgba(16,185,129,0.18)" }}
                >
                  <div className="flex items-center gap-3">
                    <AlertCircle size={20} strokeWidth={1.75} className="text-[#10B981] shrink-0" style={GLOW.iconSoft} />
                    <div>
                      <p className="text-white text-[13px] font-semibold">Need urgent help?</p>
                      <p className="text-[#9CA3AF] text-[11px]">We'll match you in minutes</p>
                    </div>
                  </div>
                  <button
                    onClick={() => handleBook(MOCK_FUNDIS[0])}
                    aria-label="Book emergency fundi"
                    className={`bg-[#10B981] text-[#0A0A0A] text-[12px] font-bold px-4 h-10 rounded-xl flex-shrink-0 ${PRESS} ${FOCUS_RING}`}
                    style={GLOW.pillStrong}
                  >
                    Book Now
                  </button>
                </div>

                {/* Top Rated */}
                <div className="mb-5">
                  <div className="flex items-center justify-between mb-3">
                    <p className="text-xs tracking-[0.12em] uppercase font-medium text-[#9CA3AF]">Top Rated</p>
                    <button
                      onClick={() => setTab("explore")}
                      className={`text-[11px] text-[#10B981] hover:text-[#059669] font-semibold flex items-center gap-0.5 px-2 py-1 -mr-2 rounded ${FOCUS_RING}`}
                    >
                      See all <ChevronRight size={12} strokeWidth={2} />
                    </button>
                  </div>
                  <div
                    className="flex gap-3 overflow-x-auto pb-2 scrollbar-none -mx-4 px-4"
                    style={{ msOverflowStyle: "none", scrollbarWidth: "none" } as React.CSSProperties}
                  >
                    {topFundis.map((f) => (
                      <MiniCard key={f.id} fundi={f} onBook={() => handleBook(f)} />
                    ))}
                  </div>
                </div>

                {/* Trust pillars */}
                <div className="mb-5">
                  <p className="text-xs tracking-[0.12em] uppercase font-medium text-[#9CA3AF] mb-3">Why Fundi</p>
                  <div className="flex gap-2">
                    {[
                      { Icon: ShieldCheck, title: "Verified",  body: "Every fundi background-checked" },
                      { Icon: Lock,        title: "Escrow",    body: "Pay only when done" },
                      { Icon: Users,       title: "Community", body: "Repeat-hire rated" },
                    ].map(({ Icon, title, body }) => (
                      <div key={title} className={`flex-1 bg-white rounded-xl border border-[#E5E7EB] p-3 ${CARD_SHADOW}`}>
                        <Icon
                          size={16}
                          strokeWidth={1.75}
                          className="text-[#10B981]"
                          style={{ filter: "drop-shadow(0 0 4px rgba(16,185,129,0.6))" }}
                        />
                        <p className="text-[10px] font-semibold text-[#0A0A0A] mt-1">{title}</p>
                        <p className="text-[9px] text-[#9CA3AF] leading-tight mt-0.5">{body}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Back to site */}
                <button
                  onClick={onBackToSite}
                  className={`flex items-center gap-1.5 text-[#9CA3AF] text-xs hover:text-[#0A0A0A] transition-colors mt-1 mb-2 px-2 py-1 -ml-2 rounded ${FOCUS_RING}`}
                >
                  <ArrowLeft size={12} strokeWidth={1.5} /> Back to Fundi website
                </button>
              </motion.div>
            )}

            {/* ════ EXPLORE TAB ════ */}
            {tab === "explore" && (
              <motion.div
                key="explore"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ duration: 0.28, ease: "easeOut" }}
                className="px-4 pb-28"
              >
                <div className="pt-3 pb-4">
                  <p className="text-xs tracking-[0.12em] uppercase font-medium text-[#9CA3AF] mb-3">Find a Fundi</p>

                  {/* Search input */}
                  <div className="relative mb-3">
                    <Search
                      size={16}
                      strokeWidth={1.5}
                      className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#9CA3AF] pointer-events-none"
                    />
                    <input
                      type="search"
                      placeholder="Search by name, skill, or area..."
                      value={searchQ}
                      onChange={(e) => setSearchQ(e.target.value)}
                      className="w-full h-11 pl-10 pr-4 bg-white border border-[#E5E7EB] rounded-xl text-[#0A0A0A] placeholder:text-[#9CA3AF] text-sm focus:outline-none focus:border-[#10B981] transition-all"
                    />
                  </div>

                  {/* Category chips */}
                  <div
                    className="flex gap-2 overflow-x-auto pb-1 scrollbar-none -mx-4 px-4"
                    style={{ msOverflowStyle: "none", scrollbarWidth: "none" } as React.CSSProperties}
                  >
                    {CATEGORIES.map((label) => {
                      const active = filterCat === label;
                      return (
                        <button
                          key={label}
                          onClick={() => setFilterCat(label)}
                          aria-pressed={active}
                          className={`h-9 px-4 rounded-full text-[12px] font-semibold shrink-0 border transition-all ${PRESS} ${FOCUS_RING} ${
                            active
                              ? "bg-[#0A0A0A] text-white border-[#10B981]/60"
                              : "bg-white text-[#4B5563] border-[#E5E7EB] hover:border-[#0A0A0A]/40"
                          }`}
                          style={active ? GLOW.pillSoft : undefined}
                        >
                          {label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <p className="text-[11px] text-[#9CA3AF] mb-3">{filteredFundis.length} verified fundis</p>

                {filteredFundis.length === 0 ? (
                  <div className="text-center py-12">
                    <AlertCircle size={32} strokeWidth={1.5} className="mx-auto mb-2 text-[#9CA3AF]" />
                    <p className="text-[#4B5563] text-sm">No fundis match your search.</p>
                  </div>
                ) : (
                  <div className={`bg-white rounded-2xl border border-[#E5E7EB] px-4 divide-y divide-[#E5E7EB] ${CARD_SHADOW}`}>
                    {filteredFundis.map((f) => {
                      const price = CATEGORY_PRICE[f.category] ?? "KSh 1.5–3K";
                      return (
                        <div key={f.id} className="py-3.5 flex items-center gap-3">
                          {/* Photo */}
                          <img
                            src={f.photoUrl}
                            alt={f.name}
                            className="w-12 h-12 rounded-xl object-cover flex-shrink-0"
                          />

                          {/* Info */}
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-1.5 mb-0.5 flex-wrap">
                              <p className="text-[14px] font-semibold text-[#0A0A0A] truncate">{f.name}</p>
                              {f.verified && (
                                <span className="text-[9px] px-1.5 py-0.5 rounded border font-medium flex-shrink-0 bg-[#D1FAE5] text-[#047857] border-[#6EE7B7]">
                                  Verified
                                </span>
                              )}
                            </div>
                            <p className="text-[12px] text-[#9CA3AF]">{f.category} · {f.neighborhood}</p>
                            <div className="flex items-center gap-1 mt-0.5 flex-wrap">
                              <Star size={11} strokeWidth={1.5} className="fill-[#10B981] text-[#10B981]" />
                              <span className="font-mono tabular-nums text-[11px] text-[#0A0A0A]">{f.rating}</span>
                              <span className="text-[#9CA3AF] text-[11px]">· {f.totalJobs} jobs · {f.repeatHires}x repeat</span>
                            </div>
                          </div>

                          {/* Price + Book */}
                          <div className="flex flex-col items-end gap-1.5 flex-shrink-0">
                            <span className="font-mono tabular-nums text-[13px] text-[#10B981] font-semibold">{price}</span>
                            <button
                              onClick={() => handleBook(f)}
                              aria-label={`Book ${f.name}`}
                              className={`bg-[#0A0A0A] text-white text-[11px] px-3.5 h-8 rounded-lg font-semibold border border-[#10B981]/30 ${PRESS} ${FOCUS_RING}`}
                              style={GLOW.pillSoft}
                            >
                              Book
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </motion.div>
            )}

            {/* ════ JOBS TAB ════ */}
            {tab === "jobs" && (
              <motion.div
                key="jobs"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                transition={{ duration: 0.28, ease: "easeOut" }}
                className="pb-28"
              >
                {!user ? (
                  <AuthWall tabName="jobs" onSignIn={() => { setSignInIntent("login"); setSignInVisible(true); }} />
                ) : (
                  <div className="px-4 pt-3">
                    {/* Active job card */}
                    <div className={`bg-white rounded-2xl border border-[#E5E7EB] p-4 mb-5 ${CARD_SHADOW}`}>
                      <div className="flex items-center justify-between mb-3">
                        <p className="text-xs tracking-[0.12em] uppercase font-medium text-[#9CA3AF]">Active Job</p>
                        <span
                          className="bg-[#D1FAE5] text-[#047857] text-[10px] px-2.5 py-1 rounded-full font-semibold inline-flex items-center gap-1.5 border border-[#6EE7B7]/60"
                        >
                          <span className="w-1.5 h-1.5 rounded-full bg-[#10B981] motion-safe:animate-pulse" />
                          In Progress
                        </span>
                      </div>

                      <div className="flex items-center gap-3 mb-4">
                        <img
                          src={MOCK_FUNDIS[0].photoUrl}
                          alt=""
                          className="w-10 h-10 rounded-xl object-cover flex-shrink-0"
                        />
                        <div>
                          <p className="text-[15px] font-semibold text-[#0A0A0A]">{MOCK_FUNDIS[0].name}</p>
                          <p className="text-[12px] text-[#9CA3AF]">{MOCK_FUNDIS[0].category} · Leaky pipe fix</p>
                        </div>
                      </div>

                      <EscrowBar />

                      <div className="flex items-center justify-between mt-3 mb-3">
                        <span className="font-mono tabular-nums text-[15px] font-semibold text-[#0A0A0A]">KSh 3,500</span>
                        <span className="text-[11px] text-[#9CA3AF]">held in escrow</span>
                      </div>

                      <button
                        disabled
                        aria-disabled="true"
                        className="w-full border border-[#E5E7EB] bg-[#F9FAFB] text-[#9CA3AF] rounded-xl py-3 text-[13px] font-semibold cursor-not-allowed"
                      >
                        Release Payment · Awaiting Completion
                      </button>
                    </div>

                    {/* History */}
                    <p className="text-xs tracking-[0.12em] uppercase font-medium text-[#9CA3AF] mb-3">History</p>
                    <div className={`bg-white rounded-2xl border border-[#E5E7EB] px-4 divide-y divide-[#E5E7EB] ${CARD_SHADOW}`}>
                      {[
                        { fundi: MOCK_FUNDIS[1], job: "Wiring Check",   amount: "KSh 4,200", date: "12 Mar 2026" },
                        { fundi: MOCK_FUNDIS[2], job: "Cabinet Install", amount: "KSh 7,500", date: "28 Feb 2026" },
                      ].map(({ fundi, job, amount, date }) => (
                        <div key={fundi.id} className="py-3.5 flex items-center gap-3">
                          <img
                            src={fundi.photoUrl}
                            alt=""
                            className="w-10 h-10 rounded-xl object-cover flex-shrink-0"
                          />
                          <div className="flex-1 min-w-0">
                            <p className="text-[13px] font-semibold text-[#0A0A0A] truncate">
                              {fundi.name} — {job}
                            </p>
                            <div className="flex items-center gap-2 mt-0.5">
                              <span className="text-[11px] text-[#9CA3AF]">{date}</span>
                              <span className="bg-[#D1FAE5] text-[#10B981] text-[9px] px-1.5 py-0.5 rounded-full font-medium">
                                Completed
                              </span>
                            </div>
                          </div>
                          <span className="font-mono tabular-nums text-[13px] text-[#0A0A0A] font-semibold flex-shrink-0">
                            {amount}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </motion.div>
            )}

            {/* ════ PROFILE TAB ════ */}
            {tab === "profile" && (
              <motion.div
                key="profile"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                transition={{ duration: 0.28, ease: "easeOut" }}
                className="pb-28"
              >
                {!user ? (
                  <AuthWall tabName="profile" onSignIn={() => { setSignInIntent("login"); setSignInVisible(true); }} />
                ) : (
                  <div className="px-4 pt-3 flex flex-col gap-4">
                    {/* Dark user card */}
                    <div
                      className="bg-[#0A0A0A] rounded-2xl p-5 relative border border-[#10B981]/15"
                      style={{ boxShadow: "0 0 30px rgba(16,185,129,0.12)" }}
                    >
                      <button
                        className={`absolute top-4 right-4 text-[#9CA3AF] hover:text-white p-2 -m-2 rounded-lg ${PRESS} ${FOCUS_RING}`}
                        aria-label="Edit profile"
                      >
                        <Pencil size={14} strokeWidth={1.75} />
                      </button>
                      <div className="flex items-center gap-3">
                        <div
                          className="w-14 h-14 rounded-2xl bg-[#10B981] text-white text-[20px] font-semibold flex items-center justify-center flex-shrink-0"
                          style={{ boxShadow: "0 0 22px rgba(16,185,129,0.55)" }}
                        >
                          {user.name[0].toUpperCase()}
                        </div>
                        <div className="min-w-0">
                          <p className="text-[17px] font-semibold text-white leading-tight">{user.name}</p>
                          <p className="text-[12px] text-[#9CA3AF] truncate">{user.location} · {user.phone}</p>
                        </div>
                      </div>
                    </div>

                    {/* Settings list */}
                    <div>
                      <p className="text-xs tracking-[0.12em] uppercase font-medium text-[#9CA3AF] mb-2">Account</p>
                      <div className={`bg-white rounded-2xl border border-[#E5E7EB] divide-y divide-[#E5E7EB] overflow-hidden ${CARD_SHADOW}`}>
                        {[
                          { Icon: Bell,       label: "Notifications"    },
                          { Icon: CreditCard, label: "Payment Methods"  },
                          { Icon: HelpCircle, label: "Help & Support"   },
                          { Icon: Info,       label: "About Fundi"      },
                        ].map(({ Icon, label }) => (
                          <button
                            key={label}
                            type="button"
                            className={`flex items-center gap-3 py-4 px-4 w-full text-left hover:bg-[#F9FAFB] transition-colors ${FOCUS_RING}`}
                          >
                            <Icon size={18} strokeWidth={1.75} className="text-[#4B5563] flex-shrink-0" />
                            <span className="flex-1 text-[13px] text-[#0A0A0A] font-medium">{label}</span>
                            <ChevronRight size={16} strokeWidth={1.75} className="text-[#9CA3AF] flex-shrink-0" />
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Logout */}
                    <button
                      onClick={() => { onUserChange(null); setTab("home"); }}
                      className={`border border-[#E5E7EB] text-[#4B5563] hover:text-[#0A0A0A] hover:border-[#0A0A0A]/30 rounded-xl py-3.5 text-[13px] font-semibold w-full text-center flex items-center justify-center gap-2 transition-colors ${PRESS} ${FOCUS_RING}`}
                    >
                      <LogOut size={14} strokeWidth={1.75} /> Sign Out
                    </button>
                  </div>
                )}
              </motion.div>
            )}

          </AnimatePresence>
        </div>

        {/* ── Bottom Tab Bar ── */}
        <div
          className="absolute bottom-0 left-0 right-0 z-20 bg-white/95 backdrop-blur-md border-t border-[#E5E7EB]"
          style={{ boxShadow: "0 -4px 24px rgba(0,0,0,0.05)" }}
        >
          <div className="flex items-stretch">
            {[
              { id: "home"    as AppTab, Icon: Home,     label: "Home",    handler: () => setTab("home") },
              { id: "explore" as AppTab, Icon: Search,   label: "Explore", handler: () => setTab("explore") },
              { id: "jobs"    as AppTab, Icon: Briefcase, label: "Jobs",   handler: handleJobsTab },
              { id: "profile" as AppTab, Icon: User,     label: "Profile", handler: handleProfileTab },
            ].map(({ id, Icon, label, handler }) => {
              const active = tab === id;
              return (
                <button
                  key={id}
                  onClick={handler}
                  aria-label={label}
                  aria-current={active ? "page" : undefined}
                  className={`flex flex-col items-center flex-1 pt-2.5 pb-4 relative min-h-[56px] ${PRESS} ${FOCUS_RING}`}
                >
                  {active && (
                    <motion.div
                      layoutId="tab-indicator"
                      className="absolute top-0 left-1/2 -translate-x-1/2 w-10 h-0.5 bg-[#10B981] rounded-b-full"
                      style={GLOW.pillStrong}
                      transition={{ type: "spring", stiffness: 380, damping: 30 }}
                    />
                  )}
                  <Icon
                    size={22}
                    strokeWidth={active ? 2 : 1.75}
                    className={active ? "text-[#10B981]" : "text-[#9CA3AF]"}
                    style={active ? GLOW.iconStrong : undefined}
                  />
                  <span
                    className={`text-[10px] tracking-wide uppercase mt-1 font-semibold ${
                      active ? "text-[#0A0A0A]" : "text-[#9CA3AF]"
                    }`}
                  >
                    {label}
                  </span>
                </button>
              );
            })}
          </div>
          <div className="w-32 h-1 bg-[#0A0A0A]/10 rounded-full mx-auto mb-2" />
        </div>
      </div>

      {/* Sign-in overlay */}
      <AnimatePresence>
        {signInVisible && (
          <SignInFlow
            intent={signInIntent}
            fundiName={signInFundiName}
            onSuccess={handleSignInSuccess}
            onClose={() => setSignInVisible(false)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
