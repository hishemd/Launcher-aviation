import { useState } from "react";
import { BUILTINS, PRESETS, codeOf, safeHttpUrl, type Shortcut } from "@/lib/deck-store";
import type { MetarResult } from "@/lib/metar.functions";

export type Panel = "wx" | "apps" | "dial" | "sms" | "search" | "fuel";

export function Panels({
  panel,
  onClose,
  icao,
  onIcao,
  metar,
  loading,
  onReload,
  fuel,
  onFuel,
  customs,
  onAdd,
  onRemove,
}: {
  panel: Panel;
  onClose: () => void;
  icao: string;
  onIcao: (code: string) => void;
  metar: MetarResult | null;
  loading: boolean;
  onReload: () => void;
  fuel: number;
  onFuel: (n: number) => void;
  customs: Shortcut[];
  onAdd: (s: Shortcut) => void;
  onRemove: (id: string) => void;
}) {
  return (
    <div className="fd-sheet" onClick={onClose} role="presentation">
      <div
        className="fd-card"
        role="dialog"
        aria-modal="true"
        aria-label={titleOf(panel)}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="fd-head-row">
          <h2>{titleOf(panel)}</h2>
          <button type="button" className="fd-key" style={{ minHeight: "2.5rem", minWidth: "4.5rem" }} onClick={onClose}>
            CLOSE
          </button>
        </div>
        {panel === "wx" ? (
          <Weather icao={icao} onIcao={onIcao} metar={metar} loading={loading} onReload={onReload} />
        ) : null}
        {panel === "apps" ? <Apps customs={customs} onAdd={onAdd} onRemove={onRemove} /> : null}
        {panel === "dial" ? <Dial /> : null}
        {panel === "sms" ? <Sms /> : null}
        {panel === "search" ? <Search /> : null}
        {panel === "fuel" ? <Fuel fuel={fuel} onFuel={onFuel} /> : null}
      </div>
    </div>
  );
}

function titleOf(panel: Panel) {
  if (panel === "wx") return "WEATHER";
  if (panel === "apps") return "APPS";
  if (panel === "dial") return "CALL";
  if (panel === "sms") return "MESSAGE";
  if (panel === "search") return "SEARCH";
  return "FUEL";
}

function Weather({
  icao,
  onIcao,
  metar,
  loading,
  onReload,
}: {
  icao: string;
  onIcao: (code: string) => void;
  metar: MetarResult | null;
  loading: boolean;
  onReload: () => void;
}) {
  const [draft, setDraft] = useState(icao);
  return (
    <>
      <form
        className="fd-field"
        onSubmit={(e) => {
          e.preventDefault();
          const next = draft.trim().toUpperCase();
          if (!/^[A-Z0-9]{3,4}$/.test(next)) return;
          onIcao(next);
        }}
      >
        <input
          aria-label="ICAO station"
          value={draft}
          maxLength={4}
          autoCapitalize="characters"
          spellCheck={false}
          onChange={(e) => setDraft(e.target.value.toUpperCase())}
        />
        <button type="submit" className="fd-key" style={{ minWidth: "4.5rem" }}>
          LOAD
        </button>
      </form>
      <div className="fd-chips">
        {PRESETS.map((code) => (
          <button key={code} type="button" className={`fd-chip fd-num${code === icao ? " on" : ""}`} onClick={() => { setDraft(code); onIcao(code); }}>
            {code}
          </button>
        ))}
      </div>
      {loading ? <p className="fd-micro fd-pulse">Fetching METAR…</p> : null}
      {metar && !metar.ok ? <p className="fd-bad">{metar.error}</p> : null}
      {metar && metar.ok ? (
        <>
          <div className="fd-head-row">
            <div>
              <div className="fd-num fd-icao">{metar.icao}</div>
              <div className="fd-micro fd-dim">{metar.name}</div>
            </div>
            <div className={`fd-cat ${metar.fltCat}`}>{metar.fltCat}</div>
          </div>
          <div className="fd-grid fd-num">
            <Cell k="Wind" v={`${metar.wind} KT`} />
            <Cell k="Vis" v={metar.vis} />
            <Cell k="Temp" v={`${metar.temp} °C`} />
            <Cell k="Altim" v={metar.altim} />
            <Cell k="Sky" v={metar.clouds} />
            <Cell k="Weather" v={metar.wx} />
            <Cell k="Obs" v={metar.time} />
            <Cell k="Age" v={metar.ageMin > 90 ? `${metar.ageMin}m stale` : `${metar.ageMin}m`} />
          </div>
          <pre className="fd-raw">{metar.raw}</pre>
        </>
      ) : null}
      <button type="button" className="fd-key" onClick={onReload}>
        REFRESH
      </button>
    </>
  );
}

function Cell({ k, v }: { k: string; v: string }) {
  return (
    <div>
      <div className="fd-micro fd-dim">{k}</div>
      <div>{v}</div>
    </div>
  );
}

