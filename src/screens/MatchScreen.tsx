import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Sparkles, Star, MapPin, Clock, ChevronRight, HelpCircle } from "lucide-react";
import type { Fundi } from "../types";
import FundiAvatar from "../components/FundiAvatar";
import { PERFORMANCE, PRICE_RANGE } from "../data/fundis";
import { confidence, matchTrades, rankFundis } from "../lib/match";

// "Find the right Fundi": describe the job in your own words, we work out the
// trade and suggest the best Fundis for it.

const AREAS = [
  "Kilimani", "Westlands", "Lavington", "Kileleshwa", "Ngong", "Langata",
  "Roysambu", "Kasarani", "Karen", "Parklands",
];

const EXAMPLES = [
  "Kitchen sink is leaking",
  "Socket sparks when I plug in",
  "Paint my bedroom",
  "Fix a broken cupboard door",
  "Crack in the boundary wall",
  "Bomba inavuja",
];

const FIELD =
  "w-full bg-white border border-[#E5E7EB] rounded-xl text-[#0A0A0A] placeholder:text-[#9CA3AF] text-base focus:outline-none focus:border-[#10B981] focus:ring-2 focus:ring-[#10B981]/20 transition-all";

interface Props {
  defaultArea?: string;
  /** Open a Fundi's profile; the job is passed along so booking from there keeps it. */
  onOpenFundi: (fundi: Fundi, job: string) => void;
  /** Book a Fundi (or let the team choose when null) with the job pre-filled. */
  onBook: (fundi: Fundi | null, job: string, trade?: Fundi["category"]) => void;
}

