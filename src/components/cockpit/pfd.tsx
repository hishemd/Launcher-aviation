import { useRef } from "react";

const PX = 5.4;

function clamp(n: number, lo: number, hi: number) {
  return Math.max(lo, Math.min(hi, n));
}

function fmtHdg(h: number) {
  const n = ((Math.round(h) % 360) + 360) % 360;
  return n === 0 ? "360" : String(n).padStart(3, "0");
}

function cardinal(deg: number) {
  if (deg === 0 || deg === 360) return "N";
  if (deg === 90) return "E";
  if (deg === 180) return "S";
  if (deg === 270) return "W";
  return String(deg).padStart(3, "0");
}

function bankTicks() {
  const angles = [-60, -45, -30, -20, -10, 0, 10, 20, 30, 45, 60];
  return angles.map((a) => {
    const rad = (a * Math.PI) / 180;
    const r0 = a % 30 === 0 ? 30 : 34;
    const r1 = 40;
    const x0 = 100 + Math.sin(rad) * r0;
    const y0 = 70 - Math.cos(rad) * r0;
    const x1 = 100 + Math.sin(rad) * r1;
    const y1 = 70 - Math.cos(rad) * r1;
    return <line key={a} x1={x0} y1={y0} x2={x1} y2={y1} stroke="currentColor" strokeWidth={a === 0 ? 2 : 1.4} />;
  });
}