function Apps({
  customs,
  onAdd,
  onRemove,
}: {
  customs: Shortcut[];
  onAdd: (s: Shortcut) => void;
  onRemove: (id: string) => void;
}) {
  const [q, setQ] = useState("");
  const [name, setName] = useState("");
  const [href, setHref] = useState("");
  const [err, setErr] = useState("");
  const query = q.trim().toLowerCase();
  const all = [...BUILTINS, ...customs].filter((a) => !query || a.name.toLowerCase().includes(query) || a.href.toLowerCase().includes(query));
  return (
    <>
      <input
        aria-label="Filter apps"
        placeholder="Filter"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        style={fieldStyle}
      />
      <div className="fd-apps">
        {all.map((app) => {
          const custom = customs.some((c) => c.id === app.id);
          return (
            <a key={app.id} className="fd-key fd-app" href={app.href} target="_blank" rel="noopener noreferrer">
              <span className="code">{codeOf(app.name)}</span>
              <span className="fd-micro">{app.name}</span>
              {custom ? (
                <span
                  className="fd-x"
                  role="button"
                  aria-label={`Remove ${app.name}`}
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    onRemove(app.id);
                  }}
                >
                  ×
                </span>
              ) : null}
            </a>
          );
        })}
      </div>
      {all.length === 0 ? <p style={{ color: "var(--color-dim)" }}>No matching pins.</p> : null}
      <form
        className="fd-field"
        style={{ flexDirection: "column" }}
        onSubmit={(e) => {
          e.preventDefault();
          const url = safeHttpUrl(href);
          const label = name.trim();
          if (!label || !url) {
            setErr("Need a name and an http(s) link.");
            return;
          }
          setErr("");
          onAdd({ id: `c_${crypto.randomUUID()}`, name: label.slice(0, 18), href: url });
          setName("");
          setHref("");
        }}
      >
        <input aria-label="Site name" placeholder="Name" value={name} onChange={(e) => setName(e.target.value)} style={fieldStyle} />
        <input aria-label="Site link" placeholder="https://" inputMode="url" value={href} onChange={(e) => setHref(e.target.value)} style={fieldStyle} />
        {err ? <p className="fd-bad">{err}</p> : null}
        <button type="submit" className="fd-key">PIN SITE</button>
      </form>
      <p className="fd-micro fd-dim">
        Pins open in the browser. Installed phone apps stay on the system launcher.
      </p>
    </>
  );
}

const fieldStyle = {
  minHeight: "2.75rem",
  padding: "0 0.75rem",
  borderRadius: "var(--radius-key)",
  border: "1px solid var(--color-edge)",
  background: "var(--color-void)",
  width: "100%",
} as const;

function Dial() {
  const [n, setN] = useState("");
  const keys = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "*", "0", "#"];
  return (
    <>
      <div className="fd-num fd-dial">{n || " "}</div>
      <div className="fd-pad">
        {keys.map((k) => (
          <button key={k} type="button" className="fd-key" onClick={() => setN((v) => (v + k).slice(0, 18))}>{k}</button>
        ))}
      </div>
      <div className="fd-field">
        <button type="button" className="fd-key" onClick={() => setN((v) => v.slice(0, -1))}>DEL</button>
        <a className="fd-key" href={n ? `tel:${n}` : undefined} aria-disabled={!n} style={{ pointerEvents: n ? "auto" : "none", opacity: n ? 1 : 0.4, textDecoration: "none" }}>
          CALL
        </a>
      </div>
    </>
  );
}

function Sms() {
  const [n, setN] = useState("");
  const [body, setBody] = useState("");
  const href = `sms:${encodeURIComponent(n)}${body ? `?body=${encodeURIComponent(body)}` : ""}`;
  return (
    <form className="fd-field" style={{ flexDirection: "column" }} onSubmit={(e) => e.preventDefault()}>
      <input aria-label="Number" inputMode="tel" placeholder="Number" value={n} onChange={(e) => setN(e.target.value)} style={fieldStyle} />
      <input aria-label="Message" placeholder="Message" value={body} onChange={(e) => setBody(e.target.value)} style={fieldStyle} />
      <a className="fd-key" href={n ? href : undefined} style={{ textDecoration: "none", pointerEvents: n ? "auto" : "none", opacity: n ? 1 : 0.4 }}>
        OPEN MESSAGES
      </a>
    </form>
  );
}

function Search() {
  const [q, setQ] = useState("");
  const href = `https://www.google.com/search?q=${encodeURIComponent(q.trim())}`;
  return (
    <form
      className="fd-field"
      onSubmit={(e) => {
        e.preventDefault();
        if (q.trim()) window.open(href, "_blank", "noopener,noreferrer");
      }}
    >
      <input aria-label="Search the web" placeholder="Search" value={q} onChange={(e) => setQ(e.target.value)} />
      <button type="submit" className="fd-key" style={{ minWidth: "4.5rem" }} disabled={!q.trim()}>GO</button>
    </form>
  );
}

function Fuel({ fuel, onFuel }: { fuel: number; onFuel: (n: number) => void }) {
  return (
    <>
      <p className="fd-dim">Reminder only — set fuel remaining before the flight. The phone cannot read a tank.</p>
      <div className="fd-num fd-amber fd-fuel-read">{fuel}%</div>
      <input
        aria-label="Fuel remaining"
        type="range"
        min={0}
        max={100}
        value={fuel}
        onChange={(e) => onFuel(Number(e.target.value))}
      />
      <div className="fd-chips">
        {[25, 50, 75, 100].map((n) => (
          <button key={n} type="button" className={`fd-chip fd-num${n === fuel ? " on" : ""}`} onClick={() => onFuel(n)}>{n}%</button>
        ))}
      </div>
    </>
  );
}
