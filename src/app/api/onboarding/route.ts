import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getDb } from "@/db";
import { users, habits, subjects, goals, dailyCheckins } from "@/db/schema";
import { eq } from "drizzle-orm";
import { getTodayISO } from "@/lib/dates";

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "غير مصرح" }, { status: 401 });

  const body = await req.json();
  const db = await getDb();
  const today = getTodayISO();

  const userUpdates: Record<string, unknown> = {
    onboardingCompleted: true,
  };
  if (typeof body.heightCm === "number" && body.heightCm > 0) {
    userUpdates.heightCm = body.heightCm;
  }
  if (typeof body.sleepGoalHours === "number" && body.sleepGoalHours > 0) {
    userUpdates.sleepGoalHours = body.sleepGoalHours;
  }
  if (typeof body.waterGoalCups === "number" && body.waterGoalCups > 0) {
    userUpdates.waterGoalCups = body.waterGoalCups;
  }

  await db.update(users).set(userUpdates).where(eq(users.id, user.id));

  if (typeof body.weight === "number" && body.weight > 0) {
    await db
      .insert(dailyCheckins)
      .values({
        userId: user.id,
        date: today,
        weight: body.weight,
      })
      .onConflictDoUpdate({
        target: [dailyCheckins.userId, dailyCheckins.date],
        set: { weight: body.weight, updatedAt: new Date() },
      });
  }

  if (Array.isArray(body.selectedHabits) && body.selectedHabits.length > 0) {
    const validHabits = body.selectedHabits
      .filter((h: { title?: string }) => typeof h?.title === "string" && h.title.trim())
      .map((h: { title: string; category?: string }) => ({
        userId: user.id,
        title: h.title.trim(),
        category: h.category || "general",
        targetDays: [0, 1, 2, 3, 4, 5, 6],
        targetCount: 1,
      }));
    if (validHabits.length > 0) {
      await db.insert(habits).values(validHabits);
    }
  }

  if (typeof body.subjectName === "string" && body.subjectName.trim()) {
    await db.insert(subjects).values({
      userId: user.id,
      name: body.subjectName.trim(),
      color: "#628455",
      targetHours: 10,
    });
  }

  if (typeof body.goalTitle === "string" && body.goalTitle.trim()) {
    await db.insert(goals).values({
      userId: user.id,
      title: body.goalTitle.trim(),
      category: body.goalCategory || "personal_growth",
      timeframe: "monthly",
    });
  }

  return NextResponse.json({ ok: true });
}
