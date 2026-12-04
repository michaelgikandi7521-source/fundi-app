import { motion } from "framer-motion";
import { ArrowLeft, ShieldCheck, Star, Briefcase, Repeat2, Clock, Zap, Award, MapPin, Quote } from "lucide-react";
import type { Fundi } from "../types";
import FundiAvatar from "../components/FundiAvatar";
import { PERFORMANCE, PRICE_RANGE, REVIEWS } from "../data/fundis";

// Full-screen Fundi profile: performance, rating breakdown and client reviews.

const CARD = "bg-white rounded-2xl border border-[#E5E7EB] shadow-[0_1px_2px_rgba(0,0,0,0.04),0_4px_14px_rgba(0,0,0,0.04)]";
const SECTION = "text-xs tracking-[0.12em] uppercase font-medium text-[#6B7280] mb-3";

function Stat({ Icon, value, label }: { Icon: typeof Star; value: string; label: string }) {
  return (
    <div className={`${CARD} p-3.5`}>
      <Icon size={16} strokeWidth={1.75} className="text-[#10B981]" />
      <p className="text-[18px] font-semibold text-[#0A0A0A] mt-1.5 tabular-nums">{value}</p>
      <p className="text-[11px] text-[#6B7280] leading-tight">{label}</p>
    </div>
  );
}

