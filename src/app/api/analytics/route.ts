import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getDb } from "@/db";
import {
  habits,
  habitLogs,
  studySessions,
  workouts,
  dailyCheckins,
  goals,
  tasks,
  prayerLogs,
} from "@/db/schema";
import { and, eq, gte, lte } from "drizzle-orm";
import { addDaysISO, getLastNDays, getTodayISO, ARABIC_DAYS_SHORT } from "@/lib/dates";
import { getProfileConfig } from "@/lib/profile-config";

function getMonthBounds(monthStr: string) {
  const [y, m] = monthStr.split("-").map(Number);
  const year = y || new Date().getFullYear();
  const month = m || new Date().getMonth() + 1;
  const daysInMonth = new Date(year, month, 0).getDate();
  const mm = String(month).padStart(2, "0");
  const start = `${year}-${mm}-01`;
  const end = `${year}-${mm}-${String(daysInMonth).padStart(2, "0")}`;
  const days: string[] = [];
  for (let d = 1; d <= daysInMonth; d++) {
    days.push(`${year}-${mm}-${String(d).padStart(2, "0")}`);
  }
  return { start, end, days, daysInMonth, monthKey: `${year}-${mm}` };
}

export async function GET(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "غير مصرح" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const today = getTodayISO();
  const requestedMonth = searchParams.get("month") || today.slice(0, 7);
  const { start, end, days, monthKey } = getMonthBounds(requestedMonth);

  const last7 = getLastNDays(7, today);
  const prev7 = getLastNDays(7, addDaysISO(today, -7));
  const cfg = getProfileConfig(user.religion, user.gender);
  const totalPrayersPerDay = cfg.prayers.length;

  const db = await getDb();
  const [userHabits, logs, sessions, userWorkouts, checkins, userGoals, userTasks, prayers] =
    await Promise.all([
      db.select().from(habits).where(and(eq(habits.userId, user.id), eq(habits.isActive, true))),
      db
        .select()
        .from(habitLogs)
        .where(and(eq(habitLogs.userId, user.id), gte(habitLogs.date, start), lte(habitLogs.date, end))),
      db
        .select()
        .from(studySessions)
        .where(and(eq(studySessions.userId, user.id), gte(studySessions.date, start), lte(studySessions.date, end))),
      db
        .select()
        .from(workouts)
        .where(and(eq(workouts.userId, user.id), gte(workouts.date, start), lte(workouts.date, end))),
      db
        .select()
        .from(dailyCheckins)
        .where(and(eq(dailyCheckins.userId, user.id), gte(dailyCheckins.date, start), lte(dailyCheckins.date, end))),
      db.select().from(goals).where(eq(goals.userId, user.id)),
      db
        .select()
        .from(tasks)
        .where(and(eq(tasks.userId, user.id), gte(tasks.dueDate, start), lte(tasks.dueDate, end))),
      db
        .select()
        .from(prayerLogs)
        .where(and(eq(prayerLogs.userId, user.id), gte(prayerLogs.date, start), lte(prayerLogs.date, end))),
    ]);

  const monthlySeries = days.map((d) => {
    const dayHabitsDone = logs.filter((l) => l.date === d).length;
    const habitRate =
      userHabits.length > 0 ? Math.min(100, Math.round((dayHabitsDone / userHabits.length) * 100)) : 0;
    const studyMinutes = sessions
      .filter((s) => s.date === d)
      .reduce((sum, s) => sum + s.durationMinutes, 0);
    const checkin = checkins.find((c) => c.date === d);
    const tasksDone = userTasks.filter((t) => t.dueDate === d && t.completed).length;
    const prayersDone = prayers.filter(
      (p) => p.date === d && p.status !== "unlogged"
    ).length;
    const prayerRate = Math.min(100, Math.round((prayersDone / Math.max(1, totalPrayersPerDay)) * 100));

    const dt = new Date(d + "T12:00:00");
    return {
      date: d,
      dayNum: Number(d.slice(8)),
      dayName: ARABIC_DAYS_SHORT[dt.getDay()],
      habitRate,
      studyHours: Number((studyMinutes / 60).toFixed(1)),
      waterCups: checkin?.waterCups ?? 0,
      sleepHours: checkin?.sleepHours ?? 0,
      tasksDone,
      prayersDone,
      prayerRate,
    };
  });

  // Last 7 days slice (or last 7 active days of selected month)
  const dailySeries =
    monthKey === today.slice(0, 7)
      ? last7.map((d) => {
          const found = monthlySeries.find((m) => m.date === d);
          if (found) return found;
          const dt = new Date(d + "T12:00:00");
          return {
            date: d,
            dayNum: Number(d.slice(8)),
            dayName: ARABIC_DAYS_SHORT[dt.getDay()],
            habitRate: 0,
            studyHours: 0,
            waterCups: 0,
            sleepHours: 0,
            tasksDone: 0,
            prayersDone: 0,
            prayerRate: 0,
          };
        })
      : monthlySeries.slice(-7);

  const monthStudyHrs = sessions.reduce((sum, s) => sum + s.durationMinutes, 0) / 60;
  const thisWeekStudyHrs =
    sessions
      .filter((s) => last7.includes(s.date))
      .reduce((sum, s) => sum + s.durationMinutes, 0) / 60;
  const prevWeekStudyHrs =
    sessions
      .filter((s) => prev7.includes(s.date))
      .reduce((sum, s) => sum + s.durationMinutes, 0) / 60;

  const thisWeekHabits = logs.filter((l) => last7.includes(l.date)).length;
  const prevWeekHabits = logs.filter((l) => prev7.includes(l.date)).length;

  const avgSleep =
    checkins.filter((c) => c.sleepHours != null).length > 0
      ? checkins
          .filter((c) => c.sleepHours != null)
          .reduce((s, c) => s + (c.sleepHours ?? 0), 0) /
        checkins.filter((c) => c.sleepHours != null).length
      : 0;

  const avgWater =
    checkins.length > 0
      ? checkins.reduce((s, c) => s + c.waterCups, 0) / checkins.length
      : 0;

  const bestDay = [...monthlySeries].sort(
    (a, b) => b.habitRate + b.tasksDone * 10 + b.prayerRate - (a.habitRate + a.tasksDone * 10 + a.prayerRate)
  )[0];

  const completedGoals = userGoals.filter((g) => g.completed).length;
  const monthHabitRate =
    userHabits.length > 0 && monthlySeries.length > 0
      ? Math.min(100, Math.round((logs.length / (userHabits.length * monthlySeries.length)) * 100))
      : 0;

  return NextResponse.json({
    month: monthKey,
    dailySeries,
    monthlySeries,
    summary: {
      habitCompletionRate:
        userHabits.length > 0
          ? Math.min(100, Math.round((thisWeekHabits / (userHabits.length * 7)) * 100))
          : 0,
      monthHabitRate,
      monthStudyHours: Number(monthStudyHrs.toFixed(1)),
      thisWeekStudyHours: Number(thisWeekStudyHrs.toFixed(1)),
      prevWeekStudyHours: Number(prevWeekStudyHrs.toFixed(1)),
      thisWeekHabitsCount: thisWeekHabits,
      prevWeekHabitsCount: prevWeekHabits,
      workoutsCount30d: userWorkouts.filter((w) => !w.isRestDay).length,
      avgSleepHours: Number(avgSleep.toFixed(1)),
      avgWaterCups: Number(avgWater.toFixed(1)),
      tasksCompleted: userTasks.filter((t) => t.completed).length,
      tasksTotal: userTasks.length,
      prayersLogged: prayers.filter((p) => p.status !== "unlogged").length,
      goalsCompleted: completedGoals,
      goalsTotal: userGoals.length,
      bestDayName: bestDay?.dayName || "—",
      bestDayDate: bestDay?.date || "",
    },
  });
}
