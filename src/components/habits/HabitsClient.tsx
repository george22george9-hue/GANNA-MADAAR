"use client";

import React, { useState } from "react";
import { Repeat, Plus, Check, Pause, Play, Trash2, Flame } from "lucide-react";
import { ARABIC_DAYS_SHORT, addDaysISO, getLastNDays } from "@/lib/dates";
import { useOffline } from "@/components/providers/OfflineProvider";
import { useToast } from "@/components/providers/ToastProvider";
import { gText } from "@/lib/gender";

interface Habit {
  id: string;
  title: string;
  category: string;
  targetDays: number[];
  targetCount: number;
  isActive: boolean;
}

interface HabitLog {
  habitId: string;
  date: string;
  count: number;
}

export function HabitsClient({
  today,
  gender = "female",
  initialHabits,
  initialLogs,
}: {
  today: string;
  gender?: "female" | "male";
  initialHabits: Habit[];
  initialLogs: HabitLog[];
}) {
  const { safeMutate } = useOffline();
  const { showToast } = useToast();

  const [habits, setHabits] = useState(initialHabits);
  const [logs, setLogs] = useState(initialLogs);

  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("general");
  const [targetCount, setTargetCount] = useState(1);
  const [targetDays, setTargetDays] = useState<number[]>([0, 1, 2, 3, 4, 5, 6]);

  const last30 = getLastNDays(30, today);
  const last7 = getLastNDays(7, today);

  const getLogCount = (habitId: string, date: string) =>
    logs.find((l) => l.habitId === habitId && l.date === date)?.count || 0;

  const getGentleStreak = (habit: Habit) => {
    let streak = 0;
    for (let i = 0; i < 30; i++) {
      const d = addDaysISO(today, -i);
      if (getLogCount(habit.id, d) >= habit.targetCount) streak++;
      else if (i > 0) break;
    }
    return streak;
  };

  const toggleDaySelection = (dayIdx: number) => {
    setTargetDays((prev) =>
      prev.includes(dayIdx) ? prev.filter((d) => d !== dayIdx) : [...prev, dayIdx]
    );
  };

  const handleAddHabit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const res = await fetch("/api/habits", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: title.trim(),
        category,
        targetCount,
        targetDays: targetDays.length > 0 ? targetDays : [0, 1, 2, 3, 4, 5, 6],
      }),
    });
    if (res.ok) {
      const data = await res.json();
      setHabits((prev) => [...prev, data.habit]);
      setTitle("");
      showToast("تمت إضافة العادة بنجاح");
    }
  };

  const toggleHabitToday = async (habit: Habit, date = today) => {
    const cur = getLogCount(habit.id, date);
    const next = cur >= habit.targetCount ? 0 : cur + 1;
    setLogs((prev) => {
      const idx = prev.findIndex((l) => l.habitId === habit.id && l.date === date);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = { ...copy[idx], count: next };
        return copy;
      }
      return [...prev, { habitId: habit.id, date, count: next }];
    });
    await safeMutate("/api/habits", "POST", {
      action: "toggle_log",
      habitId: habit.id,
      date,
      targetCount: habit.targetCount,
    });
  };

  const togglePause = async (habit: Habit) => {
    const next = !habit.isActive;
    setHabits((prev) =>
      prev.map((h) => (h.id === habit.id ? { ...h, isActive: next } : h))
    );
    await safeMutate("/api/habits", "PATCH", { id: habit.id, isActive: next });
    showToast(next ? "تم تفعيل العادة" : "تم إيقاف العادة مؤقتًا");
  };

  const deleteHabit = async (id: string) => {
    setHabits((prev) => prev.filter((h) => h.id !== id));
    await fetch(`/api/habits?id=${id}`, { method: "DELETE" });
  };

  const activeHabits = habits.filter((h) => h.isActive);
  const todayDoneCount = activeHabits.filter(
    (h) => getLogCount(h.id, today) >= h.targetCount
  ).length;
  const todayRate =
    activeHabits.length > 0
      ? Math.round((todayDoneCount / activeHabits.length) * 100)
      : 0;
  const weeklyDoneCount = activeHabits.reduce(
    (sum, h) =>
      sum +
      last7.filter((d) => getLogCount(h.id, d) >= h.targetCount).length,
    0
  );
  const weeklyRate =
    activeHabits.length > 0
      ? Math.min(100, Math.round((weeklyDoneCount / (activeHabits.length * 7)) * 100))
      : 0;

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Repeat className="w-6 h-6" style={{ color: "var(--sage)" }} />
            <span>متتبع العادات</span>
          </h1>
          <p className="text-sm mt-1" style={{ color: "var(--text-secondary)" }}>
            الاستمرارية الهادئة أهم من الكمال — كل يوم فرصة جديدة.
          </p>
        </div>
        <div className="flex flex-wrap gap-2 self-start">
          <div
            className="px-3.5 py-2 rounded-2xl text-xs font-semibold"
            style={{ backgroundColor: "var(--bg-sage-soft)", color: "var(--sage-deep)" }}
          >
            النشطة: {activeHabits.length} • اليوم: {todayDoneCount}/{activeHabits.length} ({todayRate}%)
          </div>
          <div
            className="px-3.5 py-2 rounded-2xl text-xs font-semibold"
            style={{ backgroundColor: "var(--gold-soft)", color: "var(--text-primary)" }}
          >
            الأسبوع: {weeklyRate}%
          </div>
        </div>
      </div>

      {/* Create Habit */}
      <section className="card-surface p-5 sm:p-6 space-y-4">
        <h2 className="text-base font-bold">إضافة عادة جديدة</h2>
        <form onSubmit={handleAddHabit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
            <input
              type="text"
              placeholder="اسم العادة (مثال: قراءة 10 صفحات، المشي 20 دقيقة)"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="sm:col-span-6 rounded-2xl px-4 py-2.5 text-sm border outline-none"
              style={{ backgroundColor: "var(--bg-page)", borderColor: "var(--border-soft)" }}
            />
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="sm:col-span-3 rounded-2xl px-3 py-2.5 text-sm border outline-none"
              style={{ backgroundColor: "var(--bg-page)", borderColor: "var(--border-soft)" }}
            >
              <option value="general">عام</option>
              <option value="faith">عبادة</option>
              <option value="health">صحة</option>
              <option value="study">دراسة</option>
              <option value="growth">تطوير شخصي</option>
            </select>
            <input
              type="number"
              min="1"
              max="20"
              value={targetCount}
              onChange={(e) => setTargetCount(Number(e.target.value) || 1)}
              title="عدد المرات يوميًا"
              className="sm:col-span-1 rounded-2xl px-2 py-2.5 text-sm border outline-none text-center"
              style={{ backgroundColor: "var(--bg-page)", borderColor: "var(--border-soft)" }}
            />
            <button
              type="submit"
              className="sm:col-span-2 py-2.5 rounded-2xl text-sm font-semibold text-white flex items-center justify-center gap-1"
              style={{ backgroundColor: "var(--sage)" }}
            >
              <Plus className="w-4 h-4" />
              <span>إضافة</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs me-2" style={{ color: "var(--text-secondary)" }}>
              الأيام المستهدفة:
            </span>
            {ARABIC_DAYS_SHORT.map((day, idx) => {
              const selected = targetDays.includes(idx);
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => toggleDaySelection(idx)}
                  className="px-2.5 py-1 rounded-xl text-xs border soft-transition"
                  style={{
                    backgroundColor: selected ? "var(--bg-sage-soft)" : "transparent",
                    borderColor: selected ? "var(--sage)" : "var(--border-soft)",
                  }}
                >
                  {day}
                </button>
              );
            })}
          </div>
        </form>
      </section>

      {/* Habits List with 30-day Monthly Calendar Strip */}
      <div className="space-y-4">
        {habits.map((habit) => {
          const todayCount = getLogCount(habit.id, today);
          const doneToday = todayCount >= habit.targetCount;
          const streak = getGentleStreak(habit);

          return (
            <section
              key={habit.id}
              className={`card-surface p-5 space-y-4 ${!habit.isActive ? "opacity-60" : ""}`}
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => toggleHabitToday(habit, today)}
                    className="w-8 h-8 rounded-full border flex items-center justify-center soft-transition"
                    style={{
                      backgroundColor: doneToday ? "var(--sage)" : "transparent",
                      borderColor: doneToday ? "var(--sage)" : "var(--border-soft)",
                      color: "#fff",
                    }}
                  >
                    {doneToday && <Check className="w-4 h-4" />}
                  </button>
                  <div>
                    <h3 className="text-base font-bold">{habit.title}</h3>
                    <p className="text-xs" style={{ color: "var(--text-secondary)" }}>
                      {habit.targetCount > 1 ? `${todayCount} / ${habit.targetCount} اليوم • ` : ""}
                      <span className="inline-flex items-center gap-1">
                        <Flame className="w-3 h-3" style={{ color: "var(--rose)" }} />
                        تقدم متواصل: {streak} يوم
                      </span>
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => togglePause(habit)}
                    className="p-2 rounded-xl border text-xs"
                    style={{ borderColor: "var(--border-soft)" }}
                    title={habit.isActive ? "إيقاف مؤقت" : "تفعيل"}
                  >
                    {habit.isActive ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                  </button>
                  <button
                    onClick={() => deleteHabit(habit.id)}
                    className="p-2 rounded-xl border text-xs"
                    style={{ borderColor: "var(--border-soft)", color: "var(--rose)" }}
                    title="حذف"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* 30-Day Monthly Calendar Grid */}
              <div className="flex flex-wrap gap-1.5">
                {last30.map((d) => {
                  const done = getLogCount(habit.id, d) >= habit.targetCount;
                  return (
                    <button
                      key={d}
                      onClick={() => toggleHabitToday(habit, d)}
                      title={d}
                      className="w-6 h-6 rounded-lg text-[10px] font-medium flex items-center justify-center border soft-transition"
                      style={{
                        backgroundColor: done ? "var(--sage)" : "var(--bg-page)",
                        borderColor: done ? "var(--sage)" : "var(--border-soft)",
                        color: done ? "#fff" : "var(--text-muted)",
                      }}
                    >
                      {d.slice(8)}
                    </button>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
