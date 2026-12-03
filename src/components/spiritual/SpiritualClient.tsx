"use client";

import React, { useState, useMemo } from "react";
import {
  MoonStar,
  BookOpen,
  Sparkles,
  Check,
  Plus,
  Trash2,
  MapPin,
  Heart,
} from "lucide-react";
import { PRAYER_LABELS, PRAYER_ORDER, type PrayerKey } from "@/lib/prayer-times";
import { addDaysISO, getLastNDays } from "@/lib/dates";
import { gText } from "@/lib/gender";
import { useOffline } from "@/components/providers/OfflineProvider";
import { useToast } from "@/components/providers/ToastProvider";

interface SpiritualProps {
  today: string;
  religion: "muslim" | "christian";
  gender: "female" | "male";
  city: string;
  weeklyQuranGoalPages: number;
  prayerTimes: Record<PrayerKey, string>;
  initialLogs: { date: string; prayer: string; status: string }[];
  initialWorships: { id: string; title: string; targetPerWeek: number }[];
  initialWorshipLogs: { worshipId: string }[];
  initialCheckins: {
    date: string;
    morningAdhkar: boolean;
    eveningAdhkar: boolean;
    quranPages: number;
    quranAyahs: number;
    quranReflection: string | null;
  }[];
}

const STATUS_OPTIONS = [
  { id: "on_time", label: "في وقتها" },
  { id: "completed", label: "تمت" },
  { id: "late", label: "متأخرة" },
  { id: "unlogged", label: "غير مسجلة" },
] as const;

