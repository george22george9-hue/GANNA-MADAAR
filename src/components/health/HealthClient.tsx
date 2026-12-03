"use client";

import React, { useState } from "react";
import {
  Dumbbell,
  Droplets,
  Utensils,
  Plus,
  Trash2,
  Moon,
  Footprints,
  Smile,
} from "lucide-react";
import { ARABIC_DAYS_SHORT } from "@/lib/dates";
import { useOffline } from "@/components/providers/OfflineProvider";
import { useToast } from "@/components/providers/ToastProvider";
import { gText } from "@/lib/gender";
import type { WorkoutExercise } from "@/db/schema";

interface HealthProps {
  today: string;
  gender?: "female" | "male";
  waterGoalCups: number;
  trackMacrosInitial: boolean;
  initialWorkouts: {
    id: string;
    date: string;
    splitName: string;
    durationMinutes: number;
    isRestDay: boolean;
    exercises: WorkoutExercise[];
  }[];
  initialSplits: { id: string; dayOfWeek: number; title: string; isRestDay: boolean }[];
  initialMeals: {
    id: string;
    mealType: string;
    title: string;
    protein: number | null;
    calories: number | null;
    isPlanned: boolean;
  }[];
  initialMeasurements: {
    id: string;
    date: string;
    waist: number | null;
    hips: number | null;
    chest: number | null;
  }[];
  initialCheckins: {
    date: string;
    waterCups: number;
    sleepHours: number | null;
    steps: number;
    weight: number | null;
    mood: number | null;
    energy: number | null;
  }[];
}

