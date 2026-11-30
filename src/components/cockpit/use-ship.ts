import { useCallback, useEffect, useRef, useState } from "react";

export type Fix = { lat: number; lon: number; speedKt: number | null; altFt: number | null; vsFpm: number | null };

type Ori = DeviceOrientationEvent & { webkitCompassHeading?: number };
type BatteryLike = { level: number; charging: boolean; addEventListener: (t: string, fn: () => void) => void };

function clamp(n: number, lo: number, hi: number) {
  return Math.max(lo, Math.min(hi, n));
}

export function useShip() {
  const [pitch, setPitch] = useState(0);
  const [roll, setRoll] = useState(0);
  const [live, setLive] = useState(false);
  const [heading, setHeading] = useState<number | null>(null);
  const [headingLive, setHeadingLive] = useState(false);
  const [fix, setFix] = useState<Fix | null>(null);
  const [battery, setBattery] = useState<number | null>(null);
  const [charging, setCharging] = useState(false);
  const [needsGesture, setNeedsGesture] = useState(false);
  const raw = useRef({ beta: 65, gamma: 0 });
  const cageRef = useRef({ pitch: 0, roll: 0 });
  const altRef = useRef<{ t: number; alt: number } | null>(null);
  const liveRef = useRef(false);

  const apply = useCallback((e: Ori) => {
    if (e.beta == null || e.gamma == null) return;
    if (e.beta === 0 && e.gamma === 0 && !e.absolute && typeof e.webkitCompassHeading !== "number") return;
    raw.current = { beta: e.beta, gamma: e.gamma };
    const nextPitch = clamp(e.beta - 65 - cageRef.current.pitch, -30, 30);
    const nextRoll = clamp(e.gamma - cageRef.current.roll, -60, 60);
    setPitch(nextPitch);
    setRoll(nextRoll);
    if (!liveRef.current) {
      liveRef.current = true;
      setLive(true);
    }
    if (typeof e.webkitCompassHeading === "number" && !Number.isNaN(e.webkitCompassHeading)) {
      setHeading(((e.webkitCompassHeading % 360) + 360) % 360);
      setHeadingLive(true);
    } else if (e.absolute && e.alpha != null) {
      setHeading((360 - e.alpha + 360) % 360);
      setHeadingLive(true);
    }
  }, []);

  useEffect(() => {
    const Doe = DeviceOrientationEvent as unknown as { requestPermission?: () => Promise<string> };
    setNeedsGesture(typeof Doe.requestPermission === "function");

    let frame = 0;
    let pending: Ori | null = null;
    const onOri = (event: Event) => {
      pending = event as Ori;
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        if (pending) apply(pending);
      });
    };
    window.addEventListener("deviceorientationabsolute", onOri, true);
    window.addEventListener("deviceorientation", onOri, true);

    const nav = navigator as Navigator & { getBattery?: () => Promise<BatteryLike> };
    let batt: BatteryLike | null = null;
    const readBatt = () => {
      if (!batt) return;
      setBattery(Math.round(batt.level * 100));
      setCharging(batt.charging);
    };
    if (nav.getBattery) {
      nav.getBattery().then((b) => {
        batt = b;
        readBatt();
        b.addEventListener("levelchange", readBatt);
        b.addEventListener("chargingchange", readBatt);
      }).catch(() => {});
    }

    return () => {
      window.removeEventListener("deviceorientationabsolute", onOri, true);
      window.removeEventListener("deviceorientation", onOri, true);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [apply]);

  useEffect(() => {
    if (live) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    const t0 = performance.now();
    const loop = (t: number) => {
      if (liveRef.current) return;
      const s = (t - t0) / 1000;
      setPitch(Math.sin(s * 0.33) * 5);
      setRoll(Math.sin(s * 0.21) * 9);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [live]);

  useEffect(() => {
    if (!navigator.geolocation) return;
    const watch = navigator.geolocation.watchPosition(
      (pos) => {
        const altM = pos.coords.altitude;
        const altFt = altM == null ? null : altM * 3.28084;
        const spd = pos.coords.speed;
        const speedKt = spd == null || Number.isNaN(spd) ? null : Math.max(0, spd * 1.94384);
        let vsFpm: number | null = null;
        if (altFt != null) {
          const prev = altRef.current;
          const now = pos.timestamp || Date.now();
          if (prev && now > prev.t) {
            const dt = (now - prev.t) / 1000;
            if (dt > 0.4 && dt < 20) vsFpm = ((altFt - prev.alt) / dt) * 60;
          }
          altRef.current = { t: now, alt: altFt };
        }
        setFix({
          lat: pos.coords.latitude,
          lon: pos.coords.longitude,
          speedKt,
          altFt,
          vsFpm,
        });
      },
      () => {},
      { enableHighAccuracy: true, maximumAge: 2000, timeout: 12000 },
    );
    return () => navigator.geolocation.clearWatch(watch);
  }, []);

  const cage = useCallback(() => {
    cageRef.current = {
      pitch: raw.current.beta - 65,
      roll: raw.current.gamma,
    };
    if (liveRef.current) {
      setPitch(0);
      setRoll(0);
    }
  }, []);

  const arm = useCallback(async () => {
    const Doe = DeviceOrientationEvent as unknown as { requestPermission?: () => Promise<string> };
    if (typeof Doe.requestPermission === "function") {
      try {
        const result = await Doe.requestPermission();
        if (result !== "granted") return;
      } catch {
        return;
      }
    }
    navigator.geolocation?.getCurrentPosition(() => {}, () => {}, { enableHighAccuracy: true });
  }, []);

  return { pitch, roll, live, heading, headingLive, fix, battery, charging, needsGesture, cage, arm };
}
