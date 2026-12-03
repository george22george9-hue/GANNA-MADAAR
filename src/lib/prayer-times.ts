import { Coordinates, CalculationMethod, PrayerTimes } from "adhan";
import type { PrayerOffsets } from "@/db/schema";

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

export function computePrayerTimes(
  latitude: number,
  longitude: number,
  date = new Date(),
  offsets?: PrayerOffsets | null
) {
  const coords = new Coordinates(latitude, longitude);
  const params = CalculationMethod.Egyptian();
  const pt = new PrayerTimes(coords, date, params);

  const applyOffset = (d: Date, mins = 0) => {
    const copy = new Date(d.getTime() + mins * 60_000);
    return copy;
  };

  const times: Record<PrayerKey, Date> = {
    fajr: applyOffset(pt.fajr, offsets?.fajr ?? 0),
    dhuhr: applyOffset(pt.dhuhr, offsets?.dhuhr ?? 0),
    asr: applyOffset(pt.asr, offsets?.asr ?? 0),
    maghrib: applyOffset(pt.maghrib, offsets?.maghrib ?? 0),
    isha: applyOffset(pt.isha, offsets?.isha ?? 0),
  };

  const formatted: Record<PrayerKey, string> = {
    fajr: formatTime(times.fajr),
    dhuhr: formatTime(times.dhuhr),
    asr: formatTime(times.asr),
    maghrib: formatTime(times.maghrib),
    isha: formatTime(times.isha),
  };

  // Determine next prayer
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

function formatTime(d: Date): string {
  return d.toLocaleTimeString("ar-EG", {
    hour: "2-digit",
    minute: "2-digit",
  });
}
