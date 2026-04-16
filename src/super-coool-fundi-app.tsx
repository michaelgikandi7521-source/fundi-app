import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Home, Search, Briefcase, User,
  Star, ShieldCheck, Lock, Users,
  AlertCircle, Pencil,
  Bell, CreditCard, Info, HelpCircle,
  ChevronRight, LogOut, ArrowLeft,
  Wifi, Battery,
} from "lucide-react";
import { PlumberIcon, ElectricianIcon, CarpenterIcon, PainterIcon, MasonIcon } from "./category-icons";
import { SignInFlow, SignInIntent } from "@/components/ui/sign-in-flow";
import { Fundi } from "./types";

// ── Mock data ─────────────────────────────────────────────────────────────────

const MOCK_FUNDIS: Fundi[] = [
  { id: "1", name: "James Kamau", category: "Plumber", rating: 4.9, experienceYears: 8, status: "idle", verified: true, photoUrl: "https://picsum.photos/seed/james/200/200", neighborhood: "Kilimani", repeatHires: 12, badges: ["shield-of-trust", "punctual-pro", "community-hero"], location: { lat: -1.2921, lng: 36.8219 }, bio: "Expert plumber with 8+ years in residential and commercial repairs.", workEthic: "Punctual, clean, always explains the problem first.", exp: 2450, rank: "Platinum", totalJobs: 156 },
  { id: "2", name: "Sarah Wanjiku", category: "Electrician", rating: 4.8, experienceYears: 5, status: "idle", verified: true, photoUrl: "https://picsum.photos/seed/sarah/200/200", neighborhood: "Ngong", repeatHires: 8, badges: ["shield-of-trust", "punctual-pro"], location: { lat: -1.3021, lng: 36.8319 }, bio: "Certified electrician focused on home automation and safety audits.", workEthic: "Safety first. Detailed reports, quality materials.", exp: 850, rank: "Gold", totalJobs: 89 },
  { id: "3", name: "David Maina", category: "Carpenter", rating: 4.7, experienceYears: 12, status: "idle", verified: true, photoUrl: "https://picsum.photos/seed/david/200/200", neighborhood: "Roysambu", repeatHires: 15, badges: ["shield-of-trust", "community-hero"], location: { lat: -1.2121, lng: 36.8919 }, bio: "Master carpenter specialising in custom furniture and kitchen fittings.", workEthic: "Attention to detail is my signature.", exp: 4200, rank: "Platinum", totalJobs: 210 },
  { id: "4", name: "John Omondi", category: "Painter", rating: 4.9, experienceYears: 6, status: "idle", verified: true, photoUrl: "https://picsum.photos/seed/john/200/200", neighborhood: "Lavington", repeatHires: 20, badges: ["shield-of-trust"], location: { lat: -1.2721, lng: 36.7819 }, bio: "Professional painter delivering flawless results every time.", workEthic: "Cover furniture, leave the place spotless.", exp: 3000, rank: "Gold", totalJobs: 134 },
  { id: "5", name: "Aisha Hassan", category: "Electrician", rating: 4.6, experienceYears: 4, status: "idle", verified: true, photoUrl: "https://picsum.photos/seed/aisha/200/200", neighborhood: "Westlands", repeatHires: 6, badges: ["punctual-pro"], location: { lat: -1.2621, lng: 36.8019 }, bio: "Skilled in diagnosing and repairing domestic electrical faults.", workEthic: "Very responsive and precise.", exp: 600, rank: "Silver", totalJobs: 45 },
  { id: "6", name: "Peter Njuguna", category: "Mason", rating: 4.8, experienceYears: 10, status: "idle", verified: true, photoUrl: "https://picsum.photos/seed/peter/200/200", neighborhood: "Langata", repeatHires: 18, badges: ["shield-of-trust", "community-hero"], location: { lat: -1.3321, lng: 36.7819 }, bio: "Extensive experience in bricklaying, concreting, and wall repairs.", workEthic: "Hard-working and always delivers on time.", exp: 1200, rank: "Gold", totalJobs: 98 },
  { id: "7", name: "Grace Nduta", category: "Plumber", rating: 4.9, experienceYears: 7, status: "idle", verified: true, photoUrl: "https://picsum.photos/seed/grace/200/200", neighborhood: "Kileleshwa", repeatHires: 22, badges: ["punctual-pro", "shield-of-trust"], location: { lat: -1.2821, lng: 36.7919 }, bio: "Solar heating systems and indoor plumbing specialist.", workEthic: "I leave the workspace cleaner than I found it.", exp: 2800, rank: "Platinum", totalJobs: 176 },
  { id: "8", name: "Vincent Kariuki", category: "Carpenter", rating: 4.5, experienceYears: 3, status: "idle", verified: true, photoUrl: "https://picsum.photos/seed/vincent/200/200", neighborhood: "Kasarani", repeatHires: 4, badges: [], location: { lat: -1.2221, lng: 36.8919 }, bio: "Furniture repair and assembly.", workEthic: "Passionate about modern furniture design.", exp: 400, rank: "Silver", totalJobs: 21 },
];

