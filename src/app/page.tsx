import { getCurrentUser } from "@/lib/auth";
import { getDb } from "@/db";
import {
  dailyCheckins,
  prayerLogs,
  tasks,
  habits,
  habitLogs,
  studySessions,
  workouts,
  workoutSplits,
} from "@/db/schema";
import { and, asc, eq } from "drizzle-orm";
import { getTodayISO, formatHijriArabic, formatGregorianArabic } from "@/lib/dates";
import { computePrayerTimes } from "@/lib/prayer-times";
import { AppShell } from "@/components/ui/AppShell";
import { DashboardClient } from "@/components/dashboard/DashboardClient";
import { LandingPage } from "@/components/landing/LandingPage";
import { DEFAULT_DASHBOARD_SECTIONS } from "@/config/app";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const user = await getCurrentUser();
  if (!user) {
    return <LandingPage />;
  }

  const today = getTodayISO();
  const db = await getDb();

  const [
    [checkin],
    todayPrayers,
    todayTasks,
    activeHabits,
    todayHabitLogs,
    todayStudy,
    todayWorkouts,
    splits,
  ] = await Promise.all([
    db
      .select()
      .from(dailyCheckins)
      .where(and(eq(dailyCheckins.userId, user.id), eq(dailyCheckins.date, today)))
      .limit(1),
    db
      .select()
      .from(prayerLogs)
      .where(and(eq(prayerLogs.userId, user.id), eq(prayerLogs.date, today))),
    db
      .select()
      .from(tasks)
      .where(and(eq(tasks.userId, user.id), eq(tasks.dueDate, today)))
      .orderBy(asc(tasks.completed)),
    db
      .select()
      .from(habits)
      .where(and(eq(habits.userId, user.id), eq(habits.isActive, true))),
    db
      .select()
      .from(habitLogs)
      .where(and(eq(habitLogs.userId, user.id), eq(habitLogs.date, today))),
    db
      .select()
      .from(studySessions)
      .where(and(eq(studySessions.userId, user.id), eq(studySessions.date, today))),
    db
      .select()
      .from(workouts)
      .where(and(eq(workouts.userId, user.id), eq(workouts.date, today))),
    db.select().from(workoutSplits).where(eq(workoutSplits.userId, user.id)),
  ]);

  const prayerTimes = computePrayerTimes(
    user.latitude,
    user.longitude,
    new Date(),
    user.prayerOffsets,
    user.city
  );

  const dayOfWeek = new Date().getDay();
  const todaySplit = splits.find((s) => s.dayOfWeek === dayOfWeek) ?? null;

  const sections =
    user.dashboardSections && user.dashboardSections.length > 0
      ? user.dashboardSections
      : [...DEFAULT_DASHBOARD_SECTIONS];

  return (
    <AppShell appName={user.appName} userName={user.name}>
      <DashboardClient
        user={{
          name: user.name,
          religion: (user.religion as "muslim" | "christian") || "muslim",
          gender: (user.gender as "female" | "male") || "female",
          waterGoalCups: user.waterGoalCups,
          weeklyStudyGoalHours: user.weeklyStudyGoalHours,
        }}
        today={today}
        hijriDate={formatHijriArabic()}
        gregorianDate={formatGregorianArabic()}
        initialCheckin={checkin ?? null}
        initialPrayers={todayPrayers}
        prayerTimes={{
          formatted: prayerTimes.formatted,
          nextPrayer: prayerTimes.nextPrayer,
        }}
        initialTasks={todayTasks}
        habits={activeHabits}
        initialHabitLogs={todayHabitLogs}
        studyMinutesToday={todayStudy.reduce((s, x) => s + x.durationMinutes, 0)}
        todayWorkout={todayWorkouts[0] ?? null}
        todaySplit={todaySplit}
        sections={sections}
      />
    </AppShell>
  );
}
