import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { X, MessageCircle, MapPin, Lock, ChevronLeft } from "lucide-react";
import type { Fundi } from "../types";
import { isValidWhatsAppNumber, openUrl, openWhatsApp, saveRow, whatsappUrl } from "../lib/contact";
import { WEBSITE_URL, WHATSAPP_NUMBER } from "../config";

// Bottom sheet that turns a booking into a pre-filled WhatsApp message — to the
// chosen Fundi when we have their number, otherwise to the
// Fundi team (and logs it to Supabase). There's no in-app payment yet.

const TRADES = ["Plumber", "Electrician", "Carpenter", "Painter", "Mason"] as const;
const AREAS = [
  "Kilimani", "Westlands", "Lavington", "Kileleshwa", "Ngong", "Langata",
  "Roysambu", "Kasarani", "Karen", "Parklands", "Other",
];
const WHEN = [
  { value: "asap", label: "ASAP", desc: "Within 24 hours" },
  { value: "this-week", label: "This week", desc: "2–5 days" },
  { value: "flexible", label: "Flexible", desc: "No rush" },
] as const;

const isValidKenyanMobile = (p: string) => /^0?[71]\d{8}$/.test(p);
const formatPhone = (p: string) => p.replace(/^0/, "").replace(/(\d{3})(\d{3})(\d{3})/, "$1 $2 $3");

const FIELD =
  "w-full h-12 px-4 bg-white border border-[#E5E7EB] rounded-xl text-[#0A0A0A] placeholder:text-[#9CA3AF] text-base focus:outline-none focus:border-[#10B981] focus:ring-2 focus:ring-[#10B981]/20 transition-all";
const LABEL = "block text-[11px] tracking-[0.12em] uppercase font-semibold text-[#6B7280] mb-2";

interface BookingSheetProps {
  fundi?: Fundi | null;
  /** Pre-select "ASAP" (the home screen's urgent-help button). */
  urgent?: boolean;
  user?: { name: string; phone: string; location: string } | null;
  /** Pre-fill from the job matcher. */
  initialJob?: string;
  initialTrade?: string;
  onClose: () => void;
}