const CATEGORY_PRICE: Record<string, string> = {
  Plumber: "KSh 2–4K", Electrician: "KSh 3–6K",
  Carpenter: "KSh 2.5–5K", Painter: "KSh 5–15K", Mason: "KSh 3.5–8K",
};

// Ink-stamp rank badge style
const RANK_STYLE: Record<string, { dot: string; badge: string }> = {
  Bronze:   { dot: "bg-[#9C6A2E]", badge: "bg-[#FFF8EE] text-[#9C6A2E] border-[#F0DFB5]" },
  Silver:   { dot: "bg-[#7A7A78]", badge: "bg-[#F5F5F5] text-[#7A7A78] border-[#DDDDDD]" },
  Gold:     { dot: "bg-[#C8A000]", badge: "bg-[#FFFDE7] text-[#C8A000] border-[#FFE082]" },
  Platinum: { dot: "bg-[#FFD600]", badge: "bg-[#FFFDE7] text-[#111111] border-[#FFE082]" },
  Diamond:  { dot: "bg-[#111111]", badge: "bg-[#F5F5F5] text-[#111111] border-[#DDDDDD]" },
};

const CATEGORIES = ["All", "Plumber", "Electrician", "Carpenter", "Painter", "Mason"];

const SERVICES = [
  { label: "Plumber",     Icon: PlumberIcon },
  { label: "Electrician", Icon: ElectricianIcon },
  { label: "Carpenter",   Icon: CarpenterIcon },
  { label: "Painter",     Icon: PainterIcon },
  { label: "Mason",       Icon: MasonIcon },
] as const;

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
    <div className="flex-shrink-0 w-[152px] bg-white rounded-2xl border border-[#F0E868] overflow-hidden">
      <div className="relative">
        <img src={fundi.photoUrl} alt={fundi.name} className="w-full h-[100px] object-cover" />
        {fundi.verified && (
          <div className="absolute top-2 right-2 w-2 h-2 rounded-full bg-[#FFD600] ring-2 ring-white" />
        )}
      </div>
      <div className="p-3">
        <p className="text-[13px] font-semibold text-[#111111] truncate">{fundi.name}</p>
        <p className="text-[11px] text-[#999999]">{fundi.category} · {fundi.neighborhood}</p>
        <div className="flex items-center justify-between mt-2">
          <div className="flex items-center gap-1">
            <Star className="w-3 h-3 fill-[#FFD600] text-[#FFD600]" strokeWidth={1.5} />
            <span className="font-mono text-[12px] text-[#111111]">{fundi.rating}</span>
          </div>
          <button onClick={onBook} className="text-[11px] font-semibold text-[#111111]">
            Book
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
                  ? "bg-[#FFD600]"
                  : step.state === "done"
                  ? "bg-[#FFD600] opacity-40"
                  : "bg-[#EEEEEE]"
              }`}
            />
            <span className="text-[9px] text-[#999999] text-center leading-tight">{step.label}</span>
          </div>
          {i < ESCROW_STEPS.length - 1 && (
            <div className="h-px bg-[#EEEEEE] flex-1 mt-1.5 shrink-0" />
          )}
        </div>
      ))}
    </div>
  );
}

// ── XP Rank bar ───────────────────────────────────────────────────────────────

function RankBar({ exp }: { exp: number }) {
  const pct = Math.min(100, Math.round((exp / 5000) * 100));
  const xpToNext = 7500 - exp;
  return (
    <div className="bg-white rounded-2xl border border-[#F0E868] p-4">
      <div className="flex items-center justify-between mb-2">
        <span className={`text-[9px] px-1.5 py-0.5 rounded border font-medium ${RANK_STYLE.Platinum.badge}`}>
          Platinum
        </span>
        <span className="font-mono text-[#111111] text-[13px] font-semibold">{exp.toLocaleString()} XP</span>
      </div>
      <div className="h-1.5 bg-[#F0ECC0] rounded-full overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 1, ease: "easeOut", delay: 0.3 }}
          className="h-full rounded-full bg-[#FFD600]"
        />
      </div>
      <p className="text-[11px] text-[#999999] mt-1.5">{xpToNext.toLocaleString()} XP to Diamond</p>
    </div>
  );
}

// ── Auth wall ─────────────────────────────────────────────────────────────────

function AuthWall({ tabName, onSignIn }: { tabName: string; onSignIn: () => void }) {
  return (
    <div className="bg-white rounded-2xl border border-[#F0E868] p-6 mx-4 mt-6 text-center">
      <Briefcase size={32} strokeWidth={1.5} className="text-[#A8A49E] mx-auto" />
      <p className="text-[16px] font-semibold text-[#1A1A18] mt-3">
        {tabName === "jobs" ? "Your bookings" : "Your profile"}
      </p>
      <p className="text-[13px] text-[#6B6860] mt-1">
        {tabName === "jobs"
          ? "Sign in to manage your jobs and escrow."
          : "Sign in to view and manage your account."}
      </p>
      <button
        onClick={onSignIn}
        className="bg-[#1A1A18] text-white rounded-xl py-3 px-6 text-[13px] font-semibold mt-4 w-full"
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
        className="relative w-full max-w-[390px] h-[844px] rounded-[48px] overflow-hidden bg-[#FFFCE8] flex flex-col"
        style={{ boxShadow: "0 0 0 8px #111, 0 0 0 9px #333, 0 40px 120px rgba(0,0,0,0.8)" }}
      >
        {/* Notch */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-7 bg-black rounded-b-2xl z-30 flex items-center justify-center">
          <div className="w-16 h-4 bg-black rounded-full" />
        </div>

        {/* Status Bar */}
        <div className="relative z-20 flex items-center justify-between px-7 pt-2 pb-1 shrink-0">
          <span className="text-[#1A1A18] text-xs font-semibold">{time}</span>
          <div className="flex items-center gap-1 text-[#1A1A18]">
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
                    <p className="text-[13px] text-[#A8A49E]">{greeting}</p>
                    <h1 className="text-[18px] font-semibold text-[#1A1A18] leading-tight">
                      {user ? user.name.split(" ")[0] : "Nairobi"}
                    </h1>
                  </div>
                  <button
                    onClick={() => requireAuth("login") && setTab("profile")}
                    className="w-9 h-9 rounded-full bg-[#FFD600] text-[#111111] flex items-center justify-center text-sm font-semibold flex-shrink-0"
                  >
                    {user
                      ? <span className="text-[14px] font-semibold">{user.name[0].toUpperCase()}</span>
                      : <User size={16} strokeWidth={1.5} />}
                  </button>
                </div>

                {/* Search bar */}
                <button
                  onClick={() => setTab("explore")}
                  className="w-full flex items-center gap-3 h-11 px-4 rounded-xl bg-white border border-[#F0E868] mb-5 text-left"
                >
                  <Search size={16} strokeWidth={1.5} className="text-[#A8A49E] shrink-0" />
                  <span className="text-[#A8A49E] text-sm flex-1">Search for a fundi or trade...</span>
                </button>

                {/* Services */}
                <div className="mb-5">
                  <p className="text-xs tracking-[0.12em] uppercase font-medium text-[#A8A49E] mb-3">Services</p>
                  <div
                    className="flex gap-4 overflow-x-auto pb-1 scrollbar-none -mx-4 px-4"
                    style={{ msOverflowStyle: "none", scrollbarWidth: "none" } as React.CSSProperties}
                  >
                    {SERVICES.map(({ label, Icon }) => (
                      <button
                        key={label}
                        onClick={() => { setFilterCat(label); setTab("explore"); }}
                        className="flex flex-col items-center gap-1.5 flex-shrink-0"
                      >
                        <div className="w-[88px] h-[88px] rounded-3xl bg-[#111111] border border-[#FFD600]/40 flex items-center justify-center">
                          <Icon size={52} className="text-[#FFD600]" />
                        </div>
                        <span className="text-[11px] text-[#666666] text-center font-medium">{label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Emergency strip */}
                <div className="bg-[#1A1A18] rounded-2xl px-4 py-3.5 flex items-center justify-between mb-5">
                  <div className="flex items-center gap-2.5">
                    <AlertCircle size={18} strokeWidth={1.5} className="text-[#FFD600] shrink-0" />
                    <div>
                      <p className="text-white text-[13px] font-medium">Need urgent help?</p>
                      <p className="text-[#A8A49E] text-[11px]">We'll match you in minutes</p>
                    </div>
                  </div>
                  <button
                    onClick={() => handleBook(MOCK_FUNDIS[0])}
                    className="bg-[#FFD600] text-[#111111] text-[11px] font-semibold px-3 py-1.5 rounded-lg flex-shrink-0"
                  >
                    Book Now
                  </button>
                </div>

                {/* Top Rated */}
                <div className="mb-5">
                  <div className="flex items-center justify-between mb-3">
                    <p className="text-xs tracking-[0.12em] uppercase font-medium text-[#A8A49E]">Top Rated</p>
                    <button
                      onClick={() => setTab("explore")}
                      className="text-[11px] text-[#111111] font-semibold flex items-center gap-0.5"
                    >
                      See all <ChevronRight size={12} strokeWidth={1.5} />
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
                  <p className="text-xs tracking-[0.12em] uppercase font-medium text-[#A8A49E] mb-3">Why Fundi</p>
                  <div className="flex gap-2">
                    {[
                      { Icon: ShieldCheck, title: "Verified",  body: "Every fundi background-checked" },
                      { Icon: Lock,        title: "Escrow",    body: "Pay only when done" },
                      { Icon: Users,       title: "Community", body: "Repeat-hire rated" },
                    ].map(({ Icon, title, body }) => (
                      <div key={title} className="flex-1 bg-white rounded-xl border border-[#F0E868] p-3">
                        <Icon size={16} strokeWidth={1.5} className="text-[#111111]" />
                        <p className="text-[10px] font-semibold text-[#1A1A18] mt-1">{title}</p>
                        <p className="text-[9px] text-[#A8A49E] leading-tight mt-0.5">{body}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Back to site */}
                <button
                  onClick={onBackToSite}
                  className="flex items-center gap-1.5 text-[#A8A49E] text-xs hover:text-[#6B6860] transition-colors mt-1 mb-2"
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
                  <p className="text-xs tracking-[0.12em] uppercase font-medium text-[#A8A49E] mb-3">Find a Fundi</p>

                  {/* Search input */}
                  <div className="relative mb-3">
                    <Search
                      size={16}
                      strokeWidth={1.5}
                      className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#A8A49E] pointer-events-none"
                    />
                    <input
                      type="search"
                      placeholder="Search by name, skill, or area..."
                      value={searchQ}
                      onChange={(e) => setSearchQ(e.target.value)}
                      className="w-full h-11 pl-10 pr-4 bg-white border border-[#F0E868] rounded-xl text-[#111111] placeholder:text-[#999999] text-sm focus:outline-none focus:border-[#FFD600] transition-all"
                    />
                  </div>

                  {/* Category chips */}
                  <div
                    className="flex gap-2 overflow-x-auto pb-1 scrollbar-none -mx-4 px-4"
                    style={{ msOverflowStyle: "none", scrollbarWidth: "none" } as React.CSSProperties}
                  >
                    {CATEGORIES.map((label) => (
                      <button
                        key={label}
                        onClick={() => setFilterCat(label)}
                        className={`h-8 px-3 rounded-md text-[11px] font-medium shrink-0 border transition-all ${
                          filterCat === label
                            ? "bg-[#111111] text-white border-[#111111]"
                            : "bg-[#FFF9D4] text-[#111111] border-[#F0E868]"
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>

                <p className="text-[11px] text-[#A8A49E] mb-3">{filteredFundis.length} verified fundis</p>

                {filteredFundis.length === 0 ? (
                  <div className="text-center py-12">
                    <AlertCircle size={32} strokeWidth={1.5} className="mx-auto mb-2 text-[#A8A49E]" />
                    <p className="text-[#6B6860] text-sm">No fundis match your search.</p>
                  </div>
                ) : (
                  <div className="bg-white rounded-2xl border border-[#F0E868] px-4 divide-y divide-[#F0E868]">
                    {filteredFundis.map((f) => {
                      const price = CATEGORY_PRICE[f.category] ?? "KSh 1.5–3K";
                      const rank = RANK_STYLE[f.rank] ?? RANK_STYLE.Bronze;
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
                              <p className="text-[14px] font-semibold text-[#1A1A18] truncate">{f.name}</p>
                              <span className={`text-[9px] px-1.5 py-0.5 rounded border font-medium flex-shrink-0 ${rank.badge}`}>
                                {f.rank}
                              </span>
                            </div>
                            <p className="text-[12px] text-[#A8A49E]">{f.category} · {f.neighborhood}</p>
                            <div className="flex items-center gap-1 mt-0.5 flex-wrap">
                              <Star size={11} strokeWidth={1.5} className="fill-[#FFD600] text-[#FFD600]" />
                              <span className="font-mono text-[11px] text-[#1A1A18]">{f.rating}</span>
                              <span className="text-[#A8A49E] text-[11px]">· {f.totalJobs} jobs · {f.repeatHires}x repeat</span>
                            </div>
                          </div>

                          {/* Price + Book */}
                          <div className="flex flex-col items-end gap-1.5 flex-shrink-0">
                            <span className="font-mono text-[13px] text-[#111111] font-semibold">{price}</span>
                            <button
                              onClick={() => handleBook(f)}
                              className="bg-[#111111] text-white text-[10px] px-2.5 py-1 rounded-lg font-medium"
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
                    <div className="bg-white rounded-2xl border border-[#F0E868] p-4 mb-5">
                      <div className="flex items-center justify-between mb-3">
                        <p className="text-xs tracking-[0.12em] uppercase font-medium text-[#999999]">Active Job</p>
                        <span className="bg-[#FFF9C4] text-[#111111] text-[10px] px-2 py-0.5 rounded-full font-medium">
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
                          <p className="text-[15px] font-semibold text-[#1A1A18]">{MOCK_FUNDIS[0].name}</p>
                          <p className="text-[12px] text-[#A8A49E]">{MOCK_FUNDIS[0].category} · Leaky pipe fix</p>
                        </div>
                      </div>

                      <EscrowBar />

                      <div className="flex items-center justify-between mt-3 mb-3">
                        <span className="font-mono text-[15px] font-semibold text-[#1A1A18]">KSh 3,500</span>
                        <span className="text-[11px] text-[#A8A49E]">held in escrow</span>
                      </div>

                      <button
                        disabled
                        className="w-full border border-[#FFD600] text-[#111111] rounded-xl py-2.5 text-[13px] font-medium opacity-40 cursor-not-allowed"
                      >
                        Release Payment
                      </button>
                    </div>

                    {/* History */}
                    <p className="text-xs tracking-[0.12em] uppercase font-medium text-[#A8A49E] mb-3">History</p>
                    <div className="bg-white rounded-2xl border border-[#F0E868] px-4 divide-y divide-[#F0E868]">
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
                            <p className="text-[13px] font-semibold text-[#1A1A18] truncate">
                              {fundi.name} — {job}
                            </p>
                            <div className="flex items-center gap-2 mt-0.5">
                              <span className="text-[11px] text-[#A8A49E]">{date}</span>
                              <span className="bg-[#FFF9C4] text-[#111111] text-[9px] px-1.5 py-0.5 rounded-full font-medium">
                                Completed
                              </span>
                            </div>
                          </div>
                          <span className="font-mono text-[13px] text-[#1A1A18] font-semibold flex-shrink-0">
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
                    <div className="bg-[#1A1A18] rounded-2xl p-4 relative">
                      <button className="absolute top-4 right-4 text-[#A8A49E]" aria-label="Edit profile">
                        <Pencil size={14} strokeWidth={1.5} />
                      </button>
                      <div className="flex items-center gap-3">
                        <div className="w-14 h-14 rounded-2xl bg-[#FFD600] text-[#111111] text-[20px] font-semibold flex items-center justify-center flex-shrink-0">
                          {user.name[0].toUpperCase()}
                        </div>
                        <div className="min-w-0">
                          <p className="text-[17px] font-semibold text-white leading-tight">{user.name}</p>
                          <p className="text-[12px] text-[#A8A49E] truncate">{user.location} · {user.phone}</p>
                        </div>
                      </div>
                    </div>

                    {/* XP / Rank bar */}
                    <RankBar exp={2450} />

                    {/* Settings list */}
                    <div>
                      <p className="text-xs tracking-[0.12em] uppercase font-medium text-[#A8A49E] mb-2">Account</p>
                      <div className="bg-white rounded-2xl border border-[#F0E868] divide-y divide-[#F0E868]">
                        {[
                          { Icon: Bell,       label: "Notifications"    },
                          { Icon: CreditCard, label: "Payment Methods"  },
                          { Icon: HelpCircle, label: "Help & Support"   },
                          { Icon: Info,       label: "About Fundi"      },
                        ].map(({ Icon, label }) => (
                          <div key={label} className="flex items-center gap-3 py-3.5 px-4">
                            <Icon size={16} strokeWidth={1.5} className="text-[#6B6860] flex-shrink-0" />
                            <span className="flex-1 text-[13px] text-[#1A1A18]">{label}</span>
                            <ChevronRight size={14} strokeWidth={1.5} className="text-[#A8A49E] flex-shrink-0" />
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Logout */}
                    <button
                      onClick={() => { onUserChange(null); setTab("home"); }}
                      className="border border-[#F0E868] text-[#666666] rounded-xl py-3 text-[13px] w-full text-center flex items-center justify-center gap-2"
                    >
                      <LogOut size={14} strokeWidth={1.5} /> Sign Out
                    </button>
                  </div>
                )}
              </motion.div>
            )}

          </AnimatePresence>
        </div>

        {/* ── Bottom Tab Bar ── */}
        <div className="absolute bottom-0 left-0 right-0 z-20 bg-white border-t border-[#FFD600]">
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
                  className="flex flex-col items-center flex-1 pt-2 pb-4 relative"
                >
                  {active && (
                    <div className="absolute top-0 left-0 right-0 h-0.5 bg-[#FFD600]" />
                  )}
                  <Icon
                    size={20}
                    strokeWidth={1.5}
                    className={active ? "text-[#1A1A18]" : "text-[#A8A49E]"}
                  />
                  <span
                    className={`text-[10px] tracking-wide uppercase mt-1 font-medium ${
                      active ? "text-[#1A1A18]" : "text-[#A8A49E]"
                    }`}
                  >
                    {label}
                  </span>
                </button>
              );
            })}
          </div>
          <div className="w-32 h-1 bg-[#1A1A18]/10 rounded-full mx-auto mb-2" />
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