function Stars({ rating, size = 12 }: { rating: number; size?: number }) {
  return (
    <span className="inline-flex items-center gap-0.5" aria-label={`${rating} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Star
          key={i}
          size={size}
          strokeWidth={1.5}
          className={i <= Math.round(rating) ? "fill-[#F59E0B] text-[#F59E0B]" : "text-[#D1D5DB]"}
        />
      ))}
    </span>
  );
}

interface Props {
  fundi: Fundi;
  onBack: () => void;
  onBook: (fundi: Fundi) => void;
}

export default function FundiProfileScreen({ fundi, onBack, onBook }: Props) {
  const perf = PERFORMANCE[fundi.id];
  const reviews = REVIEWS[fundi.id] ?? [];
  const totalRatings = perf ? perf.ratingCounts.reduce((a, b) => a + b, 0) : 0;
  const first = fundi.name.split(" ")[0];

  return (
    <motion.div
      initial={{ x: "100%" }}
      animate={{ x: 0 }}
      exit={{ x: "100%" }}
      transition={{ type: "spring", stiffness: 380, damping: 38 }}
      className="absolute inset-0 z-30 bg-[#F9FAFB] flex flex-col"
      role="dialog"
      aria-modal="true"
      aria-label={`${fundi.name}'s profile`}
    >
      {/* Top bar */}
      <div className="flex items-center gap-2 px-2 pt-[calc(env(safe-area-inset-top)+0.5rem)] lg:pt-6 pb-2 bg-white border-b border-[#E5E7EB]">
        <button onClick={onBack} aria-label="Back" className="w-10 h-10 rounded-full flex items-center justify-center text-[#0A0A0A] hover:bg-[#F4F4F5]">
          <ArrowLeft size={20} />
        </button>
        <p className="text-[15px] font-semibold text-[#0A0A0A]">Fundi profile</p>
      </div>

      <div className="flex-1 overflow-y-auto px-4 pb-28 pt-4 space-y-5">
        {/* Header */}
        <div className={`${CARD} p-5`}>
          <div className="flex items-center gap-4">
            <FundiAvatar name={fundi.name} category={fundi.category} className="w-16 h-16 rounded-2xl text-xl" />
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <h1 className="text-[19px] font-semibold text-[#0A0A0A] truncate">{fundi.name}</h1>
                {fundi.verified && <ShieldCheck size={16} className="text-[#10B981] shrink-0" aria-label="Verified" />}
              </div>
              <p className="text-[13px] text-[#4B5563]">{fundi.category} · {fundi.experienceYears} years</p>
              <p className="text-[12px] text-[#6B7280] flex items-center gap-1 mt-0.5">
                <MapPin size={12} /> {fundi.neighborhood}
              </p>
            </div>
          </div>
          <div className="flex items-center justify-between mt-4 pt-4 border-t border-[#F3F4F6]">
            <div className="flex items-center gap-2">
              <span className="text-[22px] font-semibold text-[#0A0A0A] tabular-nums">{fundi.rating.toFixed(1)}</span>
              <div>
                <Stars rating={fundi.rating} />
                <p className="text-[11px] text-[#6B7280]">{totalRatings} ratings</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-[11px] text-[#6B7280]">Typical price</p>
              <p className="text-[13px] font-semibold text-[#047857]">{PRICE_RANGE[fundi.category]}</p>
            </div>
          </div>
        </div>

        {/* Performance */}
        <div>
          <p className={SECTION}>Performance</p>
          <div className="grid grid-cols-2 min-[400px]:grid-cols-3 gap-2">
            <Stat Icon={Briefcase} value={String(fundi.totalJobs)} label="Jobs completed" />
            <Stat Icon={Repeat2} value={String(fundi.repeatHires)} label="Repeat clients" />
            {perf && <Stat Icon={Clock} value={`${perf.onTimeRate}%`} label="On time" />}
            {perf && <Stat Icon={Zap} value={`~${perf.responseMins} min`} label="Replies in" />}
            <Stat Icon={Award} value={`${fundi.experienceYears} yrs`} label="Experience" />
            <Stat Icon={Star} value={fundi.rating.toFixed(1)} label="Average rating" />
          </div>
        </div>

        {/* Rating breakdown */}
        {perf && (
          <div className={`${CARD} p-4`}>
            <p className={SECTION}>Rating breakdown</p>
            <div className="space-y-1.5">
              {perf.ratingCounts.map((count, i) => {
                const stars = 5 - i;
                const pct = totalRatings ? (count / totalRatings) * 100 : 0;
                return (
                  <div key={stars} className="flex items-center gap-2 text-[12px]">
                    <span className="w-6 text-[#4B5563] tabular-nums">{stars}★</span>
                    <div className="flex-1 h-2 rounded-full bg-[#F3F4F6] overflow-hidden">
                      <div className="h-full rounded-full bg-[#10B981]" style={{ width: `${pct}%` }} />
                    </div>
                    <span className="w-8 text-right text-[#6B7280] tabular-nums">{count}</span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* About */}
        <div className={`${CARD} p-4 space-y-2`}>
          <p className={SECTION}>About {first}</p>
          <p className="text-[14px] text-[#0A0A0A] leading-relaxed">{fundi.bio}</p>
          <p className="text-[13px] text-[#4B5563] leading-relaxed">
            <span className="font-semibold text-[#0A0A0A]">Work ethic: </span>
            {fundi.workEthic}
          </p>
        </div>

        {/* Reviews */}
        <div>
          <p className={SECTION}>Client reviews</p>
          {reviews.length === 0 ? (
            <p className="text-[13px] text-[#6B7280]">No written reviews yet.</p>
          ) : (
            <div className="space-y-2.5">
              {reviews.map((r) => (
                <div key={`${r.author}-${r.job}`} className={`${CARD} p-4`}>
                  <div className="flex items-center justify-between gap-2">
                    <Stars rating={r.rating} />
                    <span className="text-[11px] text-[#6B7280]">{r.date}</span>
                  </div>
                  <p className="text-[12px] font-semibold text-[#047857] mt-2">{r.job}</p>
                  <p className="text-[13px] text-[#0A0A0A] leading-relaxed mt-1 flex gap-1.5">
                    <Quote size={12} className="text-[#D1D5DB] shrink-0 mt-1" aria-hidden />
                    {r.text}
                  </p>
                  <p className="text-[11px] text-[#6B7280] mt-2">{r.author} · {r.area}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Book bar */}
      <div className="absolute bottom-0 inset-x-0 bg-white/95 backdrop-blur-md border-t border-[#E5E7EB] px-4 pt-3 pb-[calc(env(safe-area-inset-bottom)+0.75rem)]">
        <button
          onClick={() => onBook(fundi)}
          className="w-full h-12 rounded-xl bg-[#0A0A0A] text-white text-[14px] font-semibold border border-[#10B981]/40 active:scale-[0.98] transition-transform"
          style={{ boxShadow: "0 0 14px rgba(16,185,129,0.35)" }}
        >
          Book {first}
        </button>
      </div>
    </motion.div>
  );
}