export default function BookingSheet({ fundi, urgent, user, initialJob, initialTrade, onClose }: BookingSheetProps) {
  const [step, setStep] = useState<"form" | "sent">("form");
  const [trade, setTrade] = useState<string>(fundi?.category ?? initialTrade ?? "");
  const [area, setArea] = useState(user?.location && AREAS.includes(user.location) ? user.location : "");
  const [when, setWhen] = useState<string>(urgent ? "asap" : "");
  const [job, setJob] = useState(initialJob ?? "");
  const [name, setName] = useState(user?.name && user.name !== "Guest" ? user.name : "");
  const [phone, setPhone] = useState(user?.phone ?? "");
  const [tried, setTried] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const errors = {
    trade: !trade && "Choose a service.",
    area: !area && "Choose your area.",
    when: !when && "Choose when you need it.",
    job: job.trim().length < 10 && "Describe the job in a few words (10+ characters).",
    name: name.trim().length < 2 && "Enter your name.",
    phone: !isValidKenyanMobile(phone) && "Enter a valid Kenyan mobile number.",
  };
  const valid = Object.values(errors).every((e) => !e);
  const err = (k: keyof typeof errors) =>
    tried && errors[k] ? <p className="text-[12px] text-red-600 mt-1.5">{errors[k]}</p> : null;

  // Bookings for a specific Fundi go straight to that Fundi's WhatsApp. If no
  // Fundi was chosen, or we don't have their number yet, the Fundi team gets it
  // and assigns someone.
  const directToFundi = Boolean(fundi && isValidWhatsAppNumber(fundi.whatsapp));
  const recipient = directToFundi ? fundi!.whatsapp! : WHATSAPP_NUMBER;
  const recipientName = directToFundi ? fundi!.name.split(" ")[0] : "the Fundi team";

  const send = () => {
    setTried(true);
    if (!valid) return;
    const whenLabel = WHEN.find((w) => w.value === when);
    const details = [
      `• Service: ${trade}`,
      `• Area: ${area}`,
      `• When: ${whenLabel ? `${whenLabel.label} (${whenLabel.desc})` : when}`,
      `• Job: ${job.trim()}`,
      "",
      `Name: ${name.trim()}`,
      `Phone: +254 ${formatPhone(phone)}`,
    ];
    const text = directToFundi
      ? [`Hi ${recipientName} 👋 I found you on the Fundi app and would like to book you.`, "", ...details].join("\n")
      : [
          "Hi Fundi 👋 I'd like to book a fundi (sent from the Fundi app).",
          "",
          `• Fundi: ${fundi ? fundi.name : "Any available — please recommend one"}`,
          ...details,
        ].join("\n");
    // Open WhatsApp inside the tap so pop-up blockers allow it; log the request
    // too, so the Fundi team sees every booking even when it goes to a Fundi.
    openWhatsApp(text, recipient);
    void saveRow("requests", {
      kind: "booking",
      name: name.trim(),
      phone,
      location: area,
      details: {
        category: trade,
        fundi: fundi?.name ?? null,
        sent_to: directToFundi ? "fundi" : "company",
        urgency: when,
        description: job.trim(),
        source: "app",
      },
    });
    setMessage(text);
    setStep("sent");
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center" role="dialog" aria-modal="true" aria-labelledby="booking-title">
      <motion.div
        className="absolute inset-0 bg-black/50"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
      />
      <motion.div
        initial={{ y: "100%" }}
        animate={{ y: 0 }}
        exit={{ y: "100%" }}
        transition={{ type: "spring", stiffness: 380, damping: 36 }}
        className="relative w-full sm:max-w-md max-h-[92dvh] bg-[#F9FAFB] rounded-t-[28px] sm:rounded-[28px] flex flex-col overflow-hidden pb-[env(safe-area-inset-bottom)]"
      >
        <div className="flex items-center justify-between px-5 pt-3 pb-3 bg-white border-b border-[#E5E7EB]">
          <div className="absolute left-1/2 -translate-x-1/2 top-2 w-10 h-1 rounded-full bg-[#E5E7EB]" aria-hidden />
          <h2 id="booking-title" className="text-[17px] font-semibold text-[#0A0A0A] pt-2">
            {step === "sent" ? "Almost done" : fundi ? `Book ${fundi.name.split(" ")[0]}` : "Book a Fundi"}
          </h2>
          <button onClick={onClose} aria-label="Close" className="w-9 h-9 mt-2 rounded-full bg-[#F4F4F5] flex items-center justify-center text-[#4B5563]">
            <X size={16} />
          </button>
        </div>

        {step === "form" ? (
          <div className="overflow-y-auto px-5 py-5 space-y-5">
            <div>
              <span className={LABEL}>Service</span>
              <div className="flex flex-wrap gap-2">
                {TRADES.map((t) => (
                  <button
                    key={t}
                    onClick={() => setTrade(t)}
                    aria-pressed={trade === t}
                    className={`h-9 px-4 rounded-full text-[13px] font-semibold border transition-colors ${
                      trade === t ? "bg-[#0A0A0A] text-white border-[#0A0A0A]" : "bg-white text-[#4B5563] border-[#E5E7EB]"
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
              {err("trade")}
            </div>

            <div>
              <label htmlFor="bk-area" className={LABEL}>Area</label>
              <div className="relative">
                <MapPin size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#9CA3AF] pointer-events-none" />
                <select id="bk-area" value={area} onChange={(e) => setArea(e.target.value)} className={`${FIELD} pl-10 appearance-none`}>
                  <option value="">Choose your area…</option>
                  {AREAS.map((a) => <option key={a} value={a}>{a}</option>)}
                </select>
              </div>
              {err("area")}
            </div>

            <div>
              <span className={LABEL}>When</span>
              <div className="grid grid-cols-3 gap-2">
                {WHEN.map((w) => (
                  <button
                    key={w.value}
                    onClick={() => setWhen(w.value)}
                    aria-pressed={when === w.value}
                    className={`rounded-xl border p-2.5 text-center transition-colors ${
                      when === w.value ? "bg-[#ECFDF5] border-[#10B981] text-[#047857]" : "bg-white border-[#E5E7EB] text-[#4B5563]"
                    }`}
                  >
                    <span className="block text-[13px] font-semibold">{w.label}</span>
                    <span className="block text-[11px] opacity-80">{w.desc}</span>
                  </button>
                ))}
              </div>
              {err("when")}
            </div>

            <div>
              <label htmlFor="bk-job" className={LABEL}>What needs doing?</label>
              <textarea
                id="bk-job"
                rows={3}
                value={job}
                onChange={(e) => setJob(e.target.value)}
                placeholder="e.g. Kitchen sink leaking under the cabinet"
                className={`${FIELD} h-auto py-3 resize-none`}
              />
              {err("job")}
            </div>

            <div className="grid grid-cols-1 gap-3">
              <div>
                <label htmlFor="bk-name" className={LABEL}>Your name</label>
                <input id="bk-name" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Wanjiru Mwangi" className={FIELD} />
                {err("name")}
              </div>
              <div>
                <label htmlFor="bk-phone" className={LABEL}>Phone</label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[#6B7280] text-base pointer-events-none" aria-hidden>+254</span>
                  <input
                    id="bk-phone"
                    type="tel"
                    inputMode="numeric"
                    autoComplete="tel-national"
                    maxLength={10}
                    value={phone}
                    onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))}
                    placeholder="712 345 678"
                    className={`${FIELD} pl-[60px]`}
                  />
                </div>
                {err("phone")}
              </div>
            </div>

            <div className="rounded-2xl bg-white border border-[#E5E7EB] p-4">
              <p className="flex items-center gap-2 text-[13px] font-semibold text-[#0A0A0A] mb-1.5">
                <Lock size={14} className="text-[#10B981]" /> How payment works
              </p>
              <p className="text-[12px] text-[#4B5563] leading-relaxed">
                {directToFundi
                  ? `Your request goes straight to ${recipientName} on WhatsApp to agree the price and time. Pay through Fundi's M-Pesa, not in cash, so your money is held until you confirm the job is done.`
                  : "We confirm your Fundi and the price on WhatsApp first. You pay Fundi via M-Pesa, we hold it, and the Fundi is paid only after you confirm the job is done."}{" "}
                Nothing is charged by sending this request.{" "}
                <a href={`${WEBSITE_URL}/payments-and-safety`} onClick={(e) => { e.preventDefault(); openUrl(`${WEBSITE_URL}/payments-and-safety`); }} className="text-[#047857] font-semibold underline">
                  Learn more
                </a>
              </p>
            </div>

            <button
              onClick={send}
              className="w-full h-12 rounded-xl bg-[#25D366] text-black font-bold text-[14px] flex items-center justify-center gap-2 active:scale-[0.98] transition-transform"
            >
              <MessageCircle size={18} /> {directToFundi ? `Message ${recipientName} on WhatsApp` : "Send request on WhatsApp"}
            </button>
          </div>
        ) : (
          <div className="px-5 py-8 text-center space-y-4">
            <div className="w-16 h-16 rounded-full bg-[#25D366]/15 flex items-center justify-center mx-auto">
              <MessageCircle size={30} className="text-[#25D366]" />
            </div>
            <h3 className="text-[18px] font-semibold text-[#0A0A0A]">Tap send in WhatsApp</h3>
            <p className="text-[14px] text-[#4B5563] leading-relaxed max-w-xs mx-auto">
              {directToFundi
                ? `Your request is written out in a chat with ${recipientName}. Send it and they'll reply to agree the price and time.`
                : "Your request is written out in WhatsApp. Send it and we'll reply there to confirm your Fundi and the price."}
            </p>
            <a
              href={whatsappUrl(message, recipient)}
              onClick={(e) => { e.preventDefault(); openUrl(whatsappUrl(message, recipient)); }}
              className="inline-flex items-center justify-center h-11 px-5 rounded-full border border-[#25D366] text-[#128C4A] text-[13px] font-semibold"
            >
              WhatsApp didn't open? Tap here
            </a>
            <div className="flex gap-2 pt-2">
              <button onClick={() => setStep("form")} className="h-11 px-4 rounded-xl border border-[#E5E7EB] bg-white text-[#4B5563] text-[13px] font-semibold flex items-center gap-1">
                <ChevronLeft size={14} /> Edit
              </button>
              <button onClick={onClose} className="flex-1 h-11 rounded-xl bg-[#0A0A0A] text-white text-[13px] font-semibold">
                Done
              </button>
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
}