export function SpiritualClient({
  today,
  religion,
  gender,
  city,
  weeklyQuranGoalPages,
  prayerTimes,
  initialLogs,
  initialWorships,
  initialWorshipLogs,
  initialCheckins,
}: SpiritualProps) {
  const { safeMutate } = useOffline();
  const { showToast } = useToast();

  const [logs, setLogs] = useState(initialLogs);
  const [worships, setWorships] = useState(initialWorships);
  const [completedWorshipIds, setCompletedWorshipIds] = useState<string[]>(
    initialWorshipLogs.map((w) => w.worshipId)
  );
  const [newWorshipTitle, setNewWorshipTitle] = useState("");

  const todayCheckin = initialCheckins.find((c) => c.date === today);
  const [morningAdhkar, setMorningAdhkar] = useState(todayCheckin?.morningAdhkar ?? false);
  const [eveningAdhkar, setEveningAdhkar] = useState(todayCheckin?.eveningAdhkar ?? false);
  const [quranPages, setQuranPages] = useState(todayCheckin?.quranPages ?? 0);
  const [quranAyahs, setQuranAyahs] = useState(todayCheckin?.quranAyahs ?? 0);
  const [quranReflection, setQuranReflection] = useState(
    todayCheckin?.quranReflection ?? ""
  );

  const [tasbeehCounts, setTasbeehCounts] = useState<Record<string, number>>({
    subhan: 33,
    hamd: 33,
    akbar: 33,
    istighfar: 100,
    salat: 10,
  });

  const isChristian = religion === "christian";
  const activePrayerKeys = isChristian
    ? ["baaker", "third", "sixth", "ninth", "vespers", "compline"]
    : PRAYER_ORDER;
  const activePrayerLabels: Record<string, string> = isChristian
    ? {
        baaker: "صلاة باكر",
        third: "الساعة الثالثة",
        sixth: "الساعة السادسة",
        ninth: "الساعة التاسعة",
        vespers: "صلاة الغروب",
        compline: "صلاة النوم",
      }
    : PRAYER_LABELS;

  const TASBEEH_ITEMS = isChristian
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

  const tapTasbeeh = (id: string, target: number) => {
    setTasbeehCounts((prev) => {
      const cur = prev[id] ?? target;
      return { ...prev, [id]: cur > 0 ? cur - 1 : target };
    });
  };

  const getStatus = (date: string, prayer: string) =>
    logs.find((l) => l.date === date && l.prayer === prayer)?.status || "unlogged";

  const updatePrayerStatus = async (prayer: string, status: string) => {
    setLogs((prev) => {
      const idx = prev.findIndex((l) => l.date === today && l.prayer === prayer);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = { ...copy[idx], status };
        return copy;
      }
      return [...prev, { date: today, prayer, status }];
    });
    await safeMutate("/api/prayers", "POST", {
      action: "log_prayer",
      date: today,
      prayer,
      status,
    });
  };

  // Gentle Prayer Streak (consecutive days with at least 1 logged prayer)
  const prayerStreak = useMemo(() => {
    let streak = 0;
    for (let i = 0; i < 30; i++) {
      const d = addDaysISO(today, -i);
      const anyDone = logs.some(
        (l) => l.date === d && l.status !== "unlogged"
      );
      if (anyDone) streak++;
      else if (i > 0) break;
    }
    return streak;
  }, [logs, today]);

  const last7Days = getLastNDays(7, today);
  const last14Days = getLastNDays(14, today);

  const weeklyPrayerConsistency = useMemo(() => {
    const done = logs.filter(
      (l) => last7Days.includes(l.date) && l.status !== "unlogged"
    ).length;
    return Math.round((done / 35) * 100);
  }, [logs, last7Days]);

  const weeklyQuranTotal = useMemo(() => {
    const otherDays = initialCheckins
      .filter((c) => c.date !== today)
      .reduce((s, c) => s + (c.quranPages || 0), 0);
    return otherDays + quranPages;
  }, [initialCheckins, quranPages, today]);

  const saveAdhkar = async (field: "morningAdhkar" | "eveningAdhkar", val: boolean) => {
    if (field === "morningAdhkar") setMorningAdhkar(val);
    else setEveningAdhkar(val);
    await safeMutate("/api/checkin", "PATCH", { date: today, [field]: val });
  };

  const saveQuran = async () => {
    await safeMutate("/api/checkin", "PATCH", {
      date: today,
      quranPages,
      quranAyahs,
      quranReflection,
    });
    showToast(
      gText(
        gender,
        "تقبل الله منكِ، تم حفظ ورد اليوم",
        "تقبل الله منك، تم حفظ ورد اليوم"
      )
    );
  };

  const handleAddWorship = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newWorshipTitle.trim()) return;
    const res = await fetch("/api/prayers", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "add_worship", title: newWorshipTitle.trim() }),
    });
    if (res.ok) {
      const data = await res.json();
      setWorships((prev) => [...prev, data.worship]);
      setNewWorshipTitle("");
      showToast("تمت إضافة العبادة");
    }
  };

  const toggleWorship = async (id: string) => {
    const exists = completedWorshipIds.includes(id);
    setCompletedWorshipIds((prev) =>
      exists ? prev.filter((x) => x !== id) : [...prev, id]
    );
    await safeMutate("/api/prayers", "POST", {
      action: "toggle_worship",
      worshipId: id,
      date: today,
    });
  };

  const deleteWorship = async (id: string) => {
    setWorships((prev) => prev.filter((w) => w.id !== id));
    await fetch("/api/prayers", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "delete_worship", id }),
    });
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <MoonStar className="w-6 h-6" style={{ color: "var(--sage)" }} />
            <span>السكينة والعبادات</span>
          </h1>
          <p className="text-sm mt-1" style={{ color: "var(--text-secondary)" }}>
            {gText(
              gender,
              "سجلكِ الشخصي بينكِ وبين الله — خطوة هادئة ومستمرة برفق.",
              "سجلك الشخصي بينك وبين الله — خطوة هادئة ومستمرة برفق."
            )}
          </p>
        </div>
        <div
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-2xl text-xs font-medium self-start"
          style={{ backgroundColor: "var(--bg-card)", border: "1px solid var(--border-soft)" }}
        >
          <MapPin className="w-3.5 h-3.5" style={{ color: "var(--sage)" }} />
          <span>مواقيت {city}</span>
        </div>
      </div>

      {/* Stats Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
        <div className="card-surface p-4">
          <p className="text-xs" style={{ color: "var(--text-secondary)" }}>
            استمرارية الصلاة
          </p>
          <p className="text-2xl font-bold mt-1" style={{ color: "var(--sage)" }}>
            {prayerStreak} يوم
          </p>
        </div>
        <div className="card-surface p-4">
          <p className="text-xs" style={{ color: "var(--text-secondary)" }}>
            انتظام الأسبوع
          </p>
          <p className="text-2xl font-bold mt-1">{weeklyPrayerConsistency}%</p>
        </div>
        <div className="card-surface p-4 col-span-2 sm:col-span-1">
          <p className="text-xs" style={{ color: "var(--text-secondary)" }}>
            {isChristian ? "هدف الكتاب المقدس الأسبوعي" : "هدف القرآن الأسبوعي"}
          </p>
          <p className="text-2xl font-bold mt-1" style={{ color: "var(--rose)" }}>
            {weeklyQuranTotal} / {weeklyQuranGoalPages} {isChristian ? "إصحاح" : "صفحة"}
          </p>
        </div>
      </div>

      {/* 5 Prayers */}
      <section className="card-surface p-5 sm:p-6">
        <h2 className="text-base font-bold mb-4">
          {isChristian ? "صلوات اليوم (الأجبية)" : "صلوات اليوم"}
        </h2>
        <div className="space-y-3">
          {activePrayerKeys.map((key) => {
            const current = getStatus(today, key);
            return (
              <div
                key={key}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-2xl border"
                style={{
                  backgroundColor: "var(--bg-page)",
                  borderColor: "var(--border-soft)",
                }}
              >
                <div className="flex items-center justify-between sm:justify-start gap-3">
                  <span className="font-bold text-sm min-w-[5rem]">{activePrayerLabels[key]}</span>
                  {!isChristian && (
                    <span
                      className="text-xs px-2.5 py-1 rounded-full"
                      style={{ backgroundColor: "var(--bg-subtle)", color: "var(--text-secondary)" }}
                    >
                      {prayerTimes[key as PrayerKey]}
                    </span>
                  )}
                </div>
                <div className="grid grid-cols-4 gap-1.5">
                  {STATUS_OPTIONS.map((opt) => {
                    const active = current === opt.id;
                    return (
                      <button
                        key={opt.id}
                        onClick={() => updatePrayerStatus(key, opt.id)}
                        className="px-2.5 py-1.5 rounded-xl text-xs font-medium border soft-transition"
                        style={{
                          backgroundColor: active
                            ? opt.id === "late"
                              ? "var(--bg-rose-soft)"
                              : opt.id === "unlogged"
                              ? "var(--bg-subtle)"
                              : "var(--bg-sage-soft)"
                            : "transparent",
                          borderColor: active
                            ? opt.id === "late"
                              ? "var(--rose)"
                              : opt.id === "unlogged"
                              ? "var(--border-soft)"
                              : "var(--sage)"
                            : "var(--border-soft)",
                          color: active ? "var(--text-primary)" : "var(--text-muted)",
                        }}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Adhkar + Quran Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Adhkar & Custom Worships */}
        <section className="card-surface p-5 sm:p-6 space-y-5">
          <div>
            <h2 className="text-base font-bold mb-3 flex items-center gap-2">
              <Heart className="w-4 h-4" style={{ color: "var(--rose)" }} />
              <span>{isChristian ? "صلوات الصباح والمساء" : "الأذكار اليومية"}</span>
            </h2>
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => saveAdhkar("morningAdhkar", !morningAdhkar)}
                className="p-4 rounded-2xl border text-start soft-transition flex items-center justify-between"
                style={{
                  backgroundColor: morningAdhkar ? "var(--bg-sage-soft)" : "var(--bg-page)",
                  borderColor: morningAdhkar ? "var(--sage)" : "var(--border-soft)",
                }}
              >
                <span className="text-sm font-medium">
                  {isChristian ? "صلاة الشكر والصباح" : "أذكار الصباح"}
                </span>
                {morningAdhkar && <Check className="w-4 h-4" style={{ color: "var(--sage)" }} />}
              </button>
              <button
                onClick={() => saveAdhkar("eveningAdhkar", !eveningAdhkar)}
                className="p-4 rounded-2xl border text-start soft-transition flex items-center justify-between"
                style={{
                  backgroundColor: eveningAdhkar ? "var(--bg-sage-soft)" : "var(--bg-page)",
                  borderColor: eveningAdhkar ? "var(--sage)" : "var(--border-soft)",
                }}
              >
                <span className="text-sm font-medium">
                  {isChristian ? "صلاة النوم والمزامير" : "أذكار المساء"}
                </span>
                {eveningAdhkar && <Check className="w-4 h-4" style={{ color: "var(--sage)" }} />}
              </button>
            </div>
          </div>

          {/* Interactive Tasbeeh Counter */}
          <div>
            <h3 className="text-sm font-bold mb-2.5">
              {isChristian ? "تسابيح وأدعية تفاعلية" : "مسبحة الأذكار التفاعلية"}
            </h3>
            <div className="space-y-2">
              {TASBEEH_ITEMS.map((item) => {
                const rem = tasbeehCounts[item.id] ?? item.target;
                const done = rem === 0;
                return (
                  <div
                    key={item.id}
                    className="flex items-center justify-between p-2.5 px-3.5 rounded-2xl border"
                    style={{
                      backgroundColor: done ? "var(--bg-sage-soft)" : "var(--bg-page)",
                      borderColor: done ? "var(--sage)" : "var(--border-soft)",
                    }}
                  >
                    <span className="text-xs font-medium">{item.text}</span>
                    <button
                      onClick={() => tapTasbeeh(item.id, item.target)}
                      className="w-11 h-11 rounded-full text-xs font-bold border-2 flex items-center justify-center soft-transition shrink-0"
                      style={{
                        backgroundColor: done ? "var(--sage)" : "var(--bg-card)",
                        borderColor: done ? "var(--sage)" : "var(--gold)",
                        color: done ? "#fff" : "var(--text-primary)",
                      }}
                    >
                      {done ? "✓" : rem}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          <div>
            <h3 className="text-sm font-bold mb-2.5 flex items-center gap-2">
              <Sparkles className="w-4 h-4" style={{ color: "var(--sage)" }} />
              <span>عبادات مخصصة</span>
            </h3>
            <form onSubmit={handleAddWorship} className="flex gap-2 mb-3">
              <input
                type="text"
                value={newWorshipTitle}
                onChange={(e) => setNewWorshipTitle(e.target.value)}
                placeholder={gText(
                  gender,
                  "أضيفي عبادة (مثال: صلاة الضحى، صدقة)",
                  "أضف عبادة (مثال: صلاة الضحى، صدقة)"
                )}
                className="flex-1 rounded-2xl px-3.5 py-2 text-sm border outline-none"
                style={{ backgroundColor: "var(--bg-page)", borderColor: "var(--border-soft)" }}
              />
              <button
                type="submit"
                className="p-2.5 rounded-2xl text-white"
                style={{ backgroundColor: "var(--sage)" }}
              >
                <Plus className="w-4 h-4" />
              </button>
            </form>
            <div className="space-y-2">
              {worships.map((w) => {
                const done = completedWorshipIds.includes(w.id);
                return (
                  <div
                    key={w.id}
                    className="flex items-center justify-between p-3 rounded-2xl border"
                    style={{
                      backgroundColor: done ? "var(--bg-sage-soft)" : "var(--bg-page)",
                      borderColor: done ? "var(--sage)" : "var(--border-soft)",
                    }}
                  >
                    <button
                      onClick={() => toggleWorship(w.id)}
                      className="flex items-center gap-2.5 flex-1 text-start text-sm font-medium"
                    >
                      <span
                        className="w-5 h-5 rounded-full flex items-center justify-center border"
                        style={{
                          backgroundColor: done ? "var(--sage)" : "transparent",
                          borderColor: done ? "var(--sage)" : "var(--border-soft)",
                          color: "#fff",
                        }}
                      >
                        {done && <Check className="w-3 h-3" />}
                      </span>
                      <span>{w.title}</span>
                    </button>
                    <button
                      onClick={() => deleteWorship(w.id)}
                      className="p-1 opacity-60 hover:opacity-100"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Quran / Bible Wird & Tadabbur */}
        <section className="card-surface p-5 sm:p-6 space-y-4">
          <h2 className="text-base font-bold flex items-center gap-2">
            <BookOpen className="w-4 h-4" style={{ color: "var(--sage)" }} />
            <span>
              {isChristian
                ? "القراءة في الكتاب المقدس والتأمل الروحي"
                : "ورد القرآن الكريم والتدبر"}
            </span>
          </h2>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs mb-1" style={{ color: "var(--text-secondary)" }}>
                {isChristian ? "عدد الإصحاحات اليوم" : "عدد الصفحات اليوم"}
              </label>
              <input
                type="number"
                min="0"
                value={quranPages}
                onChange={(e) => setQuranPages(Number(e.target.value) || 0)}
                className="w-full rounded-2xl px-4 py-2.5 text-sm border outline-none"
                style={{ backgroundColor: "var(--bg-page)", borderColor: "var(--border-soft)" }}
              />
            </div>
            <div>
              <label className="block text-xs mb-1" style={{ color: "var(--text-secondary)" }}>
                {isChristian ? "عدد الآيات / المزامير" : "عدد الآيات (اختياري)"}
              </label>
              <input
                type="number"
                min="0"
                value={quranAyahs}
                onChange={(e) => setQuranAyahs(Number(e.target.value) || 0)}
                className="w-full rounded-2xl px-4 py-2.5 text-sm border outline-none"
                style={{ backgroundColor: "var(--bg-page)", borderColor: "var(--border-soft)" }}
              />
            </div>
          </div>

          <div>
            <label className="block text-xs mb-1" style={{ color: "var(--text-secondary)" }}>
              {isChristian
                ? "السفر / الإصحاح والتأمل الروحي"
                : "مساحة التدبر والخواطر"}
            </label>
            <textarea
              rows={4}
              value={quranReflection}
              onChange={(e) => setQuranReflection(e.target.value)}
              placeholder={
                isChristian
                  ? "مثال: إنجيل يوحنا الإصحاح 3 — آية لمست قلبك اليوم أو تأمل..."
                  : gText(
                      gender,
                      "آية استوقفتكِ اليوم، أو دعاء قريب إلى قلبكِ...",
                      "آية استوقفتك اليوم، أو دعاء قريب إلى قلبك..."
                    )
              }
              className="w-full rounded-2xl px-4 py-3 text-sm border outline-none"
              style={{ backgroundColor: "var(--bg-page)", borderColor: "var(--border-soft)" }}
            />
          </div>

          <button
            onClick={saveQuran}
            className="w-full py-2.5 rounded-2xl text-sm font-semibold text-white"
            style={{ backgroundColor: "var(--sage)" }}
          >
            {isChristian ? "حفظ القراءة في الكتاب المقدس" : "حفظ ورد اليوم"}
          </button>
        </section>
      </div>

      {/* 14-Day Prayer Calendar Grid */}
      <section className="card-surface p-5 sm:p-6">
        <h2 className="text-base font-bold mb-4">سجل الصلاة (آخر 14 يومًا)</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-center">
            <thead>
              <tr style={{ color: "var(--text-muted)" }}>
                <th className="py-2 text-start">الصلاة</th>
                {last14Days.map((d) => (
                  <th key={d} className="py-2 px-1 font-normal">
                    {d.slice(8)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {activePrayerKeys.map((p) => (
                <tr key={p} className="border-t" style={{ borderColor: "var(--border-soft)" }}>
                  <td className="py-2.5 text-start font-medium">{activePrayerLabels[p]}</td>
                  {last14Days.map((d) => {
                    const st = getStatus(d, p);
                    return (
                      <td key={d} className="py-2 px-1">
                        <span
                          className="inline-block w-4 h-4 rounded-md"
                          style={{
                            backgroundColor:
                              st === "on_time" || st === "completed"
                                ? "var(--sage)"
                                : st === "late"
                                ? "var(--rose)"
                                : "var(--bg-subtle)",
                          }}
                          title={`${d}: ${st}`}
                        />
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
