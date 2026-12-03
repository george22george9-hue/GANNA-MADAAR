export type Religion = "muslim" | "christian";
export type Gender = "female" | "male";

export interface PrayerDef {
  key: string;
  label: string;
}

export interface RoutineStep {
  id: string;
  label: string;
}

export interface ProfileConfig {
  religion: Religion;
  gender: Gender;
  isMale: boolean;
  isChristian: boolean;
  prayers: PrayerDef[];
  spiritualTitle: string;
  spiritualSubtitle: string;
  prayersSectionTitle: string;
  morningRoutineTitle: string;
  eveningRoutineTitle: string;
  morningRoutineSteps: RoutineStep[];
  nightRoutineSteps: RoutineStep[];
  weeklyResetSteps: RoutineStep[];
  tasbeehTitle: string;
  tasbeehItems: { id: string; text: string; target: number }[];
  scriptureSectionTitle: string;
  scriptureUnitLabel: string;
  scriptureSubUnitLabel: string;
  scriptureGoalLabel: string;
  scriptureNotesLabel: string;
  scriptureNotesPlaceholder: string;
  scriptureSaveLabel: string;
  morningCheckLabel: string;
  eveningCheckLabel: string;
  starterHabits: { title: string; category: string }[];
  calorieLabel: string;
  t: (femaleText: string, maleText: string) => string;
}

