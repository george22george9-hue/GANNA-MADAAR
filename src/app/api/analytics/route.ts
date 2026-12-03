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
} from "@/db/schema";
import { and, eq, gte } from "drizzle-orm";
import { addDaysISO, getLastNDays, getTodayISO, ARABIC_DAYS_SHORT } from "@/lib/dates";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "غير مصرح" }, { status: 401 });

  const today = getTodayISO();
  const start30 = addDaysISO(today, -29);
  const last7 = getLastNDays(7, today);
  const prev7 = getLastNDays(7, addDaysISO(today, -7));

  const db = await getDb();
  const [userHabits, logs, sessions, userWorkouts, checkins, userGoals, userTasks] =
    await Promise.all([
      db.select().from(habits).where(and(eq(habits.userId, user.id), eq(habits.isActive, true))),
      db
        .select()
        .from(habitLogs)
        .where(and(eq(habitLogs.userId, user.id), gte(habitLogs.date, start30))),
      db
        .select()
        .from(studySessions)
        .where(and(eq(studySessions.userId, user.id), gte(studySessions.date, start30))),
      db
        .select()
        .from(workouts)
        .where(and(eq(workouts.userId, user.id), gte(workouts.date, start30))),
      db
        .select()
        .from(dailyCheckins)
        .where(and(eq(dailyCheckins.userId, user.id), gte(dailyCheckins.date, start30))),
      db.select().from(goals).where(eq(goals.userId, user.id)),
      db
        .select()
        .from(tasks)
        .where(and(eq(tasks.userId, user.id), gte(tasks.dueDate, start30))),
    ]);

  // Daily breakdown for last 7 days
  const dailySeries = last7.map((d) => {
    const dayHabitsDone = logs.filter((l) => l.date === d).length;
    const habitRate =
      userHabits.length > 0 ? Math.round((dayHabitsDone / userHabits.length) * 100) : 0;
    const studyMinutes = sessions
      .filter((s) => s.date === d)
      .reduce((sum, s) => sum + s.durationMinutes, 0);
    const checkin = checkins.find((c) => c.date === d);
    const tasksDone = userTasks.filter((t) => t.dueDate === d && t.completed).length;

    const dt = new Date(d + "T12:00:00");
    return {
      date: d,
      dayName: ARABIC_DAYS_SHORT[dt.getDay()],
      habitRate,
      studyHours: Number((studyMinutes / 60).toFixed(1)),
      waterCups: checkin?.waterCups ?? 0,
      sleepHours: checkin?.sleepHours ?? 0,
      tasksDone,
    };
  });

  // Week-over-week comparison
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

  const bestDay = [...dailySeries].sort(
    (a, b) => b.habitRate + b.tasksDone * 10 - (a.habitRate + a.tasksDone * 10)
  )[0];

  const completedGoals = userGoals.filter((g) => g.completed).length;

  return NextResponse.json({
    dailySeries,
    summary: {
      habitCompletionRate:
        userHabits.length > 0
          ? Math.min(100, Math.round((thisWeekHabits / (userHabits.length * 7)) * 100))
          : 0,
      thisWeekStudyHours: Number(thisWeekStudyHrs.toFixed(1)),
      prevWeekStudyHours: Number(prevWeekStudyHrs.toFixed(1)),
      thisWeekHabitsCount: thisWeekHabits,
      prevWeekHabitsCount: prevWeekHabits,
      workoutsCount30d: userWorkouts.filter((w) => !w.isRestDay).length,
      avgSleepHours: Number(avgSleep.toFixed(1)),
      avgWaterCups: Number(avgWater.toFixed(1)),
      goalsCompleted: completedGoals,
      goalsTotal: userGoals.length,
      bestDayName: bestDay?.dayName || "—",
    },
  });
}
