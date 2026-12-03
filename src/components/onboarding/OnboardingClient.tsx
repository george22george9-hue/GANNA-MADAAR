"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Sparkles, Check, Plus, ArrowLeft, ArrowRight } from "lucide-react";
import { getProfileConfig } from "@/lib/profile-config";
import { useToast } from "@/components/providers/ToastProvider";

export function OnboardingClient({
  user,
}: {
  user: { name: string; religion: string; gender: string; appName: string };
}) {
  const router = useRouter();
  const { showToast } = useToast();
  const cfg = getProfileConfig(user.religion, user.gender);

  const [step, setStep] = useState(1);
  const [saving, setSaving] = useState(false);

  // Step 1: Health basics
  const [weight, setWeight] = useState("");
  const [heightCm, setHeightCm] = useState("");
  const [sleepGoalHours, setSleepGoalHours] = useState("8");
  const [waterGoalCups, setWaterGoalCups] = useState("8");

  // Step 2: Habits
  const [selectedHabits, setSelectedHabits] = useState<
    { title: string; category: string }[]
  >(() => cfg.starterHabits.slice(0, 3));
  const [customHabit, setCustomHabit] = useState("");

  // Step 3: Subject & Goal
  const [subjectName, setSubjectName] = useState("");
  const [goalTitle, setGoalTitle] = useState("");
  const [goalCategory, setGoalCategory] = useState("personal_growth");

  // Step 4: Routine preferences
  const [selectedMorning, setSelectedMorning] = useState<string[]>(
    cfg.morningRoutineSteps.map((s) => s.id)
  );
  const [selectedNight, setSelectedNight] = useState<string[]>(
    cfg.nightRoutineSteps.map((s) => s.id)
  );

  const toggleHabit = (item: { title: string; category: string }) => {
    setSelectedHabits((prev) =>
      prev.some((h) => h.title === item.title)
        ? prev.filter((h) => h.title !== item.title)
        : [...prev, item]
    );
  };

  const addCustomHabit = () => {
    const t = customHabit.trim();
    if (!t) return;
    if (!selectedHabits.some((h) => h.title === t)) {
      setSelectedHabits((prev) => [...prev, { title: t, category: "general" }]);
    }
    setCustomHabit("");
  };

  const handleFinish = async (skipped = false) => {
    setSaving(true);
    try {
      const payload = skipped
        ? {}
        : {
            weight: weight ? parseFloat(weight) : undefined,
            heightCm: heightCm ? parseFloat(heightCm) : undefined,
            sleepGoalHours: sleepGoalHours ? parseFloat(sleepGoalHours) : 8,
            waterGoalCups: waterGoalCups ? parseInt(waterGoalCups, 10) : 8,
            selectedHabits,
            subjectName,
            goalTitle,
            goalCategory,
          };

      const res = await fetch("/api/onboarding", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        showToast(
          cfg.t("تم تجهيز مساحتكِ بنجاح ✨", "تم تجهيز مساحتك بنجاح ✨")
        );
        router.push("/");
        router.refresh();
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-lg card-surface p-6 sm:p-8 space-y-6 animate-fade-in">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5" style={{ color: "var(--sage-deep)" }} />
            <span className="font-bold text-lg" style={{ color: "var(--sage-deep)" }}>
              {user.appName}
            </span>
          </div>
          <button
            type="button"
            onClick={() => handleFinish(true)}
            disabled={saving}
            className="text-xs font-semibold underline"
            style={{ color: "var(--text-secondary)" }}
          >
            تخطي الإعداد
          </button>
        </div>

        {/* Step Indicator */}
        <div className="grid grid-cols-4 gap-2">
          {[1, 2, 3, 4].map((n) => (
            <div
              key={n}
              className="h-1.5 rounded-full transition-all"
              style={{
                backgroundColor: step >= n ? "var(--sage)" : "var(--bg-subtle)",
              }}
            />
          ))}
        </div>

        {step === 1 && (
          <div className="space-y-4">
            <div>
              <h1 className="text-xl font-bold">
                {cfg.t(`أهلًا ${user.name}، لنضبط أساسيات صحتكِ`, `أهلًا ${user.name}، لنضبط أساسيات صحتك`)}
              </h1>
              <p className="text-xs mt-1" style={{ color: "var(--text-secondary)" }}>
                كل الحقول اختيارية تمامًا ويمكن تعديلها لاحقًا.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold mb-1">الوزن (كجم - اختياري)</label>
                <input
                  type="number"
                  value={weight}
                  onChange={(e) => setWeight(e.target.value)}
                  placeholder="65"
                  className="w-full rounded-2xl px-3.5 py-2.5 text-sm border outline-none"
                  style={{ backgroundColor: "var(--bg-page)", borderColor: "var(--border-soft)" }}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">الطول (سم - اختياري)</label>
                <input
                  type="number"
                  value={heightCm}
                  onChange={(e) => setHeightCm(e.target.value)}
                  placeholder="168"
                  className="w-full rounded-2xl px-3.5 py-2.5 text-sm border outline-none"
                  style={{ backgroundColor: "var(--bg-page)", borderColor: "var(--border-soft)" }}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">هدف النوم (ساعات)</label>
                <input
                  type="number"
                  step="0.5"
                  value={sleepGoalHours}
                  onChange={(e) => setSleepGoalHours(e.target.value)}
                  className="w-full rounded-2xl px-3.5 py-2.5 text-sm border outline-none"
                  style={{ backgroundColor: "var(--bg-page)", borderColor: "var(--border-soft)" }}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">هدف الماء (أكواب)</label>
                <input
                  type="number"
                  value={waterGoalCups}
                  onChange={(e) => setWaterGoalCups(e.target.value)}
                  className="w-full rounded-2xl px-3.5 py-2.5 text-sm border outline-none"
                  style={{ backgroundColor: "var(--bg-page)", borderColor: "var(--border-soft)" }}
                />
              </div>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <div>
              <h1 className="text-xl font-bold">
                {cfg.t("اختاري عاداتكِ اليومية (3 - 5 عادات)", "اختر عاداتك اليومية (3 - 5 عادات)")}
              </h1>
              <p className="text-xs mt-1" style={{ color: "var(--text-secondary)" }}>
                ستُضاف مباشرة إلى صفحتك الرئيسية وصفحة العادات.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {cfg.starterHabits.map((h) => {
                const active = selectedHabits.some((x) => x.title === h.title);
                return (
                  <button
                    key={h.title}
                    type="button"
                    onClick={() => toggleHabit(h)}
                    className="px-3.5 py-2 rounded-2xl text-xs font-semibold border flex items-center gap-1.5 soft-transition"
                    style={{
                      backgroundColor: active ? "var(--bg-sage-soft)" : "var(--bg-page)",
                      borderColor: active ? "var(--sage)" : "var(--border-soft)",
                      color: active ? "var(--sage-deep)" : "var(--text-primary)",
                    }}
                  >
                    {active && <Check className="w-3.5 h-3.5" />}
                    <span>{h.title}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                value={customHabit}
                onChange={(e) => setCustomHabit(e.target.value)}
                placeholder={cfg.t("أضيفي عادة مخصصة...", "أضف عادة مخصصة...")}
                className="flex-1 rounded-2xl px-3.5 py-2 text-sm border outline-none"
                style={{ backgroundColor: "var(--bg-page)", borderColor: "var(--border-soft)" }}
              />
              <button
                type="button"
                onClick={addCustomHabit}
                className="px-3.5 py-2 rounded-2xl text-white"
                style={{ backgroundColor: "var(--sage)" }}
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4">
            <div>
              <h1 className="text-xl font-bold">
                {cfg.t("أضيفي أول مادة دراسية وأول هدف", "أضف أول مادة دراسية وأول هدف")}
              </h1>
              <p className="text-xs mt-1" style={{ color: "var(--text-secondary)" }}>
                خطوة اختيارية لتظهر بياناتك الحقيقية في لوحة المتابعة فورًا.
              </p>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">أول مادة دراسية أو كورس</label>
              <input
                type="text"
                value={subjectName}
                onChange={(e) => setSubjectName(e.target.value)}
                placeholder="مثال: لغة إنجليزية / برمجة / تشريح"
                className="w-full rounded-2xl px-4 py-2.5 text-sm border outline-none"
                style={{ backgroundColor: "var(--bg-page)", borderColor: "var(--border-soft)" }}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold mb-1">أول هدف لك هذا الشهر</label>
                <input
                  type="text"
                  value={goalTitle}
                  onChange={(e) => setGoalTitle(e.target.value)}
                  placeholder="مثال: إنهاء كتاب أو الالتزام بالرياضة"
                  className="w-full rounded-2xl px-4 py-2.5 text-sm border outline-none"
                  style={{ backgroundColor: "var(--bg-page)", borderColor: "var(--border-soft)" }}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">التصنيف</label>
                <select
                  value={goalCategory}
                  onChange={(e) => setGoalCategory(e.target.value)}
                  className="w-full rounded-2xl px-3 py-2.5 text-sm border outline-none"
                  style={{ backgroundColor: "var(--bg-page)", borderColor: "var(--border-soft)" }}
                >
                  <option value="personal_growth">التطوير الشخصي</option>
                  <option value="health">الصحة</option>
                  <option value="faith">الحياة الروحية</option>
                  <option value="education">الدراسة</option>
                </select>
              </div>
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-4">
            <div>
              <h1 className="text-xl font-bold">
                {cfg.t("تفضيلات روتينكِ الصباحي والمسائي", "تفضيلات روتينك الصباحي والمسائي")}
              </h1>
              <p className="text-xs mt-1" style={{ color: "var(--text-secondary)" }}>
                مخصصة تلقائيًا لملفك الشخصي.
              </p>
            </div>

            <div className="space-y-3">
              <div>
                <p className="text-xs font-bold mb-1.5">{cfg.morningRoutineTitle}</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {cfg.morningRoutineSteps.map((s) => {
                    const active = selectedMorning.includes(s.id);
                    return (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() =>
                          setSelectedMorning((prev) =>
                            active ? prev.filter((x) => x !== s.id) : [...prev, s.id]
                          )
                        }
                        className="p-2.5 rounded-xl border text-xs text-start flex items-center gap-2"
                        style={{
                          backgroundColor: active ? "var(--bg-sage-soft)" : "var(--bg-page)",
                          borderColor: active ? "var(--sage)" : "var(--border-soft)",
                        }}
                      >
                        <Check className="w-3.5 h-3.5 shrink-0" style={{ opacity: active ? 1 : 0.2 }} />
                        <span>{s.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <p className="text-xs font-bold mb-1.5">{cfg.eveningRoutineTitle}</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {cfg.nightRoutineSteps.map((s) => {
                    const active = selectedNight.includes(s.id);
                    return (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() =>
                          setSelectedNight((prev) =>
                            active ? prev.filter((x) => x !== s.id) : [...prev, s.id]
                          )
                        }
                        className="p-2.5 rounded-xl border text-xs text-start flex items-center gap-2"
                        style={{
                          backgroundColor: active ? "var(--bg-sage-soft)" : "var(--bg-page)",
                          borderColor: active ? "var(--sage)" : "var(--border-soft)",
                        }}
                      >
                        <Check className="w-3.5 h-3.5 shrink-0" style={{ opacity: active ? 1 : 0.2 }} />
                        <span>{s.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Navigation Buttons */}
        <div className="flex items-center justify-between pt-2">
          {step > 1 ? (
            <button
              type="button"
              onClick={() => setStep(step - 1)}
              className="flex items-center gap-1.5 px-4 py-2.5 rounded-2xl text-xs font-semibold border"
              style={{ borderColor: "var(--border-soft)" }}
            >
              <ArrowRight className="w-4 h-4" />
              <span>السابق</span>
            </button>
          ) : (
            <div />
          )}

          {step < 4 ? (
            <button
              type="button"
              onClick={() => setStep(step + 1)}
              className="flex items-center gap-1.5 px-6 py-2.5 rounded-2xl text-sm font-bold text-white"
              style={{ backgroundColor: "var(--sage)" }}
            >
              <span>التالي</span>
              <ArrowLeft className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              disabled={saving}
              onClick={() => handleFinish(false)}
              className="flex items-center gap-1.5 px-6 py-2.5 rounded-2xl text-sm font-bold text-white disabled:opacity-60"
              style={{ backgroundColor: "var(--sage)" }}
            >
              <span>{saving ? "جاري الحفظ..." : "ابدأ الآن"}</span>
              <ArrowLeft className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
