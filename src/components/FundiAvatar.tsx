// Initials avatar, tinted by trade. Used until Fundis upload real profile photos.
const TRADE_TINT: Record<string, string> = {
  Plumber: "bg-sky-100 text-sky-800",
  Electrician: "bg-amber-100 text-amber-800",
  Carpenter: "bg-orange-100 text-orange-800",
  Painter: "bg-pink-100 text-pink-800",
  Mason: "bg-stone-200 text-stone-800",
};

export function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  return (parts[0][0] + (parts.length > 1 ? parts[parts.length - 1][0] : "")).toUpperCase();
}

export default function FundiAvatar({
  name,
  category,
  className = "",
}: {
  name: string;
  category?: string;
  /** Size, rounding and text size, e.g. "w-12 h-12 rounded-xl text-sm". */
  className?: string;
}) {
  return (
    <div
      role="img"
      aria-label={name}
      className={`flex items-center justify-center font-semibold select-none shrink-0 ${
        (category && TRADE_TINT[category]) || "bg-emerald-100 text-emerald-800"
      } ${className}`}
    >
      {initials(name)}
    </div>
  );
}
