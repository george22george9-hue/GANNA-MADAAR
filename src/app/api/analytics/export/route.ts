import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getDb } from "@/db";
import {
  habits,
  habitLogs,
  studySessions,
  workouts,
  dailyCheckins,
  tasks,
  prayerLogs,
} from "@/db/schema";
import { and, eq, gte, lte } from "drizzle-orm";
import { getTodayISO } from "@/lib/dates";
import { getProfileConfig } from "@/lib/profile-config";

function escapeCsv(val: string | number | null | undefined): string {
  const s = val == null ? "" : String(val);
  if (s.includes(",") || s.includes('"') || s.includes("\n")) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export async function GET(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "غير مصرح" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const monthStr = searchParams.get("month") || getTodayISO().slice(0, 7);
  const [y, m] = monthStr.split("-").map(Number);
  const year = y || new Date().getFullYear();
  const month = m || new Date().getMonth() + 1;
  const mm = String(month).padStart(2, "0");
  const daysInMonth = new Date(year, month, 0).getDate();
  const start = `${year}-${mm}-01`;
  const end = `${year}-${mm}-${String(daysInMonth).padStart(2, "0")}`;

  const cfg = getProfileConfig(user.religion, user.gender);
  const db = await getDb();

  const [userHabits, logs, sessions, userWorkouts, checkins, userTasks, prayers] =
    await Promise.all([
      db.select().from(habits).where(and(eq(habits.userId, user.id), eq(habits.isActive, true))),
      db.select().from(habitLogs).where(and(eq(habitLogs.userId, user.id), gte(habitLogs.date, start), lte(habitLogs.date, end))),
      db.select().from(studySessions).where(and(eq(studySessions.userId, user.id), gte(studySessions.date, start), lte(studySessions.date, end))),
      db.select().from(workouts).where(and(eq(workouts.userId, user.id), gte(workouts.date, start), lte(workouts.date, end))),
      db.select().from(dailyCheckins).where(and(eq(dailyCheckins.userId, user.id), gte(dailyCheckins.date, start), lte(dailyCheckins.date, end))),
      db.select().from(tasks).where(and(eq(tasks.userId, user.id), gte(tasks.dueDate, start), lte(tasks.dueDate, end))),
      db.select().from(prayerLogs).where(and(eq(prayerLogs.userId, user.id), gte(prayerLogs.date, start), lte(prayerLogs.date, end))),
    ]);

  const headers = [
    "التاريخ",
    "الصلوات المسجلة",
    "نسبة العادات (%)",
    "ساعات الدراسة",
    "أكواب الماء",
    "ساعات النوم",
    "التمارين",
    "المهام المنجزة",
    "المزاج (1-5)",
    "التركيز اليومي",
    "الامتنان والملاحظات",
  ];

  const rows: string[] = [headers.map(escapeCsv).join(",")];

  for (let d = 1; d <= daysInMonth; d++) {
    const date = `${year}-${mm}-${String(d).padStart(2, "0")}`;
    const prayersDone = prayers.filter((p) => p.date === date && p.status !== "unlogged").length;
    const habitsDone = logs.filter((l) => l.date === date).length;
    const habitRate = userHabits.length > 0 ? Math.min(100, Math.round((habitsDone / userHabits.length) * 100)) : 0;
    const studyHours = (
      sessions.filter((s) => s.date === date).reduce((s, x) => s + x.durationMinutes, 0) / 60
    ).toFixed(1);
    const checkin = checkins.find((c) => c.date === date);
    const dayWorkouts = userWorkouts.filter((w) => w.date === date && !w.isRestDay).map((w) => w.splitName).join(" / ");
    const tasksDone = userTasks.filter((t) => t.dueDate === date && t.completed).length;

    rows.push(
      [
        date,
        `${prayersDone}/${cfg.prayers.length}`,
        habitRate,
        studyHours,
        checkin?.waterCups ?? 0,
        checkin?.sleepHours ?? "",
        dayWorkouts || "—",
        tasksDone,
        checkin?.mood ?? "",
        checkin?.todaysFocus ?? "",
        checkin?.gratitude || checkin?.reflection || "",
      ]
        .map(escapeCsv)
        .join(",")
    );
  }

  // UTF-8 BOM (\uFEFF) so Microsoft Excel opens Arabic columns cleanly
  const csvContent = "\uFEFF" + rows.join("\r\n");

  return new NextResponse(csvContent, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="GANNA-Report-${year}-${mm}.csv"`,
    },
  });
}
