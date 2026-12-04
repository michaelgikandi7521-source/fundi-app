import type { Fundi } from "../types";
import { FUNDIS, PERFORMANCE } from "../data/fundis";

// Works out which trade a job needs from a plain-language description
// (English, Swahili and Sheng), then ranks Fundis for it. Simple keyword
// scoring — no network calls, so it works offline and instantly.

type Trade = Fundi["category"];

// Weighted keywords per trade. Longer, more specific phrases score higher.
const KEYWORDS: Record<Trade, string[]> = {
  Plumber: [
    "leak", "leaking", "pipe", "plumb", "tap", "faucet", "sink", "toilet", "flush", "drain", "blocked",
    "shower", "geyser", "water heater", "solar heater", "tank", "water pressure", "sewer", "septic",
    "bathroom", "basin", "valve", "borehole", "meter",
    "bomba", "maji", "choo", "inavuja", "kuvuja", "mfereji", "tangi", "mabomba",
  ],
  Electrician: [
    "electric", "electrical", "wiring", "wire", "socket", "plug", "switch", "light", "bulb", "power",
    "fuse", "breaker", "tripping", "short", "circuit", "board", "meter box", "cooker", "fan",
    "security light", "cctv", "inverter", "solar panel", "kplc", "token",
    "stima", "umeme", "taa", "nyaya", "imeungua",
  ],
  Carpenter: [
    "wood", "door", "cabinet", "cupboard", "wardrobe", "shelf", "shelves", "furniture", "table", "chair",
    "bed", "drawer", "hinge", "lock", "window frame", "kitchen fitting", "assemble", "assembly", "roof truss",
    "ceiling", "skirting", "floor board",
    "mbao", "mlango", "kabati", "kitanda", "meza", "kiti", "fundi wa mbao",
  ],
  Painter: [
    "paint", "painting", "repaint", "colour", "color", "wallpaper", "emulsion", "gloss", "varnish",
    "finish", "coat", "stain", "mould", "mold", "peeling", "exterior wall", "interior wall",
    "rangi", "kupaka",
  ],
  Mason: [
    "brick", "block", "wall", "cement", "concrete", "plaster", "tile", "tiles", "tiling", "floor",
    "crack", "foundation", "driveway", "paving", "pavement", "slab", "stone", "gate pillar", "fence wall",
    "ukuta", "saruji", "mawe", "sakafu", "matofali",
  ],
};

// Words that point at a trade even though another trade's keyword is present,
// e.g. "paint the wall" is a painting job, not masonry.
const OVERRIDES: { when: RegExp; trade: Trade }[] = [
  { when: /\b(paint|repaint|rangi|kupaka)\b/i, trade: "Painter" },
  { when: /\b(socket|wiring|stima|umeme|breaker|tripping)\b/i, trade: "Electrician" },
];

export interface TradeMatch {
  trade: Trade;
  score: number;
  /** Words from the description that pointed at this trade. */
  matched: string[];
}

export function matchTrades(description: string): TradeMatch[] {
  const text = ` ${description.toLowerCase().replace(/[^a-z0-9\s]/g, " ").replace(/\s+/g, " ")} `;
  if (text.trim().length < 3) return [];

  // Whole words, allowing short endings ("leaking", "tiles", "electrical") but
  // not longer compounds ("bed" must not match "bedroom").
  const hits = (k: string) => new RegExp(` ${k.replace(/ /g, " ")}[a-z]{0,3} `).test(text);
  const results = (Object.keys(KEYWORDS) as Trade[]).map((trade) => {
    const all = KEYWORDS[trade].filter(hits);
    // "leak" and "leaking" are the same clue — keep the longer one.
    const matched = all.filter((k) => !all.some((o) => o !== k && o.startsWith(k)));
    // Multi-word phrases are more specific, so they count double.
    const score = matched.reduce((s, k) => s + (k.includes(" ") ? 2 : 1), 0);
    return { trade, score, matched };
  });

  for (const { when, trade } of OVERRIDES) {
    if (when.test(description)) {
      const r = results.find((x) => x.trade === trade)!;
      r.score += 2;
    }
  }

  return results.filter((r) => r.score > 0).sort((a, b) => b.score - a.score);
}

/** How sure we are about the top trade: clear winner vs. close call. */
export function confidence(matches: TradeMatch[]): "high" | "medium" | "low" {
  if (matches.length === 0) return "low";
  const [first, second] = matches;
  if (!second || first.score >= second.score * 2) return first.score >= 2 ? "high" : "medium";
  return "medium";
}

/**
 * Rank Fundis for a trade: same-area Fundis first, then by a blend of rating,
 * on-time rate and experience.
 */
export function rankFundis(trade: Trade, area?: string): Fundi[] {
  const score = (f: Fundi) => {
    const p = PERFORMANCE[f.id];
    return f.rating * 20 + (p?.onTimeRate ?? 85) * 0.3 + Math.min(f.experienceYears, 15);
  };
  return FUNDIS.filter((f) => f.category === trade).sort((a, b) => {
    const areaA = area && a.neighborhood === area ? 1 : 0;
    const areaB = area && b.neighborhood === area ? 1 : 0;
    return areaB - areaA || score(b) - score(a);
  });
}
