"use client";

import React, { useEffect, useState } from "react";
import {
  BarChart3,
  TrendingUp,
  Award,
  Droplets,
  Moon,
  BookOpen,
  Dumbbell,
  Download,
  Calendar,
} from "lucide-react";
import { gText } from "@/lib/gender";

interface SeriesPoint {
  date: string;
  dayNum: number;
  dayName: string;
  habitRate: number;
  studyHours: number;
  waterCups: number;
  sleepHours: number;
  tasksDone: number;
  prayersDone: number;
  prayerRate: number;
}

interface AnalyticsData {
  month: string;
  dailySeries: SeriesPoint[];
  monthlySeries: SeriesPoint[];
  summary: {
    habitCompletionRate: number;
    monthHabitRate: number;
    monthStudyHours: number;
    thisWeekStudyHours: number;
    prevWeekStudyHours: number;
    thisWeekHabitsCount: number;
    prevWeekHabitsCount: number;
    workoutsCount30d: number;
    avgSleepHours: number;
    avgWaterCups: number;
    tasksCompleted: number;
    tasksTotal: number;
    prayersLogged: number;
    goalsCompleted: number;
    goalsTotal: number;
    bestDayName: string;
    bestDayDate: string;
  };
}

export function AnalyticsClient({ gender = "female" }: { gender?: "female" | "male" }) {
  const [selectedMonth, setSelectedMonth] = useState(() => new Date().toISOString().slice(0, 7));
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fetch(`/api/analytics?month=${encodeURIComponent(selectedMonth)}`)
      .then((r) => r.json())
      .then((d) => {
        setData(d);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [selectedMonth]);

  const handleDownloadExcel = () => {
    window.location.href = `/api/analytics/export?month=${encodeURIComponent(selectedMonth)}`;
  };

  if (loading && !data) {
    return (
      <div className="space-y-4 animate-pulse">
        <div className="h-8 w-48 rounded-2xl" style={{ backgroundColor: "var(--bg-subtle)" }} />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-28 rounded-3xl" style={{ backgroundColor: "var(--bg-subtle)" }} />
          ))}
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="card-surface p-8 text-center text-sm" style={{ color: "var(--text-secondary)" }}>
        تعذر تحميل التحليلات حاليًا.
      </div>
    );
  }

  const { dailySeries, monthlySeries, summary } = data;
  const maxStudyWeek = Math.max(1, ...dailySeries.map((d) => d.studyHours));
  const maxStudyMonth = Math.max(1, ...monthlySeries.map((d) => d.studyHours));
  const studyDiff = Number(
    (summary.thisWeekStudyHours - summary.prevWeekStudyHours).toFixed(1)
  );

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <BarChart3 className="w-6 h-6" style={{ color: "var(--sage)" }} />
            <span>التحليلات والتقارير الشهرية</span>
          </h1>
          <p className="text-sm mt-1" style={{ color: "var(--text-secondary)" }}>
            {gText(
              gender,
              "تابعي تقدمكِ الشهري والأسبوعي، واحفظي تقرير كل شهر في ملف Excel.",
              "تابع تقدمك الشهري والأسبوعي، واحفظ تقرير كل شهر في ملف Excel."
            )}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div
            className="flex items-center gap-2 px-3 py-2 rounded-2xl border"
            style={{ backgroundColor: "var(--bg-card)", borderColor: "var(--border-soft)" }}
          >
            <Calendar className="w-4 h-4" style={{ color: "var(--sage)" }} />
            <input
              type="month"
              value={selectedMonth}
              onChange={(e) => e.target.value && setSelectedMonth(e.target.value)}
              className="bg-transparent text-xs font-bold outline-none"
            />
          </div>

          <button
            onClick={handleDownloadExcel}
            className="flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs font-bold text-white soft-transition"
            style={{ backgroundColor: "var(--sage)" }}
          >
            <Download className="w-4 h-4" />
            <span>حفظ الشهر (Excel)</span>
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="card-surface p-4 space-y-1">
          <span className="text-xs flex items-center gap-1" style={{ color: "var(--text-secondary)" }}>
            <TrendingUp className="w-3.5 h-3.5" style={{ color: "var(--sage)" }} />
            إنجاز العادات (الشهر)
          </span>
          <p className="text-2xl font-bold">{summary.monthHabitRate}%</p>
          <p className="text-[11px]" style={{ color: "var(--text-muted)" }}>
            الأسبوع الحالي: {summary.habitCompletionRate}%
          </p>
        </div>

        <div className="card-surface p-4 space-y-1">
          <span className="text-xs flex items-center gap-1" style={{ color: "var(--text-secondary)" }}>
            <BookOpen className="w-3.5 h-3.5" style={{ color: "var(--sage)" }} />
            ساعات الدراسة (الشهر)
          </span>
          <p className="text-2xl font-bold">{summary.monthStudyHours} س</p>
          <p className="text-[11px]" style={{ color: "var(--text-muted)" }}>
            الأسبوع: {summary.thisWeekStudyHours} س ({studyDiff >= 0 ? `+${studyDiff}` : studyDiff})
          </p>
        </div>

        <div className="card-surface p-4 space-y-1">
          <span className="text-xs flex items-center gap-1" style={{ color: "var(--text-secondary)" }}>
            <Dumbbell className="w-3.5 h-3.5" style={{ color: "var(--rose)" }} />
            التمارين والمهام (الشهر)
          </span>
          <p className="text-2xl font-bold">{summary.workoutsCount30d} تمرين</p>
          <p className="text-[11px]" style={{ color: "var(--text-muted)" }}>
            المهام المنجزة: {summary.tasksCompleted} / {summary.tasksTotal}
          </p>
        </div>

        <div className="card-surface p-4 space-y-1">
          <span className="text-xs flex items-center gap-1" style={{ color: "var(--text-secondary)" }}>
            <Award className="w-3.5 h-3.5" style={{ color: "var(--rose)" }} />
            أفضل يوم في الشهر
          </span>
          <p className="text-xl font-bold">{summary.bestDayName}</p>
          <p className="text-[11px]" style={{ color: "var(--text-muted)" }}>
            <Moon className="w-3 h-3 inline me-1" />
            نوم: {summary.avgSleepHours} س • <Droplets className="w-3 h-3 inline me-1" />
            {summary.avgWaterCups} أكواب
          </p>
        </div>
      </div>

      {/* Full Month Progress Chart (Day 1 to 30/31) */}
      <section className="card-surface p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-bold">مخطط إنجاز الشهر يوميًا ({data.month})</h2>
          <span className="text-xs" style={{ color: "var(--text-secondary)" }}>
            العادات اليومية % وساعات الدراسة
          </span>
        </div>

        <div className="overflow-x-auto pb-2">
          <div className="flex items-end gap-1.5 h-44 min-w-[540px] pt-4">
            {monthlySeries.map((d) => {
              const studyPct = Math.round((d.studyHours / maxStudyMonth) * 100);
              return (
                <div
                  key={d.date}
                  title={`${d.date}: عادات ${d.habitRate}% • دراسة ${d.studyHours}س • صلوات ${d.prayersDone}`}
                  className="flex-1 flex flex-col items-center gap-1 h-full justify-end"
                >
                  <div className="w-full flex items-end justify-center gap-0.5 h-32">
                    <div
                      className="w-2.5 rounded-t-md transition-all"
                      style={{
                        height: `${Math.max(4, d.habitRate)}%`,
                        backgroundColor: "var(--sage)",
                      }}
                    />
                    <div
                      className="w-2 rounded-t-md transition-all"
                      style={{
                        height: `${Math.max(4, studyPct)}%`,
                        backgroundColor: "var(--rose)",
                      }}
                    />
                  </div>
                  <span className="text-[10px] font-semibold" style={{ color: "var(--text-secondary)" }}>
                    {d.dayNum}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="flex items-center gap-4 text-xs" style={{ color: "var(--text-secondary)" }}>
          <span className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-sm inline-block" style={{ backgroundColor: "var(--sage)" }} />
            نسبة إنجاز العادات
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-sm inline-block" style={{ backgroundColor: "var(--rose)" }} />
            ساعات الدراسة
          </span>
        </div>
      </section>

      {/* Weekly Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <section className="card-surface p-5 sm:p-6">
          <h2 className="text-base font-bold mb-6">نسبة إنجاز العادات (7 أيام)</h2>
          <div className="flex items-end justify-between gap-2 h-44 pt-4">
            {dailySeries.map((d) => (
              <div key={d.date} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                <span className="text-[10px] font-semibold" style={{ color: "var(--text-secondary)" }}>
                  {d.habitRate}%
                </span>
                <div className="w-full max-w-[36px] rounded-t-xl overflow-hidden bg-[var(--bg-subtle)] h-28 flex items-end">
                  <div
                    className="w-full rounded-t-xl transition-all duration-500"
                    style={{
                      height: `${Math.max(4, d.habitRate)}%`,
                      backgroundColor: "var(--sage)",
                    }}
                  />
                </div>
                <span className="text-[11px]" style={{ color: "var(--text-muted)" }}>
                  {d.dayName}
                </span>
              </div>
            ))}
          </div>
        </section>

        <section className="card-surface p-5 sm:p-6">
          <h2 className="text-base font-bold mb-6">ساعات الدراسة اليومية (7 أيام)</h2>
          <div className="flex items-end justify-between gap-2 h-44 pt-4">
            {dailySeries.map((d) => {
              const pct = Math.round((d.studyHours / maxStudyWeek) * 100);
              return (
                <div key={d.date} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                  <span className="text-[10px] font-semibold" style={{ color: "var(--text-secondary)" }}>
                    {d.studyHours}س
                  </span>
                  <div className="w-full max-w-[36px] rounded-t-xl overflow-hidden bg-[var(--bg-subtle)] h-28 flex items-end">
                    <div
                      className="w-full rounded-t-xl transition-all duration-500"
                      style={{
                        height: `${Math.max(4, pct)}%`,
                        backgroundColor: "var(--rose)",
                      }}
                    />
                  </div>
                  <span className="text-[11px]" style={{ color: "var(--text-muted)" }}>
                    {d.dayName}
                  </span>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* Gentle Insight */}
      <section
        className="card-surface p-5 flex items-center gap-3"
        style={{ backgroundColor: "var(--bg-sage-soft)" }}
      >
        <TrendingUp className="w-5 h-5 shrink-0" style={{ color: "var(--sage)" }} />
        <p className="text-sm leading-relaxed">
          {summary.monthHabitRate >= 70
            ? gText(
                gender,
                "استمراريتكِ هذا الشهر رائعة ومتزنة، حافظي على هذا الإيقاع الهادئ.",
                "استمراريتك هذا الشهر رائعة ومتزنة، حافظ على هذا الإيقاع الهادئ."
              )
            : gText(
                gender,
                "خطواتكِ الصغيرة اليوم تبني عادة الغد؛ اختاري عادة واحدة فقط للتركيز عليها.",
                "خطواتك الصغيرة اليوم تبني عادة الغد؛ اختر عادة واحدة فقط للتركيز عليها."
              )}
        </p>
      </section>
    </div>
  );
}