export function getProfileConfig(
  religionInput?: string | null,
  genderInput?: string | null
): ProfileConfig {
  const religion: Religion = religionInput === "christian" ? "christian" : "muslim";
  const gender: Gender = genderInput === "male" ? "male" : "female";
  const isMale = gender === "male";
  const isChristian = religion === "christian";

  const t = (femaleText: string, maleText: string) =>
    isMale ? maleText : femaleText;

  const prayers: PrayerDef[] = isChristian
    ? [
        { key: "baaker", label: "باكر" },
        { key: "third", label: "الثالثة" },
        { key: "sixth", label: "السادسة" },
        { key: "ninth", label: "التاسعة" },
        { key: "vespers", label: "الغروب" },
        { key: "compline", label: "النوم" },
        { key: "midnight", label: "نصف الليل" },
      ]
    : [
        { key: "fajr", label: "الفجر" },
        { key: "dhuhr", label: "الظهر" },
        { key: "asr", label: "العصر" },
        { key: "maghrib", label: "المغرب" },
        { key: "isha", label: "العشاء" },
      ];

  const morningRoutineSteps: RoutineStep[] = isChristian
    ? [
        { id: "m1", label: "صلاة باكر وصلاة الشكر" },
        { id: "m2", label: "قراءة إصحاح من الكتاب المقدس" },
        { id: "m3", label: "كوب ماء وترطيب الجسم" },
        { id: "m4", label: "تحديد أولوية اليوم" },
      ]
    : [
        { id: "m1", label: "صلاة الفجر وأذكار الصباح" },
        { id: "m2", label: "كوب ماء وترطيب الجسم" },
        { id: "m3", label: "ترتيب السرير وتنفس هادئ" },
        { id: "m4", label: "تحديد أولوية اليوم" },
      ];

  const nightRoutineSteps: RoutineStep[] = isChristian
    ? [
        { id: "n1", label: "صلاة النوم والمزامير" },
        { id: "n2", label: "تجهيز مهام الغد" },
        { id: "n3", label: "تدوين 3 نعم للامتنان" },
        { id: "n4", label: "ترك الهاتف قبل النوم بـ 30 دقيقة" },
      ]
    : [
        { id: "n1", label: "أذكار المساء وصلاة الوتر" },
        { id: "n2", label: "تجهيز مهام الغد" },
        { id: "n3", label: "تدوين 3 نعم للامتنان" },
        { id: "n4", label: "ترك الهاتف قبل النوم بـ 30 دقيقة" },
      ];

  const weeklyResetSteps: RoutineStep[] = [
    { id: "w1", label: "مراجعة إنجازات الأسبوع بلطف" },
    { id: "w2", label: "ترتيب المكتب وتنظيم المساحة" },
    { id: "w3", label: "تخطيط جدول التمارين والوجبات" },
    { id: "w4", label: "مراجعة مواعيد الدراسة والأهداف" },
  ];

  const tasbeehItems = isChristian
    ? [
        { id: "jesus", text: "يا ربي يسوع المسيح ارحمني", target: 33 },
        { id: "holy", text: "قدوس الله، قدوس القوي، قدوس الحي الذي لا يموت", target: 3 },
        { id: "thanks", text: "نشكرك يا الله على كل حال", target: 10 },
        { id: "glory", text: "المجد للآب والابن والروح القدس", target: 12 },
      ]
    : [
        { id: "subhan", text: "سبحان الله وبحمده", target: 33 },
        { id: "hamd", text: "الحمد لله رب العالمين", target: 33 },
        { id: "akbar", text: "الله أكبر", target: 33 },
        { id: "istighfar", text: "أستغفر الله العظيم وأتوب إليه", target: 100 },
        { id: "salat", text: "اللهم صلِّ وسلم على نبينا محمد", target: 10 },
      ];

  const starterHabits = isChristian
    ? [
        { title: "صلاة باكر", category: "faith" },
        { title: "قراءة الكتاب المقدس", category: "faith" },
        { title: "صلاة النوم", category: "faith" },
        { title: "شرب 8 أكواب ماء", category: "health" },
        { title: "مذاكرة أو تطوير ذاتي", category: "study" },
        { title: "المشي 20 دقيقة", category: "health" },
        { title: "النوم مبكرًا", category: "health" },
      ]
    : [
        { title: "صلاة الفجر", category: "faith" },
        { title: "ورد القرآن اليومي", category: "faith" },
        { title: "أذكار الصباح والمساء", category: "faith" },
        { title: "شرب 8 أكواب ماء", category: "health" },
        { title: "مذاكرة أو تطوير ذاتي", category: "study" },
        { title: "المشي 20 دقيقة", category: "health" },
        { title: "النوم مبكرًا", category: "health" },
      ];

  return {
    religion,
    gender,
    isMale,
    isChristian,
    prayers,
    spiritualTitle: isChristian ? "الصلوات والحياة الروحية" : "السكينة والعبادات",
    spiritualSubtitle: t(
      "سجلكِ الشخصي في الصلاة والتأمل — خطوة هادئة ومستمرة برفق.",
      "سجلك الشخصي في الصلاة والتأمل — خطوة هادئة ومستمرة برفق."
    ),
    prayersSectionTitle: isChristian ? "صلوات الأجبية اليومية (7 صلوات)" : "صلوات اليوم",
    morningRoutineTitle: "الروتين الصباحي",
    eveningRoutineTitle: "الروتين المسائي",
    morningRoutineSteps,
    nightRoutineSteps,
    weeklyResetSteps,
    tasbeehTitle: isChristian ? "تسابيح وصلوات قصيرة" : "مسبحة الأذكار التفاعلية",
    tasbeehItems,
    scriptureSectionTitle: isChristian
      ? "القراءة في الكتاب المقدس والتأمل الروحي"
      : "ورد القرآن الكريم والتدبر",
    scriptureUnitLabel: isChristian ? "عدد الإصحاحات اليوم" : "عدد الصفحات اليوم",
    scriptureSubUnitLabel: isChristian ? "عدد الآيات / المزامير" : "عدد الآيات (اختياري)",
    scriptureGoalLabel: isChristian
      ? "هدف الكتاب المقدس الأسبوعي (إصحاحات)"
      : "هدف القرآن الأسبوعي (صفحات)",
    scriptureNotesLabel: isChristian
      ? "السفر / الإصحاح والتأمل الروحي"
      : "مساحة التدبر والخواطر",
    scriptureNotesPlaceholder: isChristian
      ? "مثال: إنجيل يوحنا الإصحاح 3 — آية لمست قلبك اليوم أو تأمل..."
      : t(
          "آية استوقفتكِ اليوم، أو دعاء قريب إلى قلبكِ...",
          "آية استوقفتك اليوم، أو دعاء قريب إلى قلبك..."
        ),
    scriptureSaveLabel: isChristian ? "حفظ القراءة في الكتاب المقدس" : "حفظ ورد اليوم",
    morningCheckLabel: isChristian ? "صلاة الشكر والصباح" : "أذكار الصباح",
    eveningCheckLabel: isChristian ? "صلاة النوم والمزامير" : "أذكار المساء",
    starterHabits,
    calorieLabel: isMale
      ? "إظهار تتبع البروتين والسعرات (تخصيص السعرات — ذكر)"
      : "إظهار تتبع البروتين والسعرات (تخصيص السعرات — أنثى)",
    t,
  };
}
