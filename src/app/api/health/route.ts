import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getDb } from "@/db";
import {
  workouts,
  workoutSplits,
  meals,
  bodyMeasurements,
  dailyCheckins,
} from "@/db/schema";
import { and, desc, eq, gte } from "drizzle-orm";
import { addDaysISO, getTodayISO } from "@/lib/dates";

export async function GET(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "غير مصرح" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const date = searchParams.get("date") || getTodayISO();
  const start = addDaysISO(date, -29);

  const db = await getDb();
  const [userWorkouts, splits, userMeals, measurements, recentCheckins] =
    await Promise.all([
      db
        .select()
        .from(workouts)
        .where(eq(workouts.userId, user.id))
        .orderBy(desc(workouts.date)),
      db.select().from(workoutSplits).where(eq(workoutSplits.userId, user.id)),
      db
        .select()
        .from(meals)
        .where(and(eq(meals.userId, user.id), eq(meals.date, date))),
      db
        .select()
        .from(bodyMeasurements)
        .where(eq(bodyMeasurements.userId, user.id))
        .orderBy(desc(bodyMeasurements.date)),
      db
        .select()
        .from(dailyCheckins)
        .where(and(eq(dailyCheckins.userId, user.id), gte(dailyCheckins.date, start)))
        .orderBy(desc(dailyCheckins.date)),
    ]);

  return NextResponse.json({
    workouts: userWorkouts,
    splits,
    meals: userMeals,
    measurements,
    recentCheckins,
  });
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "غير مصرح" }, { status: 401 });

  const body = await req.json();
  const db = await getDb();

  if (body.action === "log_workout") {
    const [created] = await db
      .insert(workouts)
      .values({
        userId: user.id,
        date: body.date || getTodayISO(),
        splitName: String(body.splitName || "تمرين اليوم"),
        durationMinutes: Number(body.durationMinutes) || 45,
        isRestDay: Boolean(body.isRestDay),
        exercises: Array.isArray(body.exercises) ? body.exercises : [],
        notes: body.notes || null,
      })
      .returning();
    return NextResponse.json({ workout: created }, { status: 201 });
  }

  if (body.action === "update_split") {
    const { dayOfWeek, title, isRestDay } = body;
    const [existing] = await db
      .select()
      .from(workoutSplits)
      .where(
        and(
          eq(workoutSplits.userId, user.id),
          eq(workoutSplits.dayOfWeek, dayOfWeek)
        )
      )
      .limit(1);

    if (existing) {
      const [updated] = await db
        .update(workoutSplits)
        .set({ title, isRestDay: Boolean(isRestDay) })
        .where(eq(workoutSplits.id, existing.id))
        .returning();
      return NextResponse.json({ split: updated });
    } else {
      const [created] = await db
        .insert(workoutSplits)
        .values({ userId: user.id, dayOfWeek, title, isRestDay: Boolean(isRestDay) })
        .returning();
      return NextResponse.json({ split: created });
    }
  }

  if (body.action === "add_meal") {
    const [created] = await db
      .insert(meals)
      .values({
        userId: user.id,
        date: body.date || getTodayISO(),
        mealType: body.mealType || "breakfast",
        title: String(body.title).trim(),
        protein: body.protein ? Number(body.protein) : null,
        calories: body.calories ? Number(body.calories) : null,
        isPlanned: Boolean(body.isPlanned),
      })
      .returning();
    return NextResponse.json({ meal: created }, { status: 201 });
  }

  if (body.action === "add_measurement") {
    const [created] = await db
      .insert(bodyMeasurements)
      .values({
        userId: user.id,
        date: body.date || getTodayISO(),
        waist: body.waist ? Number(body.waist) : null,
        hips: body.hips ? Number(body.hips) : null,
        chest: body.chest ? Number(body.chest) : null,
        notes: body.notes || null,
      })
      .returning();
    return NextResponse.json({ measurement: created }, { status: 201 });
  }

  return NextResponse.json({ error: "إجراء غير معروف" }, { status: 400 });
}

export async function DELETE(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "غير مصرح" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const type = searchParams.get("type");
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "المعرف مطلوب" }, { status: 400 });

  const db = await getDb();
  if (type === "workout") {
    await db.delete(workouts).where(and(eq(workouts.id, id), eq(workouts.userId, user.id)));
  } else if (type === "meal") {
    await db.delete(meals).where(and(eq(meals.id, id), eq(meals.userId, user.id)));
  }

  return NextResponse.json({ ok: true });
}
