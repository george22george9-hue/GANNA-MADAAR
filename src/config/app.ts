export const APP_CONFIG = {
  /** Easy-to-change default brand name (can also be personalized per user in Settings) */
  defaultName: "GANNA",
  defaultSubtitle: "مساحتك الهادئة لتنظيم الحياة",
  organization: "MADAAR",
  version: "1.0.0",
};

export const DEFAULT_DASHBOARD_SECTIONS = [
  { id: "prayer", label: "ملخص الصلاة", visible: true },
  { id: "health", label: "الصحة والجيم", visible: true },
  { id: "study", label: "الدراسة والمهام", visible: true },
  { id: "habits", label: "العادات اليومية", visible: true },
  { id: "focus", label: "تركيز اليوم", visible: true },
  { id: "tasks", label: "مهام اليوم", visible: true },
] as const;

export const CITIES = [
  { name: "القاهرة", key: "Cairo", lat: 30.0444, lng: 31.2357, tz: "Africa/Cairo", method: "Egyptian" },
  { name: "الإسكندرية", key: "Alexandria", lat: 31.2001, lng: 29.9187, tz: "Africa/Cairo", method: "Egyptian" },
  { name: "مكة المكرمة", key: "Makkah", lat: 21.3891, lng: 39.8579, tz: "Asia/Riyadh", method: "UmmAlQura" },
  { name: "المدينة المنورة", key: "Madinah", lat: 24.5247, lng: 39.5692, tz: "Asia/Riyadh", method: "UmmAlQura" },
  { name: "الرياض", key: "Riyadh", lat: 24.7136, lng: 46.6753, tz: "Asia/Riyadh", method: "UmmAlQura" },
  { name: "جدة", key: "Jeddah", lat: 21.4858, lng: 39.1925, tz: "Asia/Riyadh", method: "UmmAlQura" },
  { name: "دبي", key: "Dubai", lat: 25.2048, lng: 55.2708, tz: "Asia/Dubai", method: "Dubai" },
  { name: "عمّان", key: "Amman", lat: 31.9454, lng: 35.9284, tz: "Asia/Amman", method: "MuslimWorldLeague" },
  { name: "الكويت", key: "Kuwait", lat: 29.3759, lng: 47.9774, tz: "Asia/Kuwait", method: "Kuwait" },
  { name: "الدوحة", key: "Doha", lat: 25.2854, lng: 51.531, tz: "Asia/Qatar", method: "Qatar" },
  { name: "لندن", key: "London", lat: 51.5074, lng: -0.1278, tz: "Europe/London", method: "MuslimWorldLeague" },
  { name: "إسطنبول", key: "Istanbul", lat: 41.0082, lng: 28.9784, tz: "Europe/Istanbul", method: "Turkey" },
] as const;
