export type Shortcut = {
  id: string;
  name: string;
  href: string;
};

export type DeckPrefs = {
  icao: string;
  fuel: number;
  customs: Shortcut[];
  recents: string[];
};

export const PRESETS = ["EGLL", "OMDB", "OEJN", "OERK", "HECA", "OTHH", "KJFK", "LFPG"] as const;

export const BUILTINS: Shortcut[] = [
  { id: "windy", name: "Windy", href: "https://www.windy.com" },
  { id: "fr24", name: "Radar", href: "https://www.flightradar24.com" },
  { id: "sky", name: "Charts", href: "https://skyvector.com" },
  { id: "maps", name: "Maps", href: "https://maps.google.com" },
  { id: "yt", name: "Video", href: "https://www.youtube.com" },
  { id: "wa", name: "Chat", href: "https://web.whatsapp.com" },
  { id: "mail", name: "Mail", href: "https://mail.google.com" },
  { id: "wiki", name: "Wiki", href: "https://www.wikipedia.org" },
];

const KEY = "flightdeck-v1";

export const DEFAULT_PREFS: DeckPrefs = {
  icao: "EGLL",
  fuel: 72,
  customs: [],
  recents: ["EGLL"],
};

export function loadPrefs(): DeckPrefs {
  if (typeof window === "undefined") return DEFAULT_PREFS;
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return DEFAULT_PREFS;
    const parsed = JSON.parse(raw) as Partial<DeckPrefs>;
    const icao = typeof parsed.icao === "string" ? parsed.icao.toUpperCase() : DEFAULT_PREFS.icao;
    const fuel = typeof parsed.fuel === "number" ? Math.min(100, Math.max(0, Math.round(parsed.fuel))) : DEFAULT_PREFS.fuel;
    const customs = Array.isArray(parsed.customs)
      ? parsed.customs.filter((s): s is Shortcut => !!s && typeof s.id === "string" && typeof s.href === "string" && typeof s.name === "string").slice(0, 24)
      : [];
    const recents = Array.isArray(parsed.recents) ? parsed.recents.filter((s) => typeof s === "string").slice(0, 8) : [icao];
    return { icao, fuel, customs, recents };
  } catch {
    return DEFAULT_PREFS;
  }
}

export function savePrefs(prefs: DeckPrefs) {
  localStorage.setItem(KEY, JSON.stringify(prefs));
}

export function safeHttpUrl(raw: string): string | null {
  try {
    const url = new URL(raw.trim());
    if (url.protocol !== "https:" && url.protocol !== "http:") return null;
    return url.toString();
  } catch {
    return null;
  }
}

export function codeOf(name: string) {
  const letters = name.replace(/[^A-Za-z0-9]/g, "").toUpperCase();
  return (letters.slice(0, 2) || "AP").padEnd(2, "X");
}
