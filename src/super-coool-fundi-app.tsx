import { lazy, Suspense, useState, type CSSProperties } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Home, Search, Briefcase, User,
  Star, ShieldCheck, Lock, Users,
  AlertCircle, MessageCircle, FileText, HardHat,
  ChevronRight, LogOut, Globe, Clock,
  Droplets, Zap, Hammer, Paintbrush, Layers,
} from "lucide-react";
import type { SignInIntent } from "@/components/ui/sign-in-flow";
import { Fundi } from "./types";

// The sign-in sheet pulls in Three.js for its background — load it only when opened.
const SignInFlow = lazy(() =>
  import("@/components/ui/sign-in-flow").then((m) => ({ default: m.SignInFlow }))
);
import BookingSheet from "./components/BookingSheet";
import FundiAvatar from "./components/FundiAvatar";
import { openUrl, openWhatsApp, saveRow } from "./lib/contact";
import { WEBSITE_URL } from "./config";

// ── Sample data ───────────────────────────────────────────────────────────────
// To send a Fundi's bookings straight to their own WhatsApp, add their number
// in international format, e.g. `whatsapp: "254712345678"`. Only add numbers
// the Fundi has agreed to share. Fundis without one are booked via the Fundi team.

const MOCK_FUNDIS: Fundi[] = [
  { id: "1", name: "James Kamau", category: "Plumber", rating: 4.9, experienceYears: 8, status: "idle", verified: true, photoUrl: "", neighborhood: "Kilimani", repeatHires: 12, location: { lat: -1.2921, lng: 36.8219 }, bio: "Expert plumber with 8+ years in residential and commercial repairs.", workEthic: "Punctual, clean, always explains the problem first.", totalJobs: 156 },
  { id: "2", name: "Sarah Wanjiku", category: "Electrician", rating: 4.8, experienceYears: 5, status: "idle", verified: true, photoUrl: "", neighborhood: "Ngong", repeatHires: 8, location: { lat: -1.3021, lng: 36.8319 }, bio: "Certified electrician focused on home automation and safety audits.", workEthic: "Safety first. Detailed reports, quality materials.", totalJobs: 89 },
  { id: "3", name: "David Maina", category: "Carpenter", rating: 4.7, experienceYears: 12, status: "idle", verified: true, photoUrl: "", neighborhood: "Roysambu", repeatHires: 15, location: { lat: -1.2121, lng: 36.8919 }, bio: "Master carpenter specialising in custom furniture and kitchen fittings.", workEthic: "Attention to detail is my signature.", totalJobs: 210 },
  { id: "4", name: "John Omondi", category: "Painter", rating: 4.9, experienceYears: 6, status: "idle", verified: true, photoUrl: "", neighborhood: "Lavington", repeatHires: 20, location: { lat: -1.2721, lng: 36.7819 }, bio: "Professional painter delivering flawless results every time.", workEthic: "Cover furniture, leave the place spotless.", totalJobs: 134 },
  { id: "5", name: "Aisha Hassan", category: "Electrician", rating: 4.6, experienceYears: 4, status: "idle", verified: true, photoUrl: "", neighborhood: "Westlands", repeatHires: 6, location: { lat: -1.2621, lng: 36.8019 }, bio: "Skilled in diagnosing and repairing domestic electrical faults.", workEthic: "Very responsive and precise.", totalJobs: 45 },
  { id: "6", name: "Peter Njuguna", category: "Mason", rating: 4.8, experienceYears: 10, status: "idle", verified: true, photoUrl: "", neighborhood: "Langata", repeatHires: 18, location: { lat: -1.3321, lng: 36.7819 }, bio: "Extensive experience in bricklaying, concreting, and wall repairs.", workEthic: "Hard-working and always delivers on time.", totalJobs: 98 },
  { id: "7", name: "Grace Nduta", category: "Plumber", rating: 4.9, experienceYears: 7, status: "idle", verified: true, photoUrl: "", neighborhood: "Kileleshwa", repeatHires: 22, location: { lat: -1.2821, lng: 36.7919 }, bio: "Solar heating systems and indoor plumbing specialist.", workEthic: "I leave the workspace cleaner than I found it.", totalJobs: 176 },
  { id: "8", name: "Vincent Kariuki", category: "Carpenter", rating: 4.5, experienceYears: 3, status: "idle", verified: true, photoUrl: "", neighborhood: "Kasarani", repeatHires: 4, location: { lat: -1.2221, lng: 36.8919 }, bio: "Furniture repair and assembly.", workEthic: "Passionate about modern furniture design.", totalJobs: 21 },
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
const NO_SCROLLBAR = { msOverflowStyle: "none", scrollbarWidth: "none" } as CSSProperties;

// ── Types ─────────────────────────────────────────────────────────────────────

type AppTab = "home" | "explore" | "jobs" | "profile";
export interface AppUser {
  name: string;
  email: string;
  phone: string;
  location: string;
  role?: "client" | "fundi";
}
interface FundiAppProps {
  user: AppUser | null;
  onUserChange: (u: AppUser | null) => void;
}

// ── Profiles remembered on this device, so "Log in" (phone only) can restore them ──

const PROFILES_KEY = "fundi:profiles";
const normalisePhone = (p: string) => p.replace(/\D/g, "").replace(/^0/, "");

function loadKnownProfile(phone: string): AppUser | null {
  try {
    const all = JSON.parse(localStorage.getItem(PROFILES_KEY) ?? "{}") as Record<string, AppUser>;
    return all[normalisePhone(phone)] ?? null;
  } catch {
    return null;
  }
}

function rememberProfile(u: AppUser) {
  try {
    const all = JSON.parse(localStorage.getItem(PROFILES_KEY) ?? "{}") as Record<string, AppUser>;
    all[normalisePhone(u.phone)] = u;
    localStorage.setItem(PROFILES_KEY, JSON.stringify(all));
  } catch {
    /* storage unavailable — login just won't remember the name */
  }
}

const openExternal = openUrl;

// ── Mini card (top-rated horizontal scroll) ───────────────────────────────────

function MiniCard({ fundi, onBook }: { fundi: Fundi; onBook: () => void }) {
  return (
    <div className={`flex-shrink-0 w-[160px] bg-white rounded-2xl border border-[#E5E7EB] overflow-hidden ${CARD_SHADOW} hover:border-[#10B981]/40 transition-colors`}>
      <div className="relative">
        <FundiAvatar name={fundi.name} category={fundi.category} className="w-full h-[104px] text-2xl" />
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
            className={`text-[11px] font-bold text-[#047857] hover:text-[#065F46] px-2 py-1 -mr-1 rounded-md ${PRESS} ${FOCUS_RING}`}
          >
            Book →
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Auth wall ─────────────────────────────────────────────────────────────────

function AuthWall({ tabName, onSignIn }: { tabName: "jobs" | "profile"; onSignIn: () => void }) {
  return (
    <div className={`bg-white rounded-2xl border border-[#E5E7EB] p-6 mx-4 mt-6 text-center ${CARD_SHADOW}`}>
      <Briefcase size={32} strokeWidth={1.5} className="text-[#9CA3AF] mx-auto" />
      <p className="text-[16px] font-semibold text-[#0A0A0A] mt-3">
        {tabName === "jobs" ? "Your bookings" : "Your profile"}
      </p>
      <p className="text-[13px] text-[#4B5563] mt-1">
        {tabName === "jobs" ? "Log in to see the jobs you've booked." : "Log in to see and manage your account."}
      </p>
      <button
        onClick={onSignIn}
        className={`bg-[#0A0A0A] text-white rounded-xl py-3.5 px-6 text-[13px] font-semibold mt-4 w-full border border-[#10B981]/40 ${PRESS} ${FOCUS_RING}`}
        style={GLOW.pillSoft}
      >
        Log in
      </button>
    </div>
  );
}

// ── Settings row ──────────────────────────────────────────────────────────────

function Row({ Icon, label, onClick }: { Icon: typeof Home; label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex items-center gap-3 py-4 px-4 w-full text-left hover:bg-[#F9FAFB] transition-colors ${FOCUS_RING}`}
    >
      <Icon size={18} strokeWidth={1.75} className="text-[#4B5563] flex-shrink-0" />
      <span className="flex-1 text-[13px] text-[#0A0A0A] font-medium">{label}</span>
      <ChevronRight size={16} strokeWidth={1.75} className="text-[#9CA3AF] flex-shrink-0" />
    </button>
  );
}

// ── Main App Component ────────────────────────────────────────────────────────

export default function FundiApp({ user, onUserChange }: FundiAppProps) {
  const [tab, setTab] = useState<AppTab>("home");
  const [searchQ, setSearchQ] = useState("");
  const [filterCat, setFilterCat] = useState("All");

  // Sign-in state
  const [signInVisible, setSignInVisible] = useState(false);
  const [signInIntent, setSignInIntent] = useState<SignInIntent>("login");

  // Booking sheet — no sign-in needed; requests go to WhatsApp
  const [booking, setBooking] = useState<{ fundi: Fundi | null; urgent: boolean } | null>(null);

  const openSignIn = (intent: SignInIntent) => {
    setSignInIntent(intent);
    setSignInVisible(true);
  };

  const handleSignInSuccess = (u: AppUser) => {
    setSignInVisible(false);
    if (signInIntent === "login") {
      // Login only asks for a phone number — restore the rest of a known profile.
      onUserChange(loadKnownProfile(u.phone) ?? { ...u, name: "Guest", role: "client" });
      return;
    }
    const role = signInIntent === "apply-fundi" ? "fundi" : "client";
    const next: AppUser = { ...u, role };
    rememberProfile(next);
    onUserChange(next);
    // Applications and sign-ups land in the request log so nobody is lost.
    void saveRow("requests", {
      kind: role === "fundi" ? "fundi_application" : "client_signup",
      name: u.name.trim(),
      phone: u.phone,
      email: u.email.trim(),
      location: u.location.trim(),
      details: { source: "app" },
    });
    if (role === "fundi") setTab("profile");
  };

  const handleBook = (fundi: Fundi | null, urgent = false) => setBooking({ fundi, urgent });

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
  const firstName = user?.name.trim().split(" ")[0] || "there";

  return (
    // Full-screen on phones (and inside the Android app). On wide screens the
    // app is shown in a phone-sized frame so it reads as a mobile app.
    <div className="min-h-[100dvh] bg-white lg:bg-zinc-950 lg:flex lg:items-center lg:justify-center lg:p-8">
      <div
        className="relative w-full h-[100dvh] bg-white flex flex-col overflow-hidden lg:max-w-[390px] lg:h-[844px] lg:rounded-[48px] lg:shadow-[0_0_0_8px_#111,0_0_0_9px_#333,0_40px_120px_rgba(0,0,0,0.8)]"
      >
        {/* Screen Content */}
        <div
          className="flex-1 overflow-y-auto overflow-x-hidden scrollbar-none pt-[env(safe-area-inset-top)] lg:pt-6"
          style={NO_SCROLLBAR}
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
                    <p className="text-[13px] text-[#6B7280]">{greeting}</p>
                    <h1 className="text-[18px] font-semibold text-[#0A0A0A] leading-tight">
                      {user ? firstName : "Nairobi"}
                    </h1>
                  </div>
                  <button
                    onClick={() => (user ? setTab("profile") : openSignIn("login"))}
                    aria-label={user ? "Open profile" : "Log in"}
                    className={`w-10 h-10 rounded-full bg-[#10B981] text-white flex items-center justify-center text-sm font-semibold flex-shrink-0 ${PRESS} ${FOCUS_RING}`}
                    style={GLOW.pillStrong}
                  >
                    {user
                      ? <span className="text-[14px] font-semibold">{(user.name.trim()[0] ?? "?").toUpperCase()}</span>
                      : <User size={16} strokeWidth={1.5} />}
                  </button>
                </div>

                {/* Search bar */}
                <button
                  onClick={() => setTab("explore")}
                  aria-label="Open search"
                  className={`w-full flex items-center gap-3 h-12 px-4 rounded-2xl bg-white border border-[#E5E7EB] mb-5 text-left ${CARD_SHADOW} hover:border-[#10B981]/40 transition-colors ${FOCUS_RING}`}
                >
                  <Search size={16} strokeWidth={1.75} className="text-[#6B7280] shrink-0" />
                  <span className="text-[#6B7280] text-sm flex-1">Search for a fundi or trade...</span>
                </button>

                {/* Services */}
                <div className="mb-5">
                  <p className="text-xs tracking-[0.12em] uppercase font-medium text-[#6B7280] mb-3">Services</p>
                  <div className="flex gap-4 overflow-x-auto pb-1 scrollbar-none -mx-4 px-4" style={NO_SCROLLBAR}>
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

                {/* Urgent strip */}
                <div
                  className="bg-[#0A0A0A] rounded-2xl px-4 py-4 flex items-center justify-between gap-3 mb-5 border border-[#10B981]/20"
                  style={{ boxShadow: "0 0 24px rgba(16,185,129,0.18)" }}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <AlertCircle size={20} strokeWidth={1.75} className="text-[#10B981] shrink-0" style={GLOW.iconSoft} />
                    <div className="min-w-0">
                      <p className="text-white text-[13px] font-semibold">Need urgent help?</p>
                      <p className="text-[#9CA3AF] text-[11px]">Tell us the job and we'll find a Fundi</p>
                    </div>
                  </div>
                  <button
                    onClick={() => handleBook(null, true)}
                    aria-label="Book an urgent job"
                    className={`bg-[#10B981] text-[#0A0A0A] text-[12px] font-bold px-4 h-10 rounded-xl flex-shrink-0 ${PRESS} ${FOCUS_RING}`}
                    style={GLOW.pillStrong}
                  >
                    Book Now
                  </button>
                </div>

                {/* Top Rated */}
                <div className="mb-5">
                  <div className="flex items-center justify-between mb-3">
                    <p className="text-xs tracking-[0.12em] uppercase font-medium text-[#6B7280]">Top Rated</p>
                    <button
                      onClick={() => setTab("explore")}
                      className={`text-[11px] text-[#047857] hover:text-[#065F46] font-semibold flex items-center gap-0.5 px-2 py-1 -mr-2 rounded ${FOCUS_RING}`}
                    >
                      See all <ChevronRight size={12} strokeWidth={2} />
                    </button>
                  </div>
                  <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-none -mx-4 px-4" style={NO_SCROLLBAR}>
                    {topFundis.map((f) => (
                      <MiniCard key={f.id} fundi={f} onBook={() => handleBook(f)} />
                    ))}
                  </div>
                </div>

                {/* Trust pillars */}
                <div className="mb-5">
                  <p className="text-xs tracking-[0.12em] uppercase font-medium text-[#6B7280] mb-3">Why Fundi</p>
                  <div className="flex gap-2">
                    {[
                      { Icon: ShieldCheck, title: "Verified",  body: "Every fundi ID-checked" },
                      { Icon: Lock,        title: "Protected", body: "Pay only when done" },
                      { Icon: Users,       title: "Rated",     body: "Real client reviews" },
                    ].map(({ Icon, title, body }) => (
                      <div key={title} className={`flex-1 bg-white rounded-xl border border-[#E5E7EB] p-3 ${CARD_SHADOW}`}>
                        <Icon size={16} strokeWidth={1.75} className="text-[#10B981]" style={GLOW.iconSoft} />
                        <p className="text-[11px] font-semibold text-[#0A0A0A] mt-1">{title}</p>
                        <p className="text-[10px] text-[#6B7280] leading-tight mt-0.5">{body}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Fundi recruitment */}
                {user?.role !== "fundi" && (
                  <button
                    onClick={() => (user ? setTab("profile") : openSignIn("apply-fundi"))}
                    className={`w-full flex items-center gap-3 bg-[#ECFDF5] border border-[#A7F3D0] rounded-2xl p-4 text-left ${PRESS} ${FOCUS_RING}`}
                  >
                    <HardHat size={22} strokeWidth={1.75} className="text-[#047857] shrink-0" />
                    <div className="flex-1">
                      <p className="text-[13px] font-semibold text-[#065F46]">Are you a skilled Fundi?</p>
                      <p className="text-[11px] text-[#047857]">Apply to get jobs near you</p>
                    </div>
                    <ChevronRight size={16} className="text-[#047857]" />
                  </button>
                )}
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
                  <p className="text-xs tracking-[0.12em] uppercase font-medium text-[#6B7280] mb-3">Find a Fundi</p>

                  {/* Search input */}
                  <div className="relative mb-3">
                    <Search
                      size={16}
                      strokeWidth={1.5}
                      className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#6B7280] pointer-events-none"
                    />
                    <label htmlFor="app-search" className="sr-only">Search fundis</label>
                    <input
                      id="app-search"
                      type="search"
                      placeholder="Search by name, skill, or area..."
                      value={searchQ}
                      onChange={(e) => setSearchQ(e.target.value)}
                      className="w-full h-11 pl-10 pr-4 bg-white border border-[#E5E7EB] rounded-xl text-[#0A0A0A] placeholder:text-[#9CA3AF] text-base focus:outline-none focus:border-[#10B981] transition-all"
                    />
                  </div>

                  {/* Category chips */}
                  <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none -mx-4 px-4" style={NO_SCROLLBAR}>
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

                <p className="text-[11px] text-[#6B7280] mb-3">{filteredFundis.length} verified fundis</p>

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
                          <FundiAvatar name={f.name} category={f.category} className="w-12 h-12 rounded-xl text-sm" />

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
                            <p className="text-[12px] text-[#6B7280]">{f.category} · {f.neighborhood}</p>
                            <div className="flex items-center gap-1 mt-0.5 flex-wrap">
                              <Star size={11} strokeWidth={1.5} className="fill-[#10B981] text-[#10B981]" />
                              <span className="font-mono tabular-nums text-[11px] text-[#0A0A0A]">{f.rating}</span>
                              <span className="text-[#6B7280] text-[11px]">· {f.totalJobs} jobs · {f.repeatHires}x repeat</span>
                            </div>
                          </div>

                          {/* Price + Book */}
                          <div className="flex flex-col items-end gap-1.5 flex-shrink-0">
                            <span className="font-mono tabular-nums text-[13px] text-[#047857] font-semibold">{price}</span>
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
                  <AuthWall tabName="jobs" onSignIn={() => openSignIn("login")} />
                ) : (
                  <div className="px-4 pt-3">
                    <p className="text-xs tracking-[0.12em] uppercase font-medium text-[#6B7280] mb-3">Your jobs</p>
                    <div className={`bg-white rounded-2xl border border-[#E5E7EB] p-6 text-center ${CARD_SHADOW}`}>
                      <Briefcase size={32} strokeWidth={1.5} className="text-[#9CA3AF] mx-auto" />
                      <p className="text-[16px] font-semibold text-[#0A0A0A] mt-3">No jobs yet</p>
                      <p className="text-[13px] text-[#4B5563] mt-1 leading-relaxed">
                        Bookings are confirmed with you on WhatsApp for now. Job tracking in the app is coming soon.
                      </p>
                      <button
                        onClick={() => handleBook(null)}
                        className={`bg-[#0A0A0A] text-white rounded-xl py-3.5 px-6 text-[13px] font-semibold mt-4 w-full ${PRESS} ${FOCUS_RING}`}
                      >
                        Book a Fundi
                      </button>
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
                  <AuthWall tabName="profile" onSignIn={() => openSignIn("login")} />
                ) : (
                  <div className="px-4 pt-3 flex flex-col gap-4">
                    {/* Dark user card */}
                    <div
                      className="bg-[#0A0A0A] rounded-2xl p-5 relative border border-[#10B981]/15"
                      style={{ boxShadow: "0 0 30px rgba(16,185,129,0.12)" }}
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className="w-14 h-14 rounded-2xl bg-[#10B981] text-white text-[20px] font-semibold flex items-center justify-center flex-shrink-0"
                          style={{ boxShadow: "0 0 22px rgba(16,185,129,0.55)" }}
                        >
                          {(user.name.trim()[0] ?? "?").toUpperCase()}
                        </div>
                        <div className="min-w-0">
                          <p className="text-[17px] font-semibold text-white leading-tight truncate">{user.name}</p>
                          <p className="text-[12px] text-[#9CA3AF] truncate">
                            {[user.location, user.phone && `+254 ${user.phone.replace(/^0/, "")}`].filter(Boolean).join(" · ")}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Fundi application status */}
                    {user.role === "fundi" && (
                      <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4">
                        <p className="flex items-center gap-2 text-[13px] font-semibold text-amber-900">
                          <Clock size={15} /> Application received
                        </p>
                        <p className="text-[12px] text-amber-900/80 mt-1 leading-relaxed">
                          We'll check your ID and phone, then call you about your trade and the areas you cover.
                          Want to speed it up? Send us photos of your past work.
                        </p>
                        <button
                          onClick={() =>
                            openWhatsApp(
                              `Hi Fundi 👋 I've just applied as a Fundi in the app.\n\nName: ${user.name}\nPhone: +254 ${user.phone.replace(/^0/, "")}\nArea: ${user.location}\nMy trade: `
                            )
                          }
                          className={`mt-3 h-10 px-4 rounded-xl bg-[#25D366] text-black text-[13px] font-bold inline-flex items-center gap-2 ${PRESS} ${FOCUS_RING}`}
                        >
                          <MessageCircle size={15} /> Message us on WhatsApp
                        </button>
                      </div>
                    )}

                    {/* Settings list */}
                    <div>
                      <p className="text-xs tracking-[0.12em] uppercase font-medium text-[#6B7280] mb-2">Help &amp; info</p>
                      <div className={`bg-white rounded-2xl border border-[#E5E7EB] divide-y divide-[#E5E7EB] overflow-hidden ${CARD_SHADOW}`}>
                        <Row Icon={MessageCircle} label="Help & support (WhatsApp)" onClick={() => openWhatsApp("Hi Fundi 👋 I need help with the app.")} />
                        <Row Icon={Lock} label="How payment works" onClick={() => openExternal(`${WEBSITE_URL}/payments-and-safety`)} />
                        {user.role !== "fundi" && (
                          <Row Icon={HardHat} label="Apply as a Fundi" onClick={() => openSignIn("apply-fundi")} />
                        )}
                        <Row Icon={Globe} label="Fundi website" onClick={() => openExternal(WEBSITE_URL)} />
                        <Row Icon={FileText} label="Privacy & terms" onClick={() => openExternal(`${WEBSITE_URL}/privacy`)} />
                      </div>
                    </div>

                    {/* Logout */}
                    <button
                      onClick={() => { onUserChange(null); setTab("home"); }}
                      className={`border border-[#E5E7EB] text-[#4B5563] hover:text-[#0A0A0A] hover:border-[#0A0A0A]/30 rounded-xl py-3.5 text-[13px] font-semibold w-full text-center flex items-center justify-center gap-2 transition-colors ${PRESS} ${FOCUS_RING}`}
                    >
                      <LogOut size={14} strokeWidth={1.75} /> Log out
                    </button>
                  </div>
                )}
              </motion.div>
            )}

          </AnimatePresence>
        </div>

        {/* ── Bottom Tab Bar ── */}
        <nav
          aria-label="Main"
          className="absolute bottom-0 left-0 right-0 z-20 bg-white/95 backdrop-blur-md border-t border-[#E5E7EB] pb-[env(safe-area-inset-bottom)]"
          style={{ boxShadow: "0 -4px 24px rgba(0,0,0,0.05)" }}
        >
          <div className="flex items-stretch">
            {[
              { id: "home"    as AppTab, Icon: Home,      label: "Home" },
              { id: "explore" as AppTab, Icon: Search,    label: "Explore" },
              { id: "jobs"    as AppTab, Icon: Briefcase, label: "Jobs" },
              { id: "profile" as AppTab, Icon: User,      label: "Profile" },
            ].map(({ id, Icon, label }) => {
              const active = tab === id;
              return (
                <button
                  key={id}
                  onClick={() => setTab(id)}
                  aria-label={label}
                  aria-current={active ? "page" : undefined}
                  className={`flex flex-col items-center flex-1 pt-2.5 pb-3 relative min-h-[56px] ${PRESS} ${FOCUS_RING}`}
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
                    className={active ? "text-[#10B981]" : "text-[#6B7280]"}
                    style={active ? GLOW.iconStrong : undefined}
                  />
                  <span
                    className={`text-[10px] tracking-wide uppercase mt-1 font-semibold ${
                      active ? "text-[#0A0A0A]" : "text-[#6B7280]"
                    }`}
                  >
                    {label}
                  </span>
                </button>
              );
            })}
          </div>
        </nav>
      </div>

      {/* Booking sheet */}
      <AnimatePresence>
        {booking && (
          <BookingSheet
            key="booking"
            fundi={booking.fundi}
            urgent={booking.urgent}
            user={user}
            onClose={() => setBooking(null)}
          />
        )}
      </AnimatePresence>

      {/* Sign-in overlay */}
      <Suspense fallback={null}>
        <AnimatePresence>
          {signInVisible && (
            <SignInFlow
              intent={signInIntent}
              onSuccess={handleSignInSuccess}
              onClose={() => setSignInVisible(false)}
            />
          )}
        </AnimatePresence>
      </Suspense>
    </div>
  );
}