export default function MatchScreen({ defaultArea, onOpenFundi, onBook }: Props) {
  const [job, setJob] = useState("");
  const [area, setArea] = useState(defaultArea && AREAS.includes(defaultArea) ? defaultArea : "");

  const matches = useMemo(() => matchTrades(job), [job]);
  const top = matches[0];
  const sure = confidence(matches);
  const alternative = sure === "medium" ? matches[1] : undefined;
  const fundis = top ? rankFundis(top.trade, area || undefined).slice(0, 3) : [];
  const described = job.trim().length >= 3;

  return (
    <motion.div
      key="match"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 10 }}
      transition={{ duration: 0.28, ease: "easeOut" }}
      className="px-4 pb-28"
    >
      <div className="pt-3 pb-4">
        <p className="text-xs tracking-[0.12em] uppercase font-medium text-[#6B7280] mb-1">Find the right Fundi</p>
        <h1 className="text-[20px] font-semibold text-[#0A0A0A] leading-tight">What needs fixing?</h1>
        <p className="text-[13px] text-[#4B5563] mt-1">Describe the job in your own words, in English or Kiswahili.</p>
      </div>

      <label htmlFor="match-job" className="sr-only">Describe the job</label>
      <textarea
        id="match-job"
        rows={3}
        value={job}
        onChange={(e) => setJob(e.target.value)}
        placeholder="e.g. Water is leaking under the kitchen sink"
        className={`${FIELD} px-4 py-3 resize-none`}
      />

      <div className="flex gap-2 overflow-x-auto pb-1 mt-3 -mx-4 px-4 scrollbar-none">
        {EXAMPLES.map((ex) => (
          <button
            key={ex}
            onClick={() => setJob(ex)}
            className="h-8 px-3 rounded-full text-[12px] font-medium shrink-0 border bg-white text-[#4B5563] border-[#E5E7EB] active:scale-[0.97] transition-transform"
          >
            {ex}
          </button>
        ))}
      </div>

      <div className="relative mt-3">
        <MapPin size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#9CA3AF] pointer-events-none" />
        <label htmlFor="match-area" className="sr-only">Your area</label>
        <select id="match-area" value={area} onChange={(e) => setArea(e.target.value)} className={`${FIELD} h-11 pl-10 pr-4 appearance-none`}>
          <option value="">Any area</option>
          {AREAS.map((a) => <option key={a} value={a}>{a}</option>)}
        </select>
      </div>

      {/* Result */}
      {described && top && (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mt-5 space-y-4">
          <div className="bg-[#0A0A0A] rounded-2xl p-4 border border-[#10B981]/25" style={{ boxShadow: "0 0 24px rgba(16,185,129,0.18)" }}>
            <p className="flex items-center gap-1.5 text-[11px] tracking-[0.12em] uppercase font-semibold text-[#34D399]">
              <Sparkles size={13} /> {sure === "high" ? "Best match" : "Likely match"}
            </p>
            <p className="text-white text-[18px] font-semibold mt-1">You need a {top.trade.toLowerCase()}</p>
            <p className="text-[#9CA3AF] text-[12px] mt-0.5">Typical price {PRICE_RANGE[top.trade]}</p>
            {top.matched.length > 0 && (
              <p className="text-[#9CA3AF] text-[11px] mt-2">
                Because you mentioned: {top.matched.slice(0, 4).map((m) => `“${m}”`).join(", ")}
              </p>
            )}
            {alternative && (
              <p className="text-[#D1D5DB] text-[12px] mt-2">
                Could also be a {alternative.trade.toLowerCase()} job. Add a bit more detail if you're not sure.
              </p>
            )}
          </div>

          <div>
            <p className="text-xs tracking-[0.12em] uppercase font-medium text-[#6B7280] mb-2">
              Top {top.trade.toLowerCase()}s {area ? `near ${area}` : "for this job"}
            </p>
            <div className="bg-white rounded-2xl border border-[#E5E7EB] divide-y divide-[#E5E7EB]">
              {fundis.map((f, i) => {
                const p = PERFORMANCE[f.id];
                return (
                  <div key={f.id} className="p-3.5 flex items-center gap-3">
                    <button onClick={() => onOpenFundi(f, job.trim())}className="flex items-center gap-3 flex-1 min-w-0 text-left" aria-label={`View ${f.name}'s profile`}>
                      <div className="relative">
                        <FundiAvatar name={f.name} category={f.category} className="w-12 h-12 rounded-xl text-sm" />
                        {i === 0 && (
                          <span className="absolute -top-1.5 -left-1.5 text-[9px] font-bold bg-[#10B981] text-white rounded-full px-1.5 py-0.5">#1</span>
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="text-[14px] font-semibold text-[#0A0A0A] truncate">{f.name}</p>
                        <p className="text-[12px] text-[#6B7280] flex items-center gap-1 flex-wrap">
                          <Star size={11} className="fill-[#10B981] text-[#10B981]" /> {f.rating}
                          <span>· {f.neighborhood}</span>
                          {area && f.neighborhood === area && (
                            <span className="text-[10px] font-semibold text-[#047857] bg-[#D1FAE5] rounded px-1">Near you</span>
                          )}
                        </p>
                        {p && (
                          <p className="text-[11px] text-[#6B7280] flex items-center gap-1">
                            <Clock size={11} /> {p.onTimeRate}% on time · replies in ~{p.responseMins} min
                          </p>
                        )}
                      </div>
                      <ChevronRight size={16} className="text-[#9CA3AF] shrink-0" />
                    </button>
                    <button
                      onClick={() => onBook(f, job.trim(), top.trade)}
                      className="bg-[#0A0A0A] text-white text-[12px] px-3.5 h-9 rounded-lg font-semibold shrink-0 active:scale-[0.97] transition-transform"
                    >
                      Book
                    </button>
                  </div>
                );
              })}
            </div>
            <button
              onClick={() => onBook(null, job.trim(), top.trade)}
              className="w-full mt-3 h-11 rounded-xl border border-[#E5E7EB] bg-white text-[#0A0A0A] text-[13px] font-semibold"
            >
              Let Fundi choose the best available
            </button>
          </div>
        </motion.div>
      )}

      {/* No clear trade */}
      {described && !top && job.trim().length >= 8 && (
        <div className="mt-5 bg-white rounded-2xl border border-[#E5E7EB] p-5 text-center">
          <HelpCircle size={28} strokeWidth={1.5} className="mx-auto text-[#9CA3AF]" />
          <p className="text-[15px] font-semibold text-[#0A0A0A] mt-2">Not sure which Fundi you need?</p>
          <p className="text-[13px] text-[#4B5563] mt-1">Send us the job and we'll pick the right person for it.</p>
          <button
            onClick={() => onBook(null, job.trim())}
            className="mt-4 w-full h-11 rounded-xl bg-[#0A0A0A] text-white text-[13px] font-semibold"
          >
            Send to the Fundi team
          </button>
        </div>
      )}
    </motion.div>
  );
}
