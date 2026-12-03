import { Coordinates, CalculationMethod, PrayerTimes } from "adhan";
import type { PrayerOffsets } from "@/db/schema";
import { CITIES } from "@/config/app";

export type PrayerKey = "fajr" | "dhuhr" | "asr" | "maghrib" | "isha";

export const PRAYER_LABELS: Record<PrayerKey, string> = {
  fajr: "الفجر",
  dhuhr: "الظهر",
  asr: "العصر",
  maghrib: "المغرب",
  isha: "العشاء",
};

export const PRAYER_ORDER: PrayerKey[] = [
  "fajr",
  "dhuhr",
  "asr",
  "maghrib",
  "isha",
];

function getMethod(methodName?: string) {
  switch (methodName) {
    case "UmmAlQura":
      return CalculationMethod.UmmAlQura();
    case "Dubai":
      return CalculationMethod.Dubai();
    case "Kuwait":
      return CalculationMethod.Kuwait();
    case "Qatar":
      return CalculationMethod.Qatar();
    case "Turkey":
      return CalculationMethod.Turkey();
    case "MuslimWorldLeague":
      return CalculationMethod.MuslimWorldLeague();
    default:
      return CalculationMethod.Egyptian();
  }
}

export function computePrayerTimes(
  latitude: number,
  longitude: number,
  date = new Date(),
  offsets?: PrayerOffsets | null,
  cityNameOrKey?: string | null
) {
  const cityObj = CITIES.find(
    (c) => c.name === cityNameOrKey || c.key === cityNameOrKey
  );
  const timeZone = cityObj?.tz || "Africa/Cairo";
  const params = getMethod(cityObj?.method);
  const coords = new Coordinates(latitude, longitude);
  const pt = new PrayerTimes(coords, date, params);

  const applyOffset = (d: Date, mins = 0) =>
    new Date(d.getTime() + mins * 60_000);

  const times: Record<PrayerKey, Date> = {
    fajr: applyOffset(pt.fajr, offsets?.fajr ?? 0),
    dhuhr: applyOffset(pt.dhuhr, offsets?.dhuhr ?? 0),
    asr: applyOffset(pt.asr, offsets?.asr ?? 0),
    maghrib: applyOffset(pt.maghrib, offsets?.maghrib ?? 0),
    isha: applyOffset(pt.isha, offsets?.isha ?? 0),
  };

  const formatted: Record<PrayerKey, string> = {
    fajr: formatTime(times.fajr, timeZone),
    dhuhr: formatTime(times.dhuhr, timeZone),
    asr: formatTime(times.asr, timeZone),
    maghrib: formatTime(times.maghrib, timeZone),
    isha: formatTime(times.isha, timeZone),
  };

  const now = new Date();
  let nextPrayer: { key: PrayerKey; time: string } | null = null;
  for (const key of PRAYER_ORDER) {
    if (times[key].getTime() > now.getTime()) {
      nextPrayer = { key, time: formatted[key] };
      break;
    }
  }
  if (!nextPrayer) {
    nextPrayer = { key: "fajr", time: formatted.fajr };
  }

  return { times, formatted, nextPrayer };
}

function formatTime(d: Date, timeZone: string): string {
  return d.toLocaleTimeString("ar-EG", {
    timeZone,
    hour: "2-digit",
    minute: "2-digit",
  });
}