export function Pfd({
  pitch,
  roll,
  heading,
  speedKt,
  altFt,
  vsFpm,
  sim,
  onSlew,
  onCage,
}: {
  pitch: number;
  roll: number;
  heading: number | null;
  speedKt: number | null;
  altFt: number | null;
  vsFpm: number | null;
  sim: boolean;
  onSlew: (pitch: number, roll: number) => void;
  onCage: () => void;
}) {
  const drag = useRef<{ x: number; y: number; pitch: number; roll: number } | null>(null);
  const ladder = [-25, -20, -15, -10, -5, 5, 10, 15, 20, 25];
  const hdg = heading ?? 0;
  const hdgMarks: { deg: number; x: number }[] = [];
  const center = hdg;
  for (let d = Math.floor(center - 48); d <= Math.ceil(center + 48); d += 1) {
    const norm = ((d % 360) + 360) % 360;
    if (norm % 5 !== 0) continue;
    hdgMarks.push({ deg: norm, x: (d - center) * 3.3 });
  }

  const speedMarks = tapeMarks(speedKt ?? 0, 10, 2.8, 0, 400);
  const altMarks = tapeMarks(altFt ?? 0, 100, 0.32, -2000, 60000);

  return (
    <section
      className="fd-pfd"
      aria-label={`Attitude ${Math.round(pitch)} degrees pitch, ${Math.round(roll)} degrees bank`}
      onPointerDown={(e) => {
        if ((e.target as HTMLElement).closest("button")) return;
        drag.current = { x: e.clientX, y: e.clientY, pitch, roll };
        try {
          e.currentTarget.setPointerCapture(e.pointerId);
        } catch {
          /* pointer already released */
        }
      }}
      onPointerMove={(e) => {
        const d = drag.current;
        if (!d) return;
        onSlew(
          clamp(d.pitch + (e.clientY - d.y) * 0.12, -25, 25),
          clamp(d.roll + (e.clientX - d.x) * 0.22, -55, 55),
        );
      }}
      onPointerUp={() => {
        drag.current = null;
      }}
    >
      <div className="fd-att">
        <div className="fd-ball-rot" style={{ transform: `rotate(${-roll}deg)` }}>
          <div className="fd-ball-shift" style={{ transform: `translateY(${pitch * PX}px)` }}>
            <div className="fd-sky" />
            <div className="fd-ground" />
            <div className="fd-horizon" />
            {ladder.map((deg) => (
              <div key={deg} className="fd-ladder" style={{ transform: `translate(-50%, calc(-50% - ${deg * PX}px))` }}>
                {deg % 10 === 0 ? <span>{Math.abs(deg)}</span> : null}
                <i className={`${deg % 10 === 0 ? "long" : "short"}${deg < 0 ? " neg" : ""}`} />
                {deg % 10 === 0 ? <span>{Math.abs(deg)}</span> : null}
              </div>
            ))}
          </div>
        </div>
        <svg className="fd-bank" viewBox="0 0 200 78" aria-hidden="true">
          {bankTicks()}
        </svg>
        <div className="fd-pointer-spin" style={{ transform: `rotate(${-roll}deg)` }}>
          <div className="fd-pointer" />
        </div>
        <svg className="fd-wings" viewBox="0 0 160 20" aria-hidden="true">
          <path d="M8 10 H62 L70 6 V14 L62 10" fill="none" stroke="currentColor" strokeWidth="3" />
          <rect x="76" y="7" width="8" height="6" fill="currentColor" />
          <path d="M98 10 H152 L144 6 V14 L152 10" fill="none" stroke="currentColor" strokeWidth="3" />
        </svg>
        {Math.abs(roll) >= 1 ? (
          <div className="fd-bank-read fd-num">{Math.abs(Math.round(roll))}</div>
        ) : null}

        <div className={`fd-tape left${speedKt == null ? " ghost" : ""}`} aria-hidden="true">
          {speedMarks.map((m) => (
            <div key={m.v} className="fd-tick" style={{ transform: `translateY(calc(-50% + ${m.y}px))` }}>
              {m.v % 20 === 0 ? <span>{m.v}</span> : <span />}
              <s />
            </div>
          ))}
        </div>
        <div className={`fd-bug left fd-num${speedKt == null ? " flagged" : ""}`}>
          <span className="fd-micro fd-dim">GS</span>
          <b>{speedKt == null ? "---" : String(Math.round(speedKt)).padStart(3, "0")}</b>
          <span className="fd-micro fd-amber">KT</span>
        </div>

        <div className={`fd-tape right${altFt == null ? " ghost" : ""}`} aria-hidden="true">
          {altMarks.map((m) => (
            <div key={m.v} className="fd-tick" style={{ transform: `translateY(calc(-50% + ${m.y}px))` }}>
              <s />
              {m.v % 200 === 0 ? <span>{m.v}</span> : <span />}
            </div>
          ))}
        </div>
        <div className={`fd-bug right fd-num${altFt == null ? " flagged" : ""}`}>
          <span className="fd-micro fd-dim">ALT</span>
          <b>{altFt == null ? "-----" : String(Math.round(altFt)).padStart(5, "0")}</b>
          <span className="fd-micro fd-amber">
            {vsFpm == null ? "FT" : `${vsFpm >= 0 ? "+" : ""}${Math.round(vsFpm / 50) * 50}`}
          </span>
        </div>

        {sim ? <div className="fd-caption fd-micro">Drag to slew</div> : null}
        <button type="button" className="fd-cage" onClick={onCage}>
          CAGE
        </button>
      </div>

      <div className="fd-hdg">
        {hdgMarks.map((m) => (
          <div key={`${m.deg}-${m.x}`} className="fd-hdg-mark" style={{ left: `calc(50% + ${m.x}px)`, transform: "translateX(-50%)" }}>
            <i />
            {m.deg % 10 === 0 ? <span>{cardinal(m.deg)}</span> : null}
          </div>
        ))}
        <div className={`fd-hdg-box fd-num${heading == null ? " flagged" : ""}`}>{heading == null ? "---" : fmtHdg(heading)}</div>
      </div>
    </section>
  );
}

function tapeMarks(value: number, step: number, px: number, min: number, max: number) {
  const from = Math.max(min, Math.floor((value - 80) / step) * step);
  const to = Math.min(max, Math.ceil((value + 80) / step) * step);
  const marks: { v: number; y: number }[] = [];
  for (let v = from; v <= to; v += step) {
    marks.push({ v, y: (value - v) * px });
  }
  return marks;
}
