"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import {
  Droplets,
  Moon,
  Dumbbell,
  BookOpen,
  Check,
  Plus,
  Trash2,
  Sparkles,
  ChevronLeft,
  Target,
} from "lucide-react";
import { ProgressRing } from "@/components/ui/ProgressRing";
import { useOffline } from "@/components/providers/OfflineProvider";
import { useToast } from "@/components/providers/ToastProvider";
import { getGreetingArabic } from "@/lib/dates";
import { getProfileConfig } from "@/lib/profile-config";
import { PRAYER_LABELS, type PrayerKey } from "@/lib/prayer-times";
import type { DashboardSectionPref } from "@/db/schema";

interface DashboardProps {
  user: {
    name: string;
    religion: "muslim" | "christian";
    gender: "female" | "male";
    waterGoalCups: number;
    weeklyStudyGoalHours: number;
  };
  today: string;
  hijriDate: string;
  gregorianDate: string;
  initialCheckin: {
    todaysFocus: string | null;
    waterCups: number;
    sleepHours: number | null;
  } | null;
  initialPrayers: { prayer: string; status: string }[];
  prayerTimes: {
    formatted: Record<PrayerKey, string>;
    nextPrayer: { key: PrayerKey; time: string } | null;
  };
  initialTasks: {
    id: string;
    title: string;
    completed: boolean;
    category: string;
    priority: string;
  }[];
  habits: { id: string; title: string; targetCount: number }[];
  initialHabitLogs: { habitId: string; count: number }[];
  studyMinutesToday: number;
  todayWorkout: { splitName: string; durationMinutes: number; isRestDay: boolean } | null;
  todaySplit: { title: string; isRestDay: boolean } | null;
  sections: DashboardSectionPref[];
}

