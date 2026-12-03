export function getTodayISO(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function addDaysISO(isoDate: string, days: number): string {
  const [y, m, d] = isoDate.split("-").map(Number);
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() + days);
  return getTodayISO(dt);
}

export function formatHijriArabic(date = new Date()): string {
  try {
    return new Intl.DateTimeFormat("ar-SA-u-ca-islamic-umalqura", {
      day: "numeric",
      month: "long",
      year: "numeric",
    }).format(date);
  } catch {
    return "";
  }
}

export function formatGregorianArabic(date = new Date()): string {
  return new Intl.DateTimeFormat("ar-EG", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

export function getGreetingArabic(
  hour = new Date().getHours(),
  gender: "female" | "male" = "female"
): {
  title: string;
  message: string;
} {
  const isMale = gender === "male";
  if (hour >= 4 && hour < 12) {
    return {
      title: "صباح النور والسكينة",
      message: isMale
        ? "ابدأ يومك بخطوة هادئة ونية طيبة، كل إنجاز صغير يصنع فرقًا."
        : "ابدئي يومكِ بخطوة هادئة ونية طيبة، كل إنجاز صغير يصنع فرقًا.",
    };
  }
  if (hour >= 12 && hour < 17) {
    return {
      title: isMale ? "طاب يومك بكل خير" : "طاب يومكِ بكل خير",
      message: isMale
        ? "خذ نفسًا عميقًا، وأكمل يومك برفق وتوازن."
        : "خذي نفسًا عميقًا، وأكملي يومكِ برفق وتوازن.",
    };
  }
  if (hour >= 17 && hour < 21) {
    return {
      title: "مساء الهدوء والامتنان",
      message: isMale
        ? "وقت مناسب لمراجعة إنجازاتك اللطيفة والاستعداد لراحة المساء."
        : "وقت مناسب لمراجعة إنجازاتكِ اللطيفة والاستعداد لراحة المساء.",
    };
  }
  return {
    title: "ليلة هادئة ومطمئنة",
    message: isMale
      ? "لا تحمّل نفسك فوق طاقتها؛ الراحة جزء أصيل من الاستمرارية."
      : "لا تحمّلي نفسكِ فوق طاقتها؛ الراحة جزء أصيل من الاستمرارية.",
  };
}

export function getLastNDays(n: number, endIso = getTodayISO()): string[] {
  const res: string[] = [];
  for (let i = n - 1; i >= 0; i--) {
    res.push(addDaysISO(endIso, -i));
  }
  return res;
}

export const ARABIC_DAYS_SHORT = [
  "الأحد",
  "الإثنين",
  "الثلاثاء",
  "الأربعاء",
  "الخميس",
  "الجمعة",
  "السبت",
];