export function HealthClient({
  today,
  gender = "female",
  waterGoalCups,
  trackMacrosInitial,
  initialWorkouts,
  initialSplits,
  initialMeals,
  initialMeasurements,
  initialCheckins,
}: HealthProps) {
  const { safeMutate } = useOffline();
  const { showToast } = useToast();

  const [tab, setTab] = useState<"gym" | "health" | "nutrition">("gym");
  const [trackMacros, setTrackMacros] = useState(trackMacrosInitial);

  // Gym state
  const [workoutsList, setWorkoutsList] = useState(initialWorkouts);
  const [splits, setSplits] = useState(initialSplits);
  const [splitName, setSplitName] = useState("Upper Body");
  const [duration, setDuration] = useState(45);
  const [isRestDay, setIsRestDay] = useState(false);
  const [exercises, setExercises] = useState<WorkoutExercise[]>([
    { name: "", sets: 3, reps: 12, weight: 0 },
  ]);

  // Health state
  const todayCheckin = initialCheckins.find((c) => c.date === today);
  const [waterCups, setWaterCups] = useState(todayCheckin?.waterCups ?? 0);
  const [sleepHours, setSleepHours] = useState(todayCheckin?.sleepHours?.toString() || "");
  const [steps, setSteps] = useState(todayCheckin?.steps?.toString() || "0");
  const [mood, setMood] = useState(todayCheckin?.mood ?? 4);
  const [energy, setEnergy] = useState(todayCheckin?.energy ?? 4);
  const [weight, setWeight] = useState(todayCheckin?.weight?.toString() || "");
  const [measurements, setMeasurements] = useState(initialMeasurements);
  const [waist, setWaist] = useState("");
  const [hips, setHips] = useState("");

  // Nutrition state
  const [mealsList, setMealsList] = useState(initialMeals);
  const [mealType, setMealType] = useState("breakfast");
  const [mealTitle, setMealTitle] = useState("");
  const [protein, setProtein] = useState("");
  const [calories, setCalories] = useState("");
  const [isPlanned, setIsPlanned] = useState(false);

  const handleLogWorkout = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanExercises = isRestDay
      ? []
      : exercises.filter((ex) => ex.name.trim().length > 0);
    const res = await fetch("/api/health", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "log_workout",
        date: today,
        splitName: isRestDay ? "يوم راحة وتعافي" : splitName,
        durationMinutes: isRestDay ? 0 : duration,
        isRestDay,
        exercises: cleanExercises,
      }),
    });
    if (res.ok) {
      const data = await res.json();
      setWorkoutsList((prev) => [data.workout, ...prev]);
      setExercises([{ name: "", sets: 3, reps: 12, weight: 0 }]);
      showToast("تم تسجيل التمرين بنجاح 💪");
    }
  };

  const handleDeleteWorkout = async (id: string) => {
    setWorkoutsList((prev) => prev.filter((w) => w.id !== id));
    await fetch(`/api/health?type=workout&id=${id}`, { method: "DELETE" });
  };

  const handleSplitChange = async (dayOfWeek: number, title: string, rest: boolean) => {
    setSplits((prev) => {
      const idx = prev.findIndex((s) => s.dayOfWeek === dayOfWeek);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = { ...copy[idx], title, isRestDay: rest };
        return copy;
      }
      return [...prev, { id: "s-" + dayOfWeek, dayOfWeek, title, isRestDay: rest }];
    });
    await safeMutate("/api/health", "POST", {
      action: "update_split",
      dayOfWeek,
      title,
      isRestDay: rest,
    });
  };

  const saveHealthMetrics = async () => {
    await safeMutate("/api/checkin", "PATCH", {
      date: today,
      waterCups,
      sleepHours: sleepHours ? parseFloat(sleepHours) : undefined,
      steps: parseInt(steps, 10) || 0,
      mood,
      energy,
      weight: weight ? parseFloat(weight) : undefined,
    });
    showToast("تم حفظ بياناتكِ الصحية");
  };

  const handleAddMeasurement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!waist && !hips) return;
    const res = await fetch("/api/health", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "add_measurement",
        date: today,
        waist: waist ? parseFloat(waist) : null,
        hips: hips ? parseFloat(hips) : null,
      }),
    });
    if (res.ok) {
      const data = await res.json();
      setMeasurements((prev) => [data.measurement, ...prev]);
      setWaist("");
      setHips("");
      showToast("تم حفظ القياسات");
    }
  };

  const handleAddMeal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!mealTitle.trim()) return;
    const res = await fetch("/api/health", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "add_meal",
        date: today,
        mealType,
        title: mealTitle.trim(),
        protein: protein ? parseInt(protein, 10) : null,
        calories: calories ? parseInt(calories, 10) : null,
        isPlanned,
      }),
    });
    if (res.ok) {
      const data = await res.json();
      setMealsList((prev) => [...prev, data.meal]);
      setMealTitle("");
      setProtein("");
      setCalories("");
      showToast("تمت إضافة الوجبة");
    }
  };

  const handleDeleteMeal = async (id: string) => {
    setMealsList((prev) => prev.filter((m) => m.id !== id));
    await fetch(`/api/health?type=meal&id=${id}`, { method: "DELETE" });
  };

  const toggleMacroTracking = async () => {
    const next = !trackMacros;
    setTrackMacros(next);
    await safeMutate("/api/settings", "PATCH", { trackNutritionMacros: next });
  };

  const MEAL_LABELS: Record<string, string> = {
    breakfast: "فطور",
    lunch: "غداء",
    dinner: "عشاء",
    snack: "سناك",
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold">الصحة واللياقة والتغذية</h1>
        <p className="text-sm mt-1" style={{ color: "var(--text-secondary)" }}>
          {gText(
            gender,
            "العناية بجسدكِ مصدر قوة وراحة، دون ضغط أو مبالغة.",
            "العناية بجسدك مصدر قوة وراحة، دون ضغط أو مبالغة."
          )}
        </p>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {[
          { id: "gym" as const, label: "اللياقة والجيم", icon: Dumbbell },
          { id: "health" as const, label: "الصحة اليومية", icon: Droplets },
          { id: "nutrition" as const, label: "التغذية والوجبات", icon: Utensils },
        ].map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className="flex items-center gap-2 px-4 py-2.5 rounded-2xl text-sm font-medium border soft-transition shrink-0"
              style={{
                backgroundColor: active ? "var(--bg-sage-soft)" : "var(--bg-card)",
                borderColor: active ? "var(--sage)" : "var(--border-soft)",
              }}
            >
              <Icon className="w-4 h-4" style={{ color: active ? "var(--sage)" : undefined }} />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {tab === "gym" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Log Workout */}
          <section className="card-surface p-5 sm:p-6 space-y-4">
            <h2 className="text-base font-bold">تسجيل تمرين اليوم</h2>
            <form onSubmit={handleLogWorkout} className="space-y-4">
              <div className="flex items-center gap-3">
                <label className="flex items-center gap-2 text-xs font-medium cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isRestDay}
                    onChange={(e) => setIsRestDay(e.target.checked)}
                    className="rounded"
                  />
                  <span>اليوم يوم راحة (Rest Day)</span>
                </label>
              </div>

              {!isRestDay && (
                <>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs mb-1" style={{ color: "var(--text-secondary)" }}>
                        اسم التمرين / Split
                      </label>
                      <input
                        type="text"
                        value={splitName}
                        onChange={(e) => setSplitName(e.target.value)}
                        className="w-full rounded-2xl px-3.5 py-2 text-sm border outline-none"
                        style={{ backgroundColor: "var(--bg-page)", borderColor: "var(--border-soft)" }}
                      />
                    </div>
                    <div>
                      <label className="block text-xs mb-1" style={{ color: "var(--text-secondary)" }}>
                        المدة (دقيقة)
                      </label>
                      <input
                        type="number"
                        value={duration}
                        onChange={(e) => setDuration(Number(e.target.value) || 0)}
                        className="w-full rounded-2xl px-3.5 py-2 text-sm border outline-none"
                        style={{ backgroundColor: "var(--bg-page)", borderColor: "var(--border-soft)" }}
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-medium" style={{ color: "var(--text-secondary)" }}>
                        التمارين (Sets / Reps / Weight)
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setExercises((prev) => [
                            ...prev,
                            { name: "", sets: 3, reps: 12, weight: 0 },
                          ])
                        }
                        className="text-xs flex items-center gap-1"
                        style={{ color: "var(--sage)" }}
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>تمرين آخر</span>
                      </button>
                    </div>
                    {exercises.map((ex, i) => (
                      <div key={i} className="grid grid-cols-12 gap-1.5">
                        <input
                          type="text"
                          placeholder="اسم التمرين"
                          value={ex.name}
                          onChange={(e) => {
                            const copy = [...exercises];
                            copy[i].name = e.target.value;
                            setExercises(copy);
                          }}
                          className="col-span-6 rounded-xl px-3 py-2 text-xs border outline-none"
                          style={{ backgroundColor: "var(--bg-page)", borderColor: "var(--border-soft)" }}
                        />
                        <input
                          type="number"
                          placeholder="Sets"
                          value={ex.sets}
                          onChange={(e) => {
                            const copy = [...exercises];
                            copy[i].sets = Number(e.target.value) || 0;
                            setExercises(copy);
                          }}
                          className="col-span-2 rounded-xl px-2 py-2 text-xs border outline-none text-center"
                          style={{ backgroundColor: "var(--bg-page)", borderColor: "var(--border-soft)" }}
                        />
                        <input
                          type="number"
                          placeholder="Reps"
                          value={ex.reps}
                          onChange={(e) => {
                            const copy = [...exercises];
                            copy[i].reps = Number(e.target.value) || 0;
                            setExercises(copy);
                          }}
                          className="col-span-2 rounded-xl px-2 py-2 text-xs border outline-none text-center"
                          style={{ backgroundColor: "var(--bg-page)", borderColor: "var(--border-soft)" }}
                        />
                        <input
                          type="number"
                          placeholder="kg"
                          value={ex.weight}
                          onChange={(e) => {
                            const copy = [...exercises];
                            copy[i].weight = Number(e.target.value) || 0;
                            setExercises(copy);
                          }}
                          className="col-span-2 rounded-xl px-2 py-2 text-xs border outline-none text-center"
                          style={{ backgroundColor: "var(--bg-page)", borderColor: "var(--border-soft)" }}
                        />
                      </div>
                    ))}
                  </div>
                </>
              )}

              <button
                type="submit"
                className="w-full py-2.5 rounded-2xl text-sm font-semibold text-white"
                style={{ backgroundColor: "var(--sage)" }}
              >
                حفظ التمرين
              </button>
            </form>
          </section>

          {/* Weekly Split & History */}
          <div className="space-y-5">
            <section className="card-surface p-5 sm:p-6">
              <h2 className="text-base font-bold mb-3">جدول التمارين الأسبوعي (Split)</h2>
              <div className="space-y-2">
                {ARABIC_DAYS_SHORT.map((dayName, idx) => {
                  const split = splits.find((s) => s.dayOfWeek === idx);
                  return (
                    <div
                      key={idx}
                      className="flex items-center gap-2 p-2.5 rounded-2xl border"
                      style={{ backgroundColor: "var(--bg-page)", borderColor: "var(--border-soft)" }}
                    >
                      <span className="text-xs font-bold w-16 shrink-0">{dayName}</span>
                      <input
                        type="text"
                        value={split?.title || ""}
                        onChange={(e) =>
                          handleSplitChange(idx, e.target.value, split?.isRestDay ?? false)
                        }
                        placeholder="اسم التمرين"
                        className="flex-1 bg-transparent text-xs outline-none"
                      />
                      <label className="text-[11px] flex items-center gap-1 shrink-0" style={{ color: "var(--text-muted)" }}>
                        <input
                          type="checkbox"
                          checked={split?.isRestDay ?? false}
                          onChange={(e) =>
                            handleSplitChange(idx, split?.title || "راحة", e.target.checked)
                          }
                        />
                        <span>راحة</span>
                      </label>
                    </div>
                  );
                })}
              </div>
            </section>

            <section className="card-surface p-5 sm:p-6">
              <h2 className="text-base font-bold mb-3">سجل التمارين الأخيرة</h2>
              {workoutsList.length === 0 ? (
                <p className="text-xs text-center py-4" style={{ color: "var(--text-muted)" }}>
                  لا توجد تمارين مسجلة بعد.
                </p>
              ) : (
                <div className="space-y-2.5 max-h-72 overflow-y-auto">
                  {workoutsList.map((w) => (
                    <div
                      key={w.id}
                      className="p-3 rounded-2xl border flex items-start justify-between gap-2"
                      style={{ backgroundColor: "var(--bg-page)", borderColor: "var(--border-soft)" }}
                    >
                      <div>
                        <p className="text-sm font-semibold">{w.splitName}</p>
                        <p className="text-xs" style={{ color: "var(--text-secondary)" }}>
                          {w.date} • {w.isRestDay ? "يوم راحة" : `${w.durationMinutes} دقيقة`}
                        </p>
                        {w.exercises?.length > 0 && (
                          <p className="text-[11px] mt-1" style={{ color: "var(--text-muted)" }}>
                            {w.exercises.map((ex) => `${ex.name} (${ex.sets}×${ex.reps})`).join(" • ")}
                          </p>
                        )}
                      </div>
                      <button
                        onClick={() => handleDeleteWorkout(w.id)}
                        className="p-1 opacity-60 hover:opacity-100"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        </div>
      )}

      {tab === "health" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <section className="card-surface p-5 sm:p-6 space-y-4">
            <h2 className="text-base font-bold">المتابعة اليومية للصحة</h2>

            <div className="flex items-center justify-between p-4 rounded-2xl" style={{ backgroundColor: "var(--bg-sage-soft)" }}>
              <div className="flex items-center gap-2.5">
                <Droplets className="w-5 h-5" style={{ color: "var(--sage)" }} />
                <div>
                  <p className="text-sm font-bold">شرب الماء</p>
                  <p className="text-xs" style={{ color: "var(--text-secondary)" }}>
                    {waterCups} من {waterGoalCups} أكواب
                  </p>
                </div>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => setWaterCups(Math.max(0, waterCups - 1))}
                  className="w-8 h-8 rounded-xl border font-bold"
                  style={{ borderColor: "var(--border-soft)", backgroundColor: "var(--bg-card)" }}
                >
                  -
                </button>
                <button
                  onClick={() => setWaterCups(waterCups + 1)}
                  className="w-8 h-8 rounded-xl text-white font-bold"
                  style={{ backgroundColor: "var(--sage)" }}
                >
                  +
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="flex items-center gap-1 text-xs mb-1" style={{ color: "var(--text-secondary)" }}>
                  <Moon className="w-3.5 h-3.5" />
                  <span>ساعات النوم</span>
                </label>
                <input
                  type="number"
                  step="0.5"
                  value={sleepHours}
                  onChange={(e) => setSleepHours(e.target.value)}
                  placeholder="7.5"
                  className="w-full rounded-2xl px-3.5 py-2.5 text-sm border outline-none"
                  style={{ backgroundColor: "var(--bg-page)", borderColor: "var(--border-soft)" }}
                />
              </div>
              <div>
                <label className="flex items-center gap-1 text-xs mb-1" style={{ color: "var(--text-secondary)" }}>
                  <Footprints className="w-3.5 h-3.5" />
                  <span>الخطوات اليومية</span>
                </label>
                <input
                  type="number"
                  value={steps}
                  onChange={(e) => setSteps(e.target.value)}
                  className="w-full rounded-2xl px-3.5 py-2.5 text-sm border outline-none"
                  style={{ backgroundColor: "var(--bg-page)", borderColor: "var(--border-soft)" }}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="flex items-center gap-1 text-xs mb-1" style={{ color: "var(--text-secondary)" }}>
                  <Smile className="w-3.5 h-3.5" />
                  <span>المزاج (1 - 5)</span>
                </label>
                <input
                  type="range"
                  min="1"
                  max="5"
                  value={mood}
                  onChange={(e) => setMood(Number(e.target.value))}
                  className="w-full accent-[#7E9B86]"
                />
                <span className="text-xs font-bold">{mood} / 5</span>
              </div>
              <div>
                <label className="block text-xs mb-1" style={{ color: "var(--text-secondary)" }}>
                  مستوى الطاقة (1 - 5)
                </label>
                <input
                  type="range"
                  min="1"
                  max="5"
                  value={energy}
                  onChange={(e) => setEnergy(Number(e.target.value))}
                  className="w-full accent-[#CFA0A0]"
                />
                <span className="text-xs font-bold">{energy} / 5</span>
              </div>
            </div>

            <div>
              <label className="block text-xs mb-1" style={{ color: "var(--text-secondary)" }}>
                الوزن (كجم — اختياري تمامًا)
              </label>
              <input
                type="number"
                step="0.1"
                value={weight}
                onChange={(e) => setWeight(e.target.value)}
                placeholder="اختياري"
                className="w-full rounded-2xl px-3.5 py-2.5 text-sm border outline-none"
                style={{ backgroundColor: "var(--bg-page)", borderColor: "var(--border-soft)" }}
              />
            </div>

            <button
              onClick={saveHealthMetrics}
              className="w-full py-2.5 rounded-2xl text-sm font-semibold text-white"
              style={{ backgroundColor: "var(--sage)" }}
            >
              حفظ سجل اليوم
            </button>
          </section>

          <section className="card-surface p-5 sm:p-6 space-y-4">
            <h2 className="text-base font-bold">قياسات الجسم (اختيارية)</h2>
            <form onSubmit={handleAddMeasurement} className="grid grid-cols-2 gap-3">
              <input
                type="number"
                step="0.5"
                placeholder="الخصر (سم)"
                value={waist}
                onChange={(e) => setWaist(e.target.value)}
                className="rounded-2xl px-3.5 py-2.5 text-sm border outline-none"
                style={{ backgroundColor: "var(--bg-page)", borderColor: "var(--border-soft)" }}
              />
              <input
                type="number"
                step="0.5"
                placeholder="الأرداف (سم)"
                value={hips}
                onChange={(e) => setHips(e.target.value)}
                className="rounded-2xl px-3.5 py-2.5 text-sm border outline-none"
                style={{ backgroundColor: "var(--bg-page)", borderColor: "var(--border-soft)" }}
              />
              <button
                type="submit"
                className="col-span-2 py-2.5 rounded-2xl text-xs font-semibold text-white"
                style={{ backgroundColor: "var(--rose)" }}
              >
                تسجيل القياسات
              </button>
            </form>

            <div className="space-y-2 pt-2">
              {measurements.slice(0, 5).map((m) => (
                <div
                  key={m.id}
                  className="flex items-center justify-between p-3 rounded-2xl border text-xs"
                  style={{ backgroundColor: "var(--bg-page)", borderColor: "var(--border-soft)" }}
                >
                  <span className="font-medium">{m.date}</span>
                  <span style={{ color: "var(--text-secondary)" }}>
                    {m.waist ? `الخصر: ${m.waist} سم` : ""}{" "}
                    {m.hips ? `• الأرداف: ${m.hips} سم` : ""}
                  </span>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {tab === "nutrition" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <section className="card-surface p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold">تسجيل الوجبات وتخطيطها</h2>
              <label className="flex items-center gap-2 text-xs cursor-pointer">
                <input
                  type="checkbox"
                  checked={trackMacros}
                  onChange={toggleMacroTracking}
                />
                <span>تتبع البروتين والسعرات</span>
              </label>
            </div>

            <form onSubmit={handleAddMeal} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <select
                  value={mealType}
                  onChange={(e) => setMealType(e.target.value)}
                  className="rounded-2xl px-3 py-2.5 text-sm border outline-none"
                  style={{ backgroundColor: "var(--bg-page)", borderColor: "var(--border-soft)" }}
                >
                  <option value="breakfast">فطور</option>
                  <option value="lunch">غداء</option>
                  <option value="dinner">عشاء</option>
                  <option value="snack">سناك</option>
                </select>
                <label className="flex items-center gap-2 text-xs px-3 rounded-2xl border cursor-pointer" style={{ borderColor: "var(--border-soft)" }}>
                  <input
                    type="checkbox"
                    checked={isPlanned}
                    onChange={(e) => setIsPlanned(e.target.checked)}
                  />
                  <span>خطة وجبة (Meal Plan)</span>
                </label>
              </div>

              <input
                type="text"
                value={mealTitle}
                onChange={(e) => setMealTitle(e.target.value)}
                placeholder="مثال: شوفان بالتوت واللوز"
                className="w-full rounded-2xl px-4 py-2.5 text-sm border outline-none"
                style={{ backgroundColor: "var(--bg-page)", borderColor: "var(--border-soft)" }}
              />

              {trackMacros && (
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="number"
                    placeholder="البروتين (جم)"
                    value={protein}
                    onChange={(e) => setProtein(e.target.value)}
                    className="rounded-2xl px-3.5 py-2 text-sm border outline-none"
                    style={{ backgroundColor: "var(--bg-page)", borderColor: "var(--border-soft)" }}
                  />
                  <input
                    type="number"
                    placeholder="السعرات (اختياري)"
                    value={calories}
                    onChange={(e) => setCalories(e.target.value)}
                    className="rounded-2xl px-3.5 py-2 text-sm border outline-none"
                    style={{ backgroundColor: "var(--bg-page)", borderColor: "var(--border-soft)" }}
                  />
                </div>
              )}

              <button
                type="submit"
                className="w-full py-2.5 rounded-2xl text-sm font-semibold text-white"
                style={{ backgroundColor: "var(--sage)" }}
              >
                إضافة الوجبة
              </button>
            </form>
          </section>

          <section className="card-surface p-5 sm:p-6">
            <h2 className="text-base font-bold mb-4">وجبات اليوم</h2>
            {mealsList.length === 0 ? (
              <p className="text-xs text-center py-6" style={{ color: "var(--text-muted)" }}>
                لم تسجلي وجبات اليوم بعد.
              </p>
            ) : (
              <div className="space-y-2.5">
                {mealsList.map((m) => (
                  <div
                    key={m.id}
                    className="flex items-center justify-between p-3 rounded-2xl border"
                    style={{ backgroundColor: "var(--bg-page)", borderColor: "var(--border-soft)" }}
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span
                          className="text-[11px] px-2 py-0.5 rounded-full"
                          style={{ backgroundColor: "var(--bg-sage-soft)", color: "var(--sage)" }}
                        >
                          {MEAL_LABELS[m.mealType] || m.mealType}
                        </span>
                        {m.isPlanned && (
                          <span className="text-[10px]" style={{ color: "var(--rose)" }}>
                            (مخططة)
                          </span>
                        )}
                      </div>
                      <p className="text-sm font-medium mt-1">{m.title}</p>
                      {trackMacros && (m.protein || m.calories) && (
                        <p className="text-[11px]" style={{ color: "var(--text-muted)" }}>
                          {m.protein ? `بروتين: ${m.protein} جم` : ""}{" "}
                          {m.calories ? `• ${m.calories} سعرة` : ""}
                        </p>
                      )}
                    </div>
                    <button
                      onClick={() => handleDeleteMeal(m.id)}
                      className="p-1 opacity-60 hover:opacity-100"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
