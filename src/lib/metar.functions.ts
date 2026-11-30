import { createServerFn } from "@tanstack/react-start";

export type FltCat = "VFR" | "MVFR" | "IFR" | "LIFR" | "UNK";

export type MetarReport = {
  ok: true;
  icao: string;
  name: string;
  raw: string;
  fltCat: FltCat;
  wind: string;
  vis: string;
  temp: string;
  altim: string;
  clouds: string;
  wx: string;
  time: string;
  ageMin: number;
  lat: number | null;
  lon: number | null;
};

export type MetarResult = MetarReport | { ok: false; icao: string; error: string };

type RawCloud = { cover?: string; base?: number | null };
type RawMetar = {
  icaoId?: string;
  name?: string;
  rawOb?: string;
  fltCat?: string;
  wdir?: number | string | null;
  wspd?: number | null;
  wgst?: number | null;
  visib?: string | number | null;
  temp?: number | null;
  dewp?: number | null;
  altim?: number | null;
  cover?: string | null;
  clouds?: RawCloud[] | null;
  wxString?: string | null;
  obsTime?: number | null;
  lat?: number | null;
  lon?: number | null;
};

const WX: Record<string, string> = {
  RA: "rain",
  SN: "snow",
  DZ: "drizzle",
  FG: "fog",
  BR: "mist",
  HZ: "haze",
  TS: "t-storm",
  SH: "showers",
  GR: "hail",
  GS: "small hail",
  FU: "smoke",
  DU: "dust",
  SA: "sand",
  SQ: "squall",
  FC: "funnel",
  VA: "ash",
  UP: "precip",
  PL: "ice pellets",
  SG: "snow grains",
  IC: "ice crystals",
  FZ: "freezing",
  BL: "blowing",
  DR: "drifting",
  MI: "shallow",
  BC: "patches",
  PR: "partial",
  VC: "vicinity",
};

const cache = new Map<string, { exp: number; value: MetarResult }>();

function pad(n: number, w = 2) {
  return String(Math.trunc(Math.abs(n))).padStart(w, "0");
}

function signed(n: number) {
  return `${n < 0 ? "M" : ""}${Math.abs(Math.round(n))}`;
}

function decodeWx(raw: string | null | undefined) {
  if (!raw) return "—";
  const parts = raw.trim().split(/\s+/).map((tok) => {
    let t = tok;
    let inten = "";
    if (t.startsWith("+")) {
      inten = "heavy ";
      t = t.slice(1);
    } else if (t.startsWith("-")) {
      inten = "light ";
      t = t.slice(1);
    }
    const words: string[] = [];
    for (let i = 0; i < t.length; i += 2) {
      const code = t.slice(i, i + 2);
      words.push(WX[code] ?? code);
    }
    return `${inten}${words.join(" ")}`.trim();
  });
  const text = parts.join(", ");
  return text ? text.charAt(0).toUpperCase() + text.slice(1) : "—";
}

function decodeClouds(m: RawMetar) {
  if (Array.isArray(m.clouds) && m.clouds.length > 0) {
    return m.clouds
      .map((c) => {
        const cover = c.cover ?? "";
        if (c.base == null) return cover;
        return `${cover}${String(Math.round(c.base / 100)).padStart(3, "0")}`;
      })
      .join(" ");
  }
  return m.cover || "—";
}

function decodeWind(m: RawMetar) {
  const spd = m.wspd;
  if (spd == null || (spd === 0 && (m.wdir == null || m.wdir === 0))) return "CALM";
  const dir = m.wdir === "VRB" || typeof m.wdir === "string" ? "VRB" : pad(Number(m.wdir), 3);
  const gust = m.wgst != null && m.wgst > 0 ? `G${Math.round(m.wgst)}` : "";
  return `${dir}/${Math.round(spd)}${gust}`;
}

function asCat(value: string | undefined): FltCat {
  if (value === "VFR" || value === "MVFR" || value === "IFR" || value === "LIFR") return value;
  return "UNK";
}

function decode(m: RawMetar, fallback: string): MetarResult {
  const icao = (m.icaoId || fallback).toUpperCase();
  const obs = m.obsTime ?? 0;
  const when = obs ? new Date(obs * 1000) : null;
  const time = when ? `${pad(when.getUTCHours())}:${pad(when.getUTCMinutes())}Z` : "—";
  const ageMin = obs ? Math.max(0, Math.round((Date.now() / 1000 - obs) / 60)) : 0;
  return {
    ok: true,
    icao,
    name: (m.name || icao).split(",")[0] ?? icao,
    raw: m.rawOb || "—",
    fltCat: asCat(m.fltCat),
    wind: decodeWind(m),
    vis: m.visib == null || m.visib === "" ? "—" : `${m.visib} SM`,
    temp: m.temp == null || m.dewp == null ? "—" : `${signed(m.temp)}/${signed(m.dewp)}`,
    altim: m.altim == null ? "—" : `Q${Math.round(m.altim)}`,
    clouds: decodeClouds(m),
    wx: decodeWx(m.wxString),
    time,
    ageMin,
    lat: typeof m.lat === "number" ? m.lat : null,
    lon: typeof m.lon === "number" ? m.lon : null,
  };
}

function fail(icao: string, error: string): MetarResult {
  return { ok: false, icao, error };
}

export const fetchMetar = createServerFn({ method: "GET" })
  .validator((input: unknown) => {
    const raw = input && typeof input === "object" && "icao" in input ? String((input as { icao: unknown }).icao) : "";
    const icao = raw.trim().toUpperCase();
    if (!/^[A-Z0-9]{3,4}$/.test(icao)) {
      throw new Error("Use a 3–4 character ICAO code");
    }
    return { icao };
  })
  .handler(async ({ data }): Promise<MetarResult> => {
    const hit = cache.get(data.icao);
    if (hit && hit.exp > Date.now()) return hit.value;

    try {
      const url = `https://aviationweather.gov/api/data/metar?ids=${encodeURIComponent(data.icao)}&format=json`;
      const res = await fetch(url, {
        headers: {
          Accept: "application/json",
          "User-Agent": "FlightDeckLauncher/1.0",
        },
        signal: AbortSignal.timeout(8000),
      });
      if (!res.ok) return fail(data.icao, "Weather service unavailable");
      const text = await res.text();
      if (!text.trim()) return fail(data.icao, "No METAR for this station");
      const json = JSON.parse(text) as unknown;
      if (!Array.isArray(json) || json.length === 0) return fail(data.icao, "No METAR for this station");
      const report = decode(json[0] as RawMetar, data.icao);
      cache.set(data.icao, { exp: Date.now() + 90_000, value: report });
      return report;
    } catch {
      return fail(data.icao, "Could not reach the weather service");
    }
  });
