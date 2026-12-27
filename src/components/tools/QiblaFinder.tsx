"use client";

import { useEffect, useRef, useState } from "react";
import { Compass, LocateFixed } from "lucide-react";

const KAABA = { lat: 21.422487, lng: 39.826206 };
/** Masjid Othman bin Affan, Bergayel – Akkar (approximate), used until the visitor shares their location. */
const MOSQUE = { lat: 34.53, lng: 36.09 };

const rad = (d: number) => (d * Math.PI) / 180;
const deg = (r: number) => (r * 180) / Math.PI;

/** Great-circle initial bearing from a point to the Kaaba, in degrees clockwise from true north. */
function qiblaBearing(lat: number, lng: number) {
  const φ1 = rad(lat);
  const φ2 = rad(KAABA.lat);
  const Δλ = rad(KAABA.lng - lng);
  const y = Math.sin(Δλ);
  const x = Math.cos(φ1) * Math.tan(φ2) - Math.sin(φ1) * Math.cos(Δλ);
  return (deg(Math.atan2(y, x)) + 360) % 360;
}

function distanceKm(lat: number, lng: number) {
  const φ1 = rad(lat);
  const φ2 = rad(KAABA.lat);
  const a = Math.sin((φ2 - φ1) / 2) ** 2 + Math.cos(φ1) * Math.cos(φ2) * Math.sin(rad(KAABA.lng - lng) / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

type OrientationEventWithCompass = DeviceOrientationEvent & { webkitCompassHeading?: number };
type OrientationPermission = { requestPermission?: () => Promise<"granted" | "denied"> };

const CARDINALS = [
  { label: "ش", angle: 0 },
  { label: "ق", angle: 90 },
  { label: "ج", angle: 180 },
  { label: "غ", angle: 270 },
];

/** Position on the dial: angle clockwise from the top, radius in % of the dial's width. */
function polar(angle: number, radius: number) {
  return { left: `${50 + radius * Math.sin(rad(angle))}%`, top: `${50 - radius * Math.cos(rad(angle))}%` };
}

const toArabic = (n: number, digits = 0) => n.toLocaleString("ar-LB", { maximumFractionDigits: digits });

/**
 * Shows the qibla direction. Without permissions it shows the bearing from the mosque.
 * "Use my location" computes it for the visitor; on phones the compass then turns live.
 */
export default function QiblaFinder() {
  const [position, setPosition] = useState<{ lat: number; lng: number } | null>(null);
  const [locating, setLocating] = useState(false);
  const [heading, setHeading] = useState<number | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const listening = useRef<((e: Event) => void) | null>(null);

  const origin = position ?? MOSQUE;
  const bearing = qiblaBearing(origin.lat, origin.lng);
  const distance = distanceKm(origin.lat, origin.lng);

  useEffect(() => {
    return () => {
      if (listening.current) {
        window.removeEventListener("deviceorientationabsolute", listening.current);
        window.removeEventListener("deviceorientation", listening.current);
      }
    };
  }, []);

  async function startCompass() {
    if (listening.current || typeof window === "undefined" || !("DeviceOrientationEvent" in window)) return;

    // iOS asks for permission, and only from a tap.
    const ctor = DeviceOrientationEvent as unknown as OrientationPermission;
    if (typeof ctor.requestPermission === "function") {
      try {
        if ((await ctor.requestPermission()) !== "granted") return;
      } catch {
        return;
      }
    }

    const onOrientation = (event: Event) => {
      const e = event as OrientationEventWithCompass;
      let value: number | null = null;
      if (typeof e.webkitCompassHeading === "number") {
        value = e.webkitCompassHeading; // iOS: already degrees from north
      } else if (e.absolute && typeof e.alpha === "number") {
        value = 360 - e.alpha; // Android: alpha counts counter-clockwise
      }
      if (value === null) return;
      const screenAngle = window.screen.orientation?.angle ?? 0;
      setHeading((value + screenAngle + 360) % 360);
    };
    listening.current = onOrientation;
    const absoluteEvent = "ondeviceorientationabsolute" in window ? "deviceorientationabsolute" : "deviceorientation";
    window.addEventListener(absoluteEvent, onOrientation);
  }

  function locate() {
    if (!navigator.geolocation) {
      setMessage("المتصفح لا يدعم تحديد الموقع.");
      return;
    }
    setLocating(true);
    setMessage(null);
    void startCompass();
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setPosition({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setLocating(false);
      },
      () => {
        setLocating(false);
        setMessage("تعذّر تحديد موقعك. اسمح للموقع بالوصول إلى موقعك وحاول مجددًا.");
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 },
    );
  }

  // With a live compass the dial turns so north points to real north; otherwise north is up.
  const dialRotation = heading === null ? 0 : -heading;
  const facingQibla = heading !== null && Math.abs(((bearing - heading + 540) % 360) - 180) < 5;

  return (
    <div className="mx-auto flex max-w-md flex-col items-center">
      <div
        className={`relative aspect-square w-full max-w-[18rem] rounded-full border-8 bg-white shadow-md transition-colors ${
          facingQibla ? "border-[var(--emerald)]" : "border-[var(--tint)]"
        }`}
      >
        <div className="absolute inset-0 transition-transform duration-200 ease-out" style={{ transform: `rotate(${dialRotation}deg)` }}>
          {CARDINALS.map(({ label, angle }) => (
            <span
              key={label}
              className={`absolute -translate-x-1/2 -translate-y-1/2 text-sm font-bold ${label === "ش" ? "text-red-600" : "text-[var(--muted)]"}`}
              style={{ ...polar(angle, 42), transform: `translate(-50%, -50%) rotate(${-dialRotation}deg)` }}
            >
              {label}
            </span>
          ))}
          {/* Qibla needle: a line from the centre, with the Kaaba at its tip kept upright */}
          <div className="absolute inset-0" style={{ transform: `rotate(${bearing}deg)` }}>
            <div className="absolute left-1/2 top-[22%] h-[28%] w-1.5 -translate-x-1/2 rounded-full bg-[var(--emerald)]" />
          </div>
          <span
            className="absolute text-2xl leading-none"
            style={{ ...polar(bearing, 30), transform: `translate(-50%, -50%) rotate(${-dialRotation}deg)` }}
            aria-hidden
          >
            🕋
          </span>
        </div>
        <div className="absolute left-1/2 top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[var(--amber)] ring-4 ring-white" />
        {heading !== null && <div className="absolute left-1/2 top-0 h-5 w-1 -translate-x-1/2 -translate-y-1 rounded-full bg-[var(--amber)]" aria-hidden />}
      </div>

      <p className="mt-6 text-center text-lg font-bold text-[var(--emerald-deep)]">
        اتجاه القبلة: {toArabic(bearing, 1)}° <span className="text-sm font-medium text-[var(--muted)]">من الشمال باتجاه عقارب الساعة</span>
      </p>
      <p className="mt-1 text-center text-sm text-[var(--muted)]">
        {position ? "من موقعك الحالي" : "من موقع المسجد في برقايل"} · المسافة إلى مكة نحو {toArabic(Math.round(distance))} كم
      </p>

      {heading !== null && (
        <p className={`mt-3 text-center text-sm font-bold ${facingQibla ? "text-[var(--emerald)]" : "text-[var(--muted)]"}`}>
          {facingQibla ? "أنت متّجه إلى القبلة" : "أدِر الهاتف حتى تصبح الكعبة أعلى البوصلة"}
        </p>
      )}

      <button
        type="button"
        onClick={locate}
        disabled={locating}
        className="mt-6 flex items-center gap-2 rounded-full bg-[var(--emerald)] px-6 py-3 text-sm font-bold text-white shadow-sm transition-colors hover:bg-[var(--emerald-deep)] disabled:opacity-60"
      >
        <LocateFixed size={18} /> {locating ? "جارٍ تحديد الموقع…" : position ? "تحديث موقعي" : "استخدم موقعي"}
      </button>
      {message && <p className="mt-3 text-center text-sm text-red-700">{message}</p>}

      <div className="mt-8 flex gap-3 rounded-2xl border border-[var(--line)] bg-white p-4 text-xs leading-6 text-[var(--muted)]">
        <Compass size={18} className="mt-0.5 shrink-0 text-[var(--amber)]" />
        <p>
          على الهاتف تتحرك البوصلة مع اتجاهك بعد السماح بالموقع. أبعِد الهاتف عن الأجهزة المعدنية والمغناطيسية، وحرّكه على شكل
          الرقم 8 إن بدا الاتجاه غير دقيق. على الحاسوب يظهر الاتجاه بالدرجات فقط والشمال إلى الأعلى.
        </p>
      </div>
    </div>
  );
}
