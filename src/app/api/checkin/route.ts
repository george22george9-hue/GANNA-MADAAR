import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getDb } from "@/db";
import { dailyCheckins } from "@/db/schema";
import { and, eq } from "drizzle-orm";
import { getTodayISO } from "@/lib/dates";

export async function GET(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "غير مصرح" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const date = searchParams.get("date") || getTodayISO();

  const db = await getDb();
  const [checkin] = await db
    .select()
    .from(dailyCheckins)
    .where(and(eq(dailyCheckins.userId, user.id), eq(dailyCheckins.date, date)))
    .limit(1);

  return NextResponse.json({ checkin: checkin ?? null });
}

export async function PATCH(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "غير مصرح" }, { status: 401 });

  const body = await req.json();
  const date = typeof body.date === "string" ? body.date : getTodayISO();

  const db = await getDb();
  const [existing] = await db
    .select()
    .from(dailyCheckins)
    .where(and(eq(dailyCheckins.userId, user.id), eq(dailyCheckins.date, date)))
    .limit(1);

  const patch: Record<string, unknown> = { updatedAt: new Date() };

  if (typeof body.todaysFocus === "string") patch.todaysFocus = body.todaysFocus;
  if (typeof body.mood === "number") patch.mood = body.mood;
  if (typeof body.energy === "number") patch.energy = body.energy;
  if (typeof body.waterCups === "number") patch.waterCups = Math.max(0, body.waterCups);
  if (typeof body.incrementWater === "number") {
    patch.waterCups = Math.max(0, (existing?.waterCups ?? 0) + body.incrementWater);
  }
  if (typeof body.sleepHours === "number") patch.sleepHours = body.sleepHours;
  if (typeof body.steps === "number") patch.steps = Math.max(0, body.steps);
  if (typeof body.weight === "number" || body.weight === null) patch.weight = body.weight;
  if (typeof body.gratitude === "string") patch.gratitude = body.gratitude;
  if (typeof body.reflection === "string") patch.reflection = body.reflection;
  if (typeof body.dayRating === "number") patch.dayRating = body.dayRating;
  if (typeof body.morningAdhkar === "boolean") patch.morningAdhkar = body.morningAdhkar;
  if (typeof body.eveningAdhkar === "boolean") patch.eveningAdhkar = body.eveningAdhkar;
  if (typeof body.quranPages === "number") patch.quranPages = Math.max(0, body.quranPages);
  if (typeof body.quranAyahs === "number") patch.quranAyahs = Math.max(0, body.quranAyahs);
  if (typeof body.quranReflection === "string") patch.quranReflection = body.quranReflection;
  if (Array.isArray(body.morningRoutineDone)) patch.morningRoutineDone = body.morningRoutineDone;
  if (Array.isArray(body.nightRoutineDone)) patch.nightRoutineDone = body.nightRoutineDone;
  if (Array.isArray(body.weeklyResetDone)) patch.weeklyResetDone = body.weeklyResetDone;

  if (existing) {
    const [updated] = await db
      .update(dailyCheckins)
      .set(patch)
      .where(eq(dailyCheckins.id, existing.id))
      .returning();
    return NextResponse.json({ checkin: updated });
  } else {
    const [created] = await db
      .insert(dailyCheckins)
      .values({
        userId: user.id,
        date,
        ...patch,
      })
      .returning();
    return NextResponse.json({ checkin: created });
  }
}