export function DashboardClient({
  user,
  today,
  hijriDate,
  gregorianDate,
  initialCheckin,
  initialPrayers,
  prayerTimes,
  initialTasks,
  habits,
  initialHabitLogs,
  studyMinutesToday,
  todayWorkout,
  todaySplit,
  sections,
}: DashboardProps) {
  const { safeMutate } = useOffline();
  const { showToast } = useToast();

  const cfg = getProfileConfig(user.religion, user.gender);
  const greeting = getGreetingArabic(new Date().getHours(), user.gender);
  const isChristian = cfg.isChristian;
  const activePrayerKeys = cfg.prayers.map((p) => p.key);
  const activePrayerLabels: Record<string, string> = Object.fromEntries(
    cfg.prayers.map((p) => [p.key, p.label])
  );
  const isVisible = (id: string) =>
    sections.find((s) => s.id === id)?.visible ?? true;

  const [focus, setFocus] = useState(initialCheckin?.todaysFocus || "");
  const [focusSaved, setFocusSaved] = useState(false);
  const [waterCups, setWaterCups] = useState(initialCheckin?.waterCups ?? 0);
  const [sleepHours, setSleepHours] = useState(
    initialCheckin?.sleepHours?.toString() || ""
  );

  const [prayerMap, setPrayerMap] = useState<Record<string, string>>(() => {
    const map: Record<string, string> = {};
    for (const p of initialPrayers) map[p.prayer] = p.status;
    return map;
  });

  const [tasksList, setTasksList] = useState(initialTasks);
  const [newTaskTitle, setNewTaskTitle] = useState("");

  const [habitCounts, setHabitCounts] = useState<Record<string, number>>(() => {
    const map: Record<string, number> = {};
    for (const l of initialHabitLogs) map[l.habitId] = l.count;
    return map;
  });

  // Daily Progress Ring calculation
  const dailyProgress = useMemo(() => {
    let totalWeight = 0;
    let earned = 0;

    // Prayers
    totalWeight += activePrayerKeys.length;
    for (const p of activePrayerKeys) {
      const st = prayerMap[p];
      if (st === "on_time" || st === "completed" || st === "late") earned += 1;
    }

    // Habits
    if (habits.length > 0) {
      totalWeight += habits.length;
      for (const h of habits) {
        if ((habitCounts[h.id] || 0) >= h.targetCount) earned += 1;
      }
    }

    // Tasks
    if (tasksList.length > 0) {
      totalWeight += tasksList.length;
      earned += tasksList.filter((t) => t.completed).length;
    }

    // Water
    totalWeight += 1;
    earned += Math.min(1, waterCups / Math.max(1, user.waterGoalCups));

    return totalWeight > 0 ? Math.round((earned / totalWeight) * 100) : 0;
  }, [prayerMap, habits, habitCounts, tasksList, waterCups, user.waterGoalCups]);

  const handleSaveFocus = async () => {
    await safeMutate("/api/checkin", "PATCH", { date: today, todaysFocus: focus });
    setFocusSaved(true);
    setTimeout(() => setFocusSaved(false), 1800);
  };

  const handleWaterChange = async (delta: number) => {
    const next = Math.max(0, waterCups + delta);
    setWaterCups(next);
    await safeMutate("/api/checkin", "PATCH", { date: today, waterCups: next });
  };

  const handleSleepSave = async () => {
    const num = parseFloat(sleepHours);
    if (isNaN(num) || num < 0 || num > 24) return;
    await safeMutate("/api/checkin", "PATCH", { date: today, sleepHours: num });
    showToast("تم حفظ ساعات النوم");
  };

  const cyclePrayer = async (key: string) => {
    const current = prayerMap[key] || "unlogged";
    const order = ["unlogged", "on_time", "completed", "late"];
    const next = order[(order.indexOf(current) + 1) % order.length];
    setPrayerMap((prev) => ({ ...prev, [key]: next }));
    await safeMutate("/api/prayers", "POST", {
      action: "log_prayer",
      date: today,
      prayer: key,
      status: next,
    });
  };

  const toggleHabit = async (habitId: string, targetCount: number) => {
    const cur = habitCounts[habitId] || 0;
    const next = cur >= targetCount ? 0 : cur + 1;
    setHabitCounts((prev) => ({ ...prev, [habitId]: next }));
    await safeMutate("/api/habits", "POST", {
      action: "toggle_log",
      habitId,
      date: today,
      targetCount,
    });
  };

  const handleAddTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    const title = newTaskTitle.trim();
    setNewTaskTitle("");
    const tempId = "temp-" + Date.now();
    setTasksList((prev) => [
      ...prev,
      { id: tempId, title, completed: false, category: "personal", priority: "medium" },
    ]);
    const res = await safeMutate("/api/tasks", "POST", {
      title,
      dueDate: today,
      category: "personal",
    });
    if (res && res.ok) {
      const data = await res.json();
      setTasksList((prev) =>
        prev.map((t) => (t.id === tempId ? data.task : t))
      );
    }
  };

  const toggleTask = async (id: string, completed: boolean) => {
    setTasksList((prev) =>
      prev.map((t) => (t.id === id ? { ...t, completed: !completed } : t))
    );
    await safeMutate("/api/tasks", "PATCH", { id, completed: !completed });
  };

  const deleteTask = async (id: string) => {
    setTasksList((prev) => prev.filter((t) => t.id !== id));
    await fetch(`/api/tasks?id=${id}`, { method: "DELETE" });
  };

  const prayersDoneCount = activePrayerKeys.filter((p) => {
    const s = prayerMap[p];
    return s === "on_time" || s === "completed" || s === "late";
  }).length;

  const balanceAxes = useMemo(() => {
    const faithPct = Math.round((prayersDoneCount / Math.max(1, activePrayerKeys.length)) * 100);
    const waterPct = Math.min(100, Math.round((waterCups / Math.max(1, user.waterGoalCups)) * 100));
    const studyPct = Math.min(
      100,
      tasksList.length > 0
        ? Math.round((tasksList.filter((t) => t.completed).length / tasksList.length) * 100)
        : studyMinutesToday > 0
        ? 100
        : 0
    );
    const habitsPct =
      habits.length > 0
        ? Math.round(
            (habits.filter((h) => (habitCounts[h.id] || 0) >= h.targetCount).length /
              habits.length) *
              100
          )
        : 0;

    return [
      { label: isChristian ? "الروحانيات" : "العبادات", pct: faithPct, color: "var(--gold)" },
      { label: "الصحة", pct: waterPct, color: "var(--sage)" },
      { label: "الدراسة", pct: studyPct, color: "var(--rose)" },
      { label: "العادات", pct: habitsPct, color: "var(--sage-deep)" },
    ];
  }, [prayersDoneCount, activePrayerKeys.length, isChristian, waterCups, user.waterGoalCups, tasksList, studyMinutesToday, habits, habitCounts]);

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header Greeting, Daily Progress Ring & Life Balance Meter */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 card-surface p-6 sm:p-7 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium" style={{ color: "var(--text-secondary)" }}>
              {!isChristian && hijriDate && (
                <>
                  <span
                    className="px-3 py-1 rounded-full font-semibold"
                    style={{ backgroundColor: "var(--bg-sage-soft)", color: "var(--sage-deep)" }}
                  >
                    {hijriDate}
                  </span>
                  <span>•</span>
                </>
              )}
              <span>{gregorianDate}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold" style={{ color: "var(--text-primary)" }}>
              {greeting.title}، {user.name}
            </h1>
            <p className="text-sm max-w-xl leading-relaxed" style={{ color: "var(--text-secondary)" }}>
              {greeting.message}
            </p>
          </div>

          <div className="flex items-center gap-4 self-center sm:self-auto">
            <ProgressRing
              percent={dailyProgress}
              size={124}
              strokeWidth={10}
              label="إنجاز اليوم"
            />
          </div>
        </div>

        <div className="lg:col-span-5 card-surface p-6 flex flex-col justify-center space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold">ميزان التوازن اليومي</h2>
            <span
              className="text-xs px-2.5 py-0.5 rounded-full font-semibold"
              style={{ backgroundColor: "var(--gold-soft)", color: "var(--text-primary)" }}
            >
              {dailyProgress}% متوازن
            </span>
          </div>
          <div className="space-y-2.5">
            {balanceAxes.map((axis) => (
              <div key={axis.label} className="grid grid-cols-12 items-center gap-2 text-xs">
                <span className="col-span-3 font-semibold" style={{ color: "var(--text-secondary)" }}>
                  {axis.label}
                </span>
                <div
                  className="col-span-7 h-2.5 rounded-full overflow-hidden"
                  style={{ backgroundColor: "var(--bg-subtle)" }}
                >
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{ width: `${Math.max(4, axis.pct)}%`, backgroundColor: axis.color }}
                  />
                </div>
                <span className="col-span-2 text-end font-bold">{axis.pct}%</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Today's Focus */}
      {isVisible("focus") && (
        <section className="card-surface p-5 sm:p-6">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Target className="w-4 h-4" style={{ color: "var(--rose)" }} />
              <h2 className="text-base font-bold">تركيز اليوم</h2>
            </div>
            {focusSaved && (
              <span className="text-xs font-medium" style={{ color: "var(--sage)" }}>
                تم الحفظ ✓
              </span>
            )}
          </div>
          <div className="flex gap-2">
            <input
              type="text"
              value={focus}
              onChange={(e) => setFocus(e.target.value)}
              onBlur={handleSaveFocus}
              placeholder={cfg.t(
                "ما أهم شيء واحد يهمكِ إنجازه اليوم بهدوء؟",
                "ما أهم شيء واحد يهمك إنجازه اليوم بهدوء؟"
              )}
              className="flex-1 rounded-2xl px-4 py-2.5 text-sm border outline-none"
              style={{
                backgroundColor: "var(--bg-page)",
                borderColor: "var(--border-soft)",
              }}
            />
            <button
              onClick={handleSaveFocus}
              className="px-4 py-2.5 rounded-2xl text-xs font-semibold text-white shrink-0"
              style={{ backgroundColor: "var(--sage)" }}
            >
              حفظ
            </button>
          </div>
        </section>
      )}

      {/* Summary Grid: Prayer, Health, Study */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Prayer Summary */}
        {isVisible("prayer") && (
          <section className="card-surface p-5 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-base font-bold">الصلاة</h2>
                <Link
                  href="/spiritual"
                  className="text-xs flex items-center gap-0.5 hover:underline"
                  style={{ color: "var(--sage)" }}
                >
                  <span>التفاصيل</span>
                  <ChevronLeft className="w-3.5 h-3.5" />
                </Link>
              </div>
              {!isChristian && prayerTimes.nextPrayer && (
                <p className="text-xs mb-3" style={{ color: "var(--text-secondary)" }}>
                  الصلاة القادمة:{" "}
                  <strong style={{ color: "var(--text-primary)" }}>
                    {PRAYER_LABELS[prayerTimes.nextPrayer.key]}
                  </strong>{" "}
                  ({prayerTimes.nextPrayer.time})
                </p>
              )}
              <div className={`grid gap-1.5 ${isChristian ? "grid-cols-4 sm:grid-cols-7" : "grid-cols-5"}`}>
                {activePrayerKeys.map((key) => {
                  const status = prayerMap[key] || "unlogged";
                  const done = status !== "unlogged";
                  return (
                    <button
                      key={key}
                      onClick={() => cyclePrayer(key)}
                      title={cfg.t("اضغطي لتسجيل الحالة", "اضغط لتسجيل الحالة")}
                      className="flex flex-col items-center py-2 px-1 rounded-2xl border text-[11px] font-medium soft-transition"
                      style={{
                        backgroundColor: done
                          ? status === "late"
                            ? "var(--bg-rose-soft)"
                            : "var(--bg-sage-soft)"
                          : "var(--bg-page)",
                        borderColor: done
                          ? status === "late"
                            ? "var(--rose)"
                            : "var(--sage)"
                          : "var(--border-soft)",
                      }}
                    >
                      <span>{activePrayerLabels[key]}</span>
                      <span className="text-[10px] mt-1" style={{ color: "var(--text-muted)" }}>
                        {status === "on_time"
                          ? "بوقتها"
                          : status === "completed"
                          ? "تمت"
                          : status === "late"
                          ? isChristian
                            ? "متأخرة"
                            : "قضاء"
                          : !isChristian
                          ? prayerTimes.formatted[key as PrayerKey]
                          : "—"}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
            <p className="text-[11px] mt-3" style={{ color: "var(--text-muted)" }}>
              {prayersDoneCount} من {activePrayerKeys.length} صلوات مسجلة اليوم
            </p>
          </section>
        )}

        {/* Health & Gym Summary */}
        {isVisible("health") && (
          <section className="card-surface p-5 flex flex-col justify-between space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold">الصحة والجيم</h2>
              <Link
                href="/health"
                className="text-xs flex items-center gap-0.5 hover:underline"
                style={{ color: "var(--sage)" }}
              >
                <span>التفاصيل</span>
                <ChevronLeft className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="flex items-center justify-between p-3 rounded-2xl" style={{ backgroundColor: "var(--bg-page)" }}>
              <div className="flex items-center gap-2">
                <Droplets className="w-4 h-4" style={{ color: "var(--sage)" }} />
                <span className="text-xs font-medium">
                  الماء: {waterCups} / {user.waterGoalCups} أكواب
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => handleWaterChange(-1)}
                  className="w-7 h-7 rounded-xl border text-sm font-bold"
                  style={{ borderColor: "var(--border-soft)" }}
                >
                  -
                </button>
                <button
                  onClick={() => handleWaterChange(1)}
                  className="w-7 h-7 rounded-xl text-white text-sm font-bold"
                  style={{ backgroundColor: "var(--sage)" }}
                >
                  +
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5 text-xs">
              <div className="p-3 rounded-2xl" style={{ backgroundColor: "var(--bg-page)" }}>
                <div className="flex items-center gap-1.5 mb-1" style={{ color: "var(--text-secondary)" }}>
                  <Moon className="w-3.5 h-3.5" />
                  <span>النوم (ساعات)</span>
                </div>
                <div className="flex items-center gap-1">
                  <input
                    type="number"
                    step="0.5"
                    min="0"
                    max="24"
                    value={sleepHours}
                    onChange={(e) => setSleepHours(e.target.value)}
                    onBlur={handleSleepSave}
                    placeholder="7.5"
                    className="w-14 bg-transparent font-bold outline-none"
                  />
                  <button
                    onClick={handleSleepSave}
                    className="text-[10px] underline"
                    style={{ color: "var(--sage)" }}
                  >
                    حفظ
                  </button>
                </div>
              </div>

              <div className="p-3 rounded-2xl" style={{ backgroundColor: "var(--bg-page)" }}>
                <div className="flex items-center gap-1.5 mb-1" style={{ color: "var(--text-secondary)" }}>
                  <Dumbbell className="w-3.5 h-3.5" />
                  <span>تمرين اليوم</span>
                </div>
                <p className="font-semibold truncate">
                  {todayWorkout
                    ? todayWorkout.splitName
                    : todaySplit
                    ? todaySplit.title
                    : "نشاط خفيف"}
                </p>
              </div>
            </div>
          </section>
        )}

        {/* Study & Productivity Summary */}
        {isVisible("study") && (
          <section className="card-surface p-5 flex flex-col justify-between space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold">الدراسة والإنتاجية</h2>
              <Link
                href="/study"
                className="text-xs flex items-center gap-0.5 hover:underline"
                style={{ color: "var(--sage)" }}
              >
                <span>الدراسة</span>
                <ChevronLeft className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="p-4 rounded-2xl flex items-center justify-between" style={{ backgroundColor: "var(--bg-sage-soft)" }}>
              <div>
                <p className="text-xs" style={{ color: "var(--text-secondary)" }}>
                  وقت الدراسة اليوم
                </p>
                <p className="text-xl font-bold mt-0.5">
                  {(studyMinutesToday / 60).toFixed(1)} ساعة
                </p>
              </div>
              <BookOpen className="w-7 h-7 opacity-80" style={{ color: "var(--sage)" }} />
            </div>

            <div className="flex items-center justify-between text-xs" style={{ color: "var(--text-secondary)" }}>
              <span>مهام اليوم المنجزة</span>
              <span className="font-bold" style={{ color: "var(--text-primary)" }}>
                {tasksList.filter((t) => t.completed).length} / {tasksList.length}
              </span>
            </div>
          </section>
        )}
      </div>

      {/* Bottom Two Columns: Daily Habits & Today's Tasks */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {isVisible("habits") && (
          <section className="card-surface p-5 sm:p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4" style={{ color: "var(--sage)" }} />
                <h2 className="text-base font-bold">العادات اليومية</h2>
                {habits.length > 0 && (
                  <span
                    className="text-[11px] px-2 py-0.5 rounded-full font-semibold"
                    style={{ backgroundColor: "var(--bg-sage-soft)", color: "var(--sage-deep)" }}
                  >
                    {habits.filter((h) => (habitCounts[h.id] || 0) >= h.targetCount).length}/{habits.length}
                  </span>
                )}
              </div>
              <Link
                href="/habits"
                className="text-xs font-semibold hover:underline"
                style={{ color: "var(--sage-deep)" }}
              >
                إدارة العادات
              </Link>
            </div>

            {habits.length === 0 ? (
              <div className="py-6 text-center space-y-3">
                <p className="text-sm" style={{ color: "var(--text-secondary)" }}>
                  {cfg.t(
                    "لم تضيفي عادات يومية بعد.",
                    "لم تضف عادات يومية بعد."
                  )}
                </p>
                <Link
                  href="/habits"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-2xl text-xs font-bold text-white"
                  style={{ backgroundColor: "var(--sage)" }}
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{cfg.t("أضيفي أول عادة", "أضف أول عادة")}</span>
                </Link>
              </div>
            ) : (
              <div className="space-y-2.5">
                {habits.map((h) => {
                  const count = habitCounts[h.id] || 0;
                  const done = count >= h.targetCount;
                  return (
                    <button
                      key={h.id}
                      onClick={() => toggleHabit(h.id, h.targetCount)}
                      className="w-full flex items-center justify-between p-3.5 rounded-2xl border soft-transition text-start"
                      style={{
                        backgroundColor: done ? "var(--bg-sage-soft)" : "var(--bg-page)",
                        borderColor: done ? "var(--sage)" : "var(--border-soft)",
                      }}
                    >
                      <div className="flex items-center gap-3">
                        <span
                          className="w-6 h-6 rounded-full flex items-center justify-center border"
                          style={{
                            backgroundColor: done ? "var(--sage)" : "transparent",
                            borderColor: done ? "var(--sage)" : "var(--border-soft)",
                            color: "#fff",
                          }}
                        >
                          {done && <Check className="w-3.5 h-3.5" />}
                        </span>
                        <span className={`text-sm font-medium ${done ? "line-through opacity-75" : ""}`}>
                          {h.title}
                        </span>
                      </div>
                      {h.targetCount > 1 && (
                        <span className="text-xs" style={{ color: "var(--text-secondary)" }}>
                          {count} / {h.targetCount}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {isVisible("tasks") && (
          <section className="card-surface p-5 sm:p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-bold">قائمة مهام اليوم</h2>
              <Link
                href="/calendar"
                className="text-xs hover:underline"
                style={{ color: "var(--sage)" }}
              >
                عرض التقويم
              </Link>
            </div>

            <form onSubmit={handleAddTask} className="flex gap-2 mb-4">
              <input
                type="text"
                value={newTaskTitle}
                onChange={(e) => setNewTaskTitle(e.target.value)}
                placeholder={cfg.t("أضيفي مهمة لليوم...", "أضف مهمة لليوم...")}
                className="flex-1 rounded-2xl px-4 py-2.5 text-sm border outline-none"
                style={{
                  backgroundColor: "var(--bg-page)",
                  borderColor: "var(--border-soft)",
                }}
              />
              <button
                type="submit"
                className="p-2.5 rounded-2xl text-white shrink-0"
                style={{ backgroundColor: "var(--sage)" }}
                aria-label="إضافة مهمة"
              >
                <Plus className="w-4 h-4" />
              </button>
            </form>

            {tasksList.length === 0 ? (
              <p className="text-sm py-6 text-center" style={{ color: "var(--text-muted)" }}>
                {cfg.t(
                  "لا توجد مهام مسجلة لليوم. استمتعي بيوم خفيف أو أضيفي مهمة جديدة.",
                  "لا توجد مهام مسجلة لليوم. استمتع بيوم خفيف أو أضف مهمة جديدة."
                )}
              </p>
            ) : (
              <div className="space-y-2">
                {tasksList.map((task) => (
                  <div
                    key={task.id}
                    className="flex items-center justify-between p-3 rounded-2xl border soft-transition"
                    style={{
                      backgroundColor: "var(--bg-page)",
                      borderColor: "var(--border-soft)",
                    }}
                  >
                    <button
                      onClick={() => toggleTask(task.id, task.completed)}
                      className="flex items-center gap-3 text-start flex-1 min-w-0"
                    >
                      <span
                        className="w-5 h-5 rounded-lg flex items-center justify-center border shrink-0"
                        style={{
                          backgroundColor: task.completed ? "var(--sage)" : "transparent",
                          borderColor: task.completed ? "var(--sage)" : "var(--border-soft)",
                          color: "#fff",
                        }}
                      >
                        {task.completed && <Check className="w-3 h-3" />}
                      </span>
                      <span
                        className={`text-sm truncate ${
                          task.completed ? "line-through opacity-60" : ""
                        }`}
                      >
                        {task.title}
                      </span>
                    </button>
                    <button
                      onClick={() => deleteTask(task.id)}
                      className="p-1.5 rounded-xl hover:opacity-75 shrink-0"
                      style={{ color: "var(--text-muted)" }}
                      aria-label="حذف"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}
      </div>
    </div>
  );
}
