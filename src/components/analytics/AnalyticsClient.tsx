"use client";

import React, { useEffect, useState } from "react";
import { BarChart3, TrendingUp, Award, Droplets, Moon, BookOpen, Dumbbell } from "lucide-react";
import { gText } from "@/lib/gender";

interface AnalyticsData {
  dailySeries: {
    date: string;
    dayName: string;
    habitRate: number;
    studyHours: number;
    waterCups: number;
    sleepHours: number;
    tasksDone: number;
  }[];
  summary: {
    habitCompletionRate: number;
    thisWeekStudyHours: number;
    prevWeekStudyHours: number;
    thisWeekHabitsCount: number;
    prevWeekHabitsCount: number;
    workoutsCount30d: number;
    avgSleepHours: number;
    avgWaterCups: number;
    goalsCompleted: number;
    goalsTotal: number;
    bestDayName: string;
  };
}

export function AnalyticsClient({ gender = "female" }: { gender?: "female" | "male" }) {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/analytics")
      .then((r) => r.json())
      .then((d) => {
        setData(d);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  if (loading) {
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

  const { dailySeries, summary } = data;
  const maxStudy = Math.max(1, ...dailySeries.map((d) => d.studyHours));
  const studyDiff = Number(
    (summary.thisWeekStudyHours - summary.prevWeekStudyHours).toFixed(1)
  );

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <BarChart3 className="w-6 h-6" style={{ color: "var(--sage)" }} />
          <span>التحليلات والرؤى</span>
        </h1>
        <p className="text-sm mt-1" style={{ color: "var(--text-secondary)" }}>
          {gText(
            gender,
            "نظرة لطيفة على تقدمكِ الأسبوعي والشهري لمساعدتكِ على التوازن.",
            "نظرة لطيفة على تقدمك الأسبوعي والشهري لمساعدتك على التوازن."
          )}
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="card-surface p-4 space-y-1">
          <span className="text-xs flex items-center gap-1" style={{ color: "var(--text-secondary)" }}>
            <TrendingUp className="w-3.5 h-3.5" style={{ color: "var(--sage)" }} />
            إنجاز العادات (الأسبوع)
          </span>
          <p className="text-2xl font-bold">{summary.habitCompletionRate}%</p>
          <p className="text-[11px]" style={{ color: "var(--text-muted)" }}>
            {summary.thisWeekHabitsCount} تسجيل مقابل {summary.prevWeekHabitsCount} الأسبوع الماضي
          </p>
        </div>

        <div className="card-surface p-4 space-y-1">
          <span className="text-xs flex items-center gap-1" style={{ color: "var(--text-secondary)" }}>
            <BookOpen className="w-3.5 h-3.5" style={{ color: "var(--sage)" }} />
            ساعات الدراسة
          </span>
          <p className="text-2xl font-bold">{summary.thisWeekStudyHours} س</p>
          <p className="text-[11px]" style={{ color: "var(--text-muted)" }}>
            {studyDiff >= 0 ? `+${studyDiff}` : studyDiff} س عن الأسبوع الماضي
          </p>
        </div>

        <div className="card-surface p-4 space-y-1">
          <span className="text-xs flex items-center gap-1" style={{ color: "var(--text-secondary)" }}>
            <Dumbbell className="w-3.5 h-3.5" style={{ color: "var(--rose)" }} />
            التمارين (30 يومًا)
          </span>
          <p className="text-2xl font-bold">{summary.workoutsCount30d}</p>
          <p className="text-[11px]" style={{ color: "var(--text-muted)" }}>
            تقدم الأهداف: {summary.goalsCompleted} / {summary.goalsTotal}
          </p>
        </div>

        <div className="card-surface p-4 space-y-1">
          <span className="text-xs flex items-center gap-1" style={{ color: "var(--text-secondary)" }}>
            <Award className="w-3.5 h-3.5" style={{ color: "var(--rose)" }} />
            أفضل يوم إنتاجية
          </span>
          <p className="text-2xl font-bold">{summary.bestDayName}</p>
          <p className="text-[11px]" style={{ color: "var(--text-muted)" }}>
            <Moon className="w-3 h-3 inline me-1" />
            متوسط النوم: {summary.avgSleepHours} س • <Droplets className="w-3 h-3 inline me-1" />
            {summary.avgWaterCups} أكواب
          </p>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <section className="card-surface p-5 sm:p-6">
          <h2 className="text-base font-bold mb-6">نسبة إنجاز العادات (آخر 7 أيام)</h2>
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
          <h2 className="text-base font-bold mb-6">ساعات الدراسة اليومية (آخر 7 أيام)</h2>
          <div className="flex items-end justify-between gap-2 h-44 pt-4">
            {dailySeries.map((d) => {
              const pct = Math.round((d.studyHours / maxStudy) * 100);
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
          {summary.habitCompletionRate >= 70
            ? gText(
                gender,
                "استمراريتكِ هذا الأسبوع رائعة ومتزنة، حافظي على هذا الإيقاع الهادئ.",
                "استمراريتك هذا الأسبوع رائعة ومتزنة، حافظ على هذا الإيقاع الهادئ."
              )
            : gText(
                gender,
                "خطواتكِ الصغيرة اليوم تبني عادة الغد؛ اختاري عادة واحدة فقط للتركيز عليها غدًا.",
                "خطواتك الصغيرة اليوم تبني عادة الغد؛ اختر عادة واحدة فقط للتركيز عليها غدًا."
              )}
        </p>
      </section>
    </div>
  );
}
