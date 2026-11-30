import { useEffect, useState } from "react";
import { LayoutGrid, MapPinned, MessageSquare, Phone, Search, Plane } from "lucide-react";
import { fetchMetar, type MetarResult } from "@/lib/metar.functions";
import { DEFAULT_PREFS, loadPrefs, savePrefs, type Shortcut } from "@/lib/deck-store";
import { Pfd } from "@/components/cockpit/pfd";
import { Panels, type Panel } from "@/components/cockpit/panels";
import { useShip } from "@/components/cockpit/use-ship";

const MONTHS = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];

function pad(n: number) {
  return String(n).padStart(2, "0");
}

export function Deck() {
  const ship = useShip();
  const [now, setNow] = useState<number | null>(null);
  const [icao, setIcao] = useState(DEFAULT_PREFS.icao);
  const [fuel, setFuel] = useState(DEFAULT_PREFS.fuel);
  const [customs, setCustoms] = useState<Shortcut[]>(DEFAULT_PREFS.customs);
  const [recents, setRecents] = useState<string[]>(DEFAULT_PREFS.recents);
  const [ready, setReady] = useState(false);
  const [panel, setPanel] = useState<Panel | null>(null);
  const [metar, setMetar] = useState<MetarResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [reload, setReload] = useState(0);
  const [slew, setSlew] = useState<{ pitch: number; roll: number } | null>(null);
  const [timerOn, setTimerOn] = useState(false);
  const [timerBase, setTimerBase] = useState(0);
  const [timerSince, setTimerSince] = useState<number | null>(null);

  useEffect(() => {
    const prefs = loadPrefs();
    setIcao(prefs.icao);
    setFuel(prefs.fuel);
    setCustoms(prefs.customs);
    setRecents(prefs.recents);
    setReady(true);
    setNow(Date.now());
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    if (!ready) return;
    savePrefs({ icao, fuel, customs, recents });
  }, [ready, icao, fuel, customs, recents]);

  useEffect(() => {
    if (!ready) return;
    let cancel = false;
    setLoading(true);
    fetchMetar({ data: { icao } })
      .then((result) => {
        if (!cancel) setMetar(result);
      })
      .catch(() => {
        if (!cancel) setMetar({ ok: false, icao, error: "Could not reach the weather service" });
      })
      .finally(() => {
        if (!cancel) setLoading(false);
      });
    return () => {
      cancel = true;
    };
  }, [icao, ready, reload]);

  useEffect(() => {
    if (!ready) return;
    const id = window.setInterval(() => setReload((n) => n + 1), 5 * 60 * 1000);
    return () => window.clearInterval(id);
  }, [ready]);

  useEffect(() => {
    if (!panel) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setPanel(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [panel]);

  const zulu = now == null ? "--:--:--" : `${pad(new Date(now).getUTCHours())}:${pad(new Date(now).getUTCMinutes())}:${pad(new Date(now).getUTCSeconds())}`;
  const lcl = now == null ? "--:--" : `${pad(new Date(now).getHours())}:${pad(new Date(now).getMinutes())}`;
  const date = now == null ? "---" : `${new Date(now).getUTCDate()} ${MONTHS[new Date(now).getUTCMonth()]}`;
  const elapsedMs = timerBase + (timerOn && timerSince != null && now != null ? now - timerSince : 0);
  const et = fmtEt(elapsedMs);

  const report = metar && metar.ok ? metar : null;
  const wxLamp = !metar || loading ? "" : !metar.ok ? "bad" : metar.ageMin > 90 ? "warn" : "on";
  const attitude = ship.live ? { pitch: ship.pitch, roll: ship.roll } : (slew ?? { pitch: ship.pitch, roll: ship.roll });

  const chooseIcao = (code: string) => {
    const next = code.toUpperCase();
    setIcao(next);
    setRecents((prev) => [next, ...prev.filter((c) => c !== next)].slice(0, 8));
  };

  const mapHref = (() => {
    if (ship.fix) return `https://maps.google.com/?q=${ship.fix.lat},${ship.fix.lon}`;
    if (report?.lat != null && report.lon != null) return `https://maps.google.com/?q=${report.lat},${report.lon}`;
    return "https://maps.google.com";
  })();

  return (
    <main className="fd-stage">
      <div className="fd-frame">
        <header className="fd-head">
          <div className="fd-head-row">
            <div className="fd-word fd-micro">
              <Plane size={16} aria-hidden="true" />
              FLT DECK
            </div>
            <div className="fd-micro fd-dim">{date} Z</div>
            <button
              type="button"
              className="fd-num fd-micro fd-amber fd-et"
              onClick={() => {
                if (!timerOn && timerBase === 0) {
                  setTimerSince(Date.now());
                  setTimerOn(true);
                } else if (timerOn) {
                  setTimerBase(elapsedMs);
                  setTimerSince(null);
                  setTimerOn(false);
                } else {
                  setTimerSince(Date.now());
                  setTimerOn(true);
                }
              }}
            >
              ET {et}
            </button>
          </div>
          <div className="fd-head-row">
            <div className="fd-num fd-zulu" suppressHydrationWarning>
              {zulu}
              <span className="fd-micro fd-amber fd-z">Z</span>
            </div>
            <div className="fd-num fd-dim">
              {lcl} <span className="fd-micro">LCL</span>
            </div>
          </div>
          <div className="fd-lamps">
            <span className={`fd-lamp${ship.live ? " on" : " warn"}`}>{ship.live ? "ATT" : "SIM"}</span>
            <span className={`fd-lamp${ship.fix ? " on" : ""}`}>{ship.fix ? "GPS" : "NO GPS"}</span>
            <span className={`fd-lamp ${wxLamp}`.trim()}>{report ? report.fltCat : loading ? "WX" : "WX"}</span>
            <span className={`fd-lamp${ship.battery != null && ship.battery > 20 ? " on" : ship.battery != null ? " warn" : ""}`}>
              BATT {ship.battery == null ? "--" : `${ship.battery}${ship.charging ? "+" : ""}`}
            </span>
            {ship.needsGesture && !ship.live ? (
              <button type="button" className="fd-lamp warn" onClick={() => void ship.arm()}>
                ARM
              </button>
            ) : null}
            {timerBase > 0 && !timerOn ? (
              <button type="button" className="fd-lamp" onClick={() => { setTimerBase(0); setTimerSince(null); }}>
                RST
              </button>
            ) : null}
          </div>
        </header>

        <Pfd
          pitch={attitude.pitch}
          roll={attitude.roll}
          heading={ship.headingLive ? ship.heading : null}
          speedKt={ship.fix?.speedKt ?? null}
          altFt={ship.fix?.altFt ?? null}
          vsFpm={ship.fix?.vsFpm ?? null}
          sim={!ship.live}
          onSlew={(pitch, roll) => {
            if (!ship.live) setSlew({ pitch, roll });
          }}
          onCage={() => {
            setSlew(null);
            ship.cage();
          }}
        />

        <button type="button" className="fd-wx" onClick={() => setPanel("wx")}>
          <div className="fd-head-row">
            <span className="fd-num fd-icao">{icao}</span>
            <span className={`fd-cat ${report?.fltCat ?? "UNK"}`}>{loading && !report ? "…" : report?.fltCat ?? "NO WX"}</span>
          </div>
          {report ? (
            <>
              <div className="fd-micro fd-dim">{report.name}</div>
              <div className="fd-num fd-wx-line">
                <span>{report.wind} KT</span>
                <span>{report.vis}</span>
                <span>{report.temp}</span>
              </div>
              <div className="fd-num fd-wx-line fd-dim">
                <span>{report.altim}</span>
                <span>{report.clouds}</span>
                <span>{report.time}</span>
              </div>
            </>
          ) : (
            <div className={loading ? "fd-pulse fd-dim" : "fd-bad"}>
              {loading ? "Loading METAR" : metar && !metar.ok ? metar.error : "Tap to load weather"}
            </div>
          )}
        </button>

        <button type="button" className="fd-fuel" onClick={() => setPanel("fuel")}>
          <span className="fd-micro">Fuel</span>
          <span className="fd-fuel-track" aria-hidden="true"><span className={fuel <= 20 ? "low" : ""} style={{ width: `${fuel}%` }} /></span>
          <span className="fd-num">{fuel}%</span>
        </button>

        <nav className="fd-dock" aria-label="Launcher">
          <button type="button" className="fd-key" onClick={() => setPanel("dial")}>
            <Phone className="ico" size={18} aria-hidden="true" />
            CALL
          </button>
          <a className="fd-key" href={mapHref} target="_blank" rel="noopener noreferrer">
            <MapPinned className="ico" size={18} aria-hidden="true" />
            MAP
          </a>
          <button type="button" className="fd-key" onClick={() => setPanel("search")}>
            <Search className="ico" size={18} aria-hidden="true" />
            SRCH
          </button>
          <button type="button" className="fd-key" onClick={() => setPanel("sms")}>
            <MessageSquare className="ico" size={18} aria-hidden="true" />
            MSG
          </button>
          <button type="button" className="fd-key" onClick={() => setPanel("apps")}>
            <LayoutGrid className="ico" size={18} aria-hidden="true" />
            APPS
          </button>
        </nav>

        {panel ? (
          <Panels
            panel={panel}
            onClose={() => setPanel(null)}
            icao={icao}
            onIcao={chooseIcao}
            metar={metar}
            loading={loading}
            onReload={() => setReload((n) => n + 1)}
            fuel={fuel}
            onFuel={setFuel}
            customs={customs}
            onAdd={(s) => setCustoms((prev) => [s, ...prev].slice(0, 24))}
            onRemove={(id) => setCustoms((prev) => prev.filter((s) => s.id !== id))}
          />
        ) : null}
      </div>
    </main>
  );
}

function fmtEt(ms: number) {
  const s = Math.floor(ms / 1000);
  const hh = Math.floor(s / 3600);
  const mm = Math.floor((s % 3600) / 60);
  const ss = s % 60;
  return hh > 0 ? `${pad(hh)}:${pad(mm)}:${pad(ss)}` : `${pad(mm)}:${pad(ss)}`;
}
