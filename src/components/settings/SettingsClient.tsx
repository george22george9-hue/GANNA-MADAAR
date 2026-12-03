"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Settings, Sun, Moon } from "lucide-react";
import { CITIES } from "@/config/app";
import { useTheme } from "@/components/providers/ThemeProvider";
import { useToast } from "@/components/providers/ToastProvider";
import { getProfileConfig } from "@/lib/profile-config";
import type { DashboardSectionPref, PrayerOffsets } from "@/db/schema";

interface SettingsProps {
  initialUser: {
    name: string;
    appName: string;
    religion: string;
    gender: string;
    city: string;
    waterGoalCups: number;
    weeklyStudyGoalHours: number;
    weeklyQuranGoalPages: number;
    trackNutritionMacros: boolean;
    dashboardSections: DashboardSectionPref[];
    prayerOffsets: PrayerOffsets;
  };
}

export function SettingsClient({ initialUser }: SettingsProps) {
  const router = useRouter();
  const { theme, setTheme } = useTheme();
  const { showToast } = useToast();

  const [name, setName] = useState(initialUser.name);
  const [appName, setAppName] = useState(initialUser.appName);
  const [religion, setReligion] = useState(initialUser.religion || "muslim");
  const [gender, setGender] = useState(initialUser.gender || "female");
  const [city, setCity] = useState(initialUser.city);
  const [waterGoal, setWaterGoal] = useState(initialUser.waterGoalCups);
  const [studyGoal, setStudyGoal] = useState(initialUser.weeklyStudyGoalHours);
  const [quranGoal, setQuranGoal] = useState(initialUser.weeklyQuranGoalPages);
  const [trackMacros, setTrackMacros] = useState(initialUser.trackNutritionMacros);
  const [sections, setSections] = useState(initialUser.dashboardSections);
  const [offsets, setOffsets] = useState(initialUser.prayerOffsets);
  const [saving, setSaving] = useState(false);
  const cfg = getProfileConfig(religion, gender);

  const toggleSection = (id: string) => {
    setSections((prev) =>
      prev.map((s) => (s.id === id ? { ...s, visible: !s.visible } : s))
    );
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const cityObj = CITIES.find((c) => c.key === city || c.name === city) || CITIES[0];

    const res = await fetch("/api/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name,
        appName,
        religion,
        gender,
        city: cityObj.name,
        latitude: cityObj.lat,
        longitude: cityObj.lng,
        waterGoalCups: waterGoal,
        weeklyStudyGoalHours: studyGoal,
        weeklyQuranGoalPages: quranGoal,
        trackNutritionMacros: trackMacros,
        dashboardSections: sections,
        prayerOffsets: offsets,
      }),
    });

    setSaving(false);
    if (res.ok) {
      showToast("تم حفظ الإعدادات بنجاح ✨");
      router.refresh();
    } else {
      showToast("تعذر حفظ الإعدادات", "error");
    }
  };

  return (
    <div className="space-y-6 max-w-3xl animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Settings className="w-6 h-6" style={{ color: "var(--sage)" }} />
          <span>الإعدادات والتخصيص</span>
        </h1>
        <p className="text-sm mt-1" style={{ color: "var(--text-secondary)" }}>
          {cfg.t(
            "خصّصي التطبيق، اسمكِ، أهدافكِ، والأقسام الظاهرة في الصفحة الرئيسية.",
            "خصّص التطبيق، اسمك، أهدافك، والأقسام الظاهرة في الصفحة الرئيسية."
          )}
        </p>
      </div>

      <form onSubmit={handleSave} className="space-y-5">
        <section className="card-surface p-5 sm:p-6 space-y-4">
          <h2 className="text-base font-bold">الهوية والمظهر</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs mb-1" style={{ color: "var(--text-secondary)" }}>
                {cfg.t("اسمكِ", "اسمك")}
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-2xl px-4 py-2.5 text-sm border outline-none"
                style={{ backgroundColor: "var(--bg-page)", borderColor: "var(--border-soft)" }}
              />
            </div>
            <div>
              <label className="block text-xs mb-1" style={{ color: "var(--text-secondary)" }}>
                اسم التطبيق (قابل للتغيير)
              </label>
              <input
                type="text"
                value={appName}
                onChange={(e) => setAppName(e.target.value)}
                className="w-full rounded-2xl px-4 py-2.5 text-sm border outline-none"
                style={{ backgroundColor: "var(--bg-page)", borderColor: "var(--border-soft)" }}
              />
            </div>
            <div>
              <label className="block text-xs mb-1" style={{ color: "var(--text-secondary)" }}>
                الديانة
              </label>
              <select
                value={religion}
                onChange={(e) => setReligion(e.target.value)}
                className="w-full rounded-2xl px-3.5 py-2.5 text-sm border outline-none"
                style={{ backgroundColor: "var(--bg-page)", borderColor: "var(--border-soft)" }}
              >
                <option value="muslim">مسلم</option>
                <option value="christian">مسيحي</option>
              </select>
            </div>
            <div>
              <label className="block text-xs mb-1" style={{ color: "var(--text-secondary)" }}>
                النوع
              </label>
              <select
                value={gender}
                onChange={(e) => setGender(e.target.value)}
                className="w-full rounded-2xl px-3.5 py-2.5 text-sm border outline-none"
                style={{ backgroundColor: "var(--bg-page)", borderColor: "var(--border-soft)" }}
              >
                <option value="female">بنت</option>
                <option value="male">ولد</option>
              </select>
            </div>
          </div>

          <div className="flex items-center gap-3 pt-1">
            <span className="text-xs" style={{ color: "var(--text-secondary)" }}>
              المظهر:
            </span>
            <button
              type="button"
              onClick={() => setTheme("light")}
              className="flex items-center gap-1.5 px-4 py-2 rounded-2xl text-xs border"
              style={{
                backgroundColor: theme === "light" ? "var(--bg-sage-soft)" : "transparent",
                borderColor: theme === "light" ? "var(--sage)" : "var(--border-soft)",
              }}
            >
              <Sun className="w-3.5 h-3.5" />
              <span>نهاري (Light)</span>
            </button>
            <button
              type="button"
              onClick={() => setTheme("dark")}
              className="flex items-center gap-1.5 px-4 py-2 rounded-2xl text-xs border"
              style={{
                backgroundColor: theme === "dark" ? "var(--bg-sage-soft)" : "transparent",
                borderColor: theme === "dark" ? "var(--sage)" : "var(--border-soft)",
              }}
            >
              <Moon className="w-3.5 h-3.5" />
              <span>ليلي (Dark)</span>
            </button>
          </div>
        </section>

        <section className="card-surface p-5 sm:p-6 space-y-4">
          <h2 className="text-base font-bold">
            {cfg.isChristian ? "الأهداف اليومية والأسبوعية" : "مواقيت الصلاة والأهداف"}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {!cfg.isChristian && (
              <div>
                <label className="block text-xs mb-1" style={{ color: "var(--text-secondary)" }}>
                  المدينة (لحساب مواقيت الصلاة)
                </label>
                <select
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full rounded-2xl px-3.5 py-2.5 text-sm border outline-none"
                  style={{ backgroundColor: "var(--bg-page)", borderColor: "var(--border-soft)" }}
                >
                  {CITIES.map((c) => (
                    <option key={c.key} value={c.name}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
            )}
            <div>
              <label className="block text-xs mb-1" style={{ color: "var(--text-secondary)" }}>
                هدف شرب الماء اليومي (أكواب)
              </label>
              <input
                type="number"
                value={waterGoal}
                onChange={(e) => setWaterGoal(Number(e.target.value) || 8)}
                className="w-full rounded-2xl px-4 py-2.5 text-sm border outline-none"
                style={{ backgroundColor: "var(--bg-page)", borderColor: "var(--border-soft)" }}
              />
            </div>
            <div>
              <label className="block text-xs mb-1" style={{ color: "var(--text-secondary)" }}>
                هدف الدراسة الأسبوعي (ساعات)
              </label>
              <input
                type="number"
                value={studyGoal}
                onChange={(e) => setStudyGoal(Number(e.target.value) || 15)}
                className="w-full rounded-2xl px-4 py-2.5 text-sm border outline-none"
                style={{ backgroundColor: "var(--bg-page)", borderColor: "var(--border-soft)" }}
              />
            </div>
            <div>
              <label className="block text-xs mb-1" style={{ color: "var(--text-secondary)" }}>
                {cfg.scriptureGoalLabel}
              </label>
              <input
                type="number"
                value={quranGoal}
                onChange={(e) => setQuranGoal(Number(e.target.value) || 14)}
                className="w-full rounded-2xl px-4 py-2.5 text-sm border outline-none"
                style={{ backgroundColor: "var(--bg-page)", borderColor: "var(--border-soft)" }}
              />
            </div>
          </div>

          {!cfg.isChristian && (
            <div className="pt-2">
              <p className="text-xs mb-2" style={{ color: "var(--text-secondary)" }}>
                تعديل يدوي لمواقيت الصلاة (بالدقائق: + أو -):
              </p>
              <div className="grid grid-cols-5 gap-2">
                {(["fajr", "dhuhr", "asr", "maghrib", "isha"] as const).map((p) => (
                  <div key={p} className="text-center">
                    <span className="text-[11px] block mb-1">{p}</span>
                    <input
                      type="number"
                      value={offsets[p]}
                      onChange={(e) =>
                        setOffsets((prev) => ({
                          ...prev,
                          [p]: Number(e.target.value) || 0,
                        }))
                      }
                      className="w-full rounded-xl px-2 py-1.5 text-xs border text-center outline-none"
                      style={{ backgroundColor: "var(--bg-page)", borderColor: "var(--border-soft)" }}
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          <label className="flex items-center gap-2 text-xs pt-2 cursor-pointer">
            <input
              type="checkbox"
              checked={trackMacros}
              onChange={(e) => setTrackMacros(e.target.checked)}
            />
            <span>{cfg.calorieLabel}</span>
          </label>
        </section>

        <section className="card-surface p-5 sm:p-6 space-y-3">
          <h2 className="text-base font-bold">تخصيص أقسام الصفحة الرئيسية</h2>
          <p className="text-xs" style={{ color: "var(--text-secondary)" }}>
            {cfg.t(
              "أخفي أي قسم لا تحتاجينه حاليًا لتبقى صفحتكِ هادئة.",
              "أخفِ أي قسم لا تحتاجه حاليًا لتبقى صفحتك هادئة."
            )}
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            {sections.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => toggleSection(s.id)}
                className="p-3 rounded-2xl border text-xs font-medium text-start soft-transition"
                style={{
                  backgroundColor: s.visible ? "var(--bg-sage-soft)" : "var(--bg-page)",
                  borderColor: s.visible ? "var(--sage)" : "var(--border-soft)",
                  opacity: s.visible ? 1 : 0.6,
                }}
              >
                {s.visible ? "✓ " : "○ "}
                {s.label}
              </button>
            ))}
          </div>
        </section>

        <button
          type="submit"
          disabled={saving}
          className="w-full py-3 rounded-2xl text-sm font-semibold text-white"
          style={{ backgroundColor: "var(--sage)" }}
        >
          {saving ? "جاري الحفظ..." : "حفظ جميع الإعدادات"}
        </button>
      </form>
    </div>
  );
}
