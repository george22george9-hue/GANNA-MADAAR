import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getDb } from "@/db";
import { habits, habitLogs } from "@/db/schema";
import { and, eq, gte } from "drizzle-orm";
import { addDaysISO, getTodayISO } from "@/lib/dates";

export async function GET(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "غير مصرح" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const date = searchParams.get("date") || getTodayISO();
  const start = addDaysISO(date, -30);

  const db = await getDb();
  const [userHabits, logs] = await Promise.all([
    db.select().from(habits).where(eq(habits.userId, user.id)),
    db
      .select()
      .from(habitLogs)
      .where(and(eq(habitLogs.userId, user.id), gte(habitLogs.date, start))),
  ]);

  return NextResponse.json({ habits: userHabits, logs });
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "غير مصرح" }, { status: 401 });

  const body = await req.json();
  const db = await getDb();

  if (body.action === "toggle_log") {
    const { habitId, date = getTodayISO(), targetCount = 1 } = body;
    const [existing] = await db
      .select()
      .from(habitLogs)
      .where(
        and(
          eq(habitLogs.userId, user.id),
          eq(habitLogs.habitId, habitId),
          eq(habitLogs.date, date)
        )
      )
      .limit(1);

    if (existing) {
      if (existing.count >= targetCount) {
        await db.delete(habitLogs).where(eq(habitLogs.id, existing.id));
        return NextResponse.json({ count: 0 });
      } else {
        const [updated] = await db
          .update(habitLogs)
          .set({ count: existing.count + 1 })
          .where(eq(habitLogs.id, existing.id))
          .returning();
        return NextResponse.json({ count: updated.count });
      }
    } else {
      const [created] = await db
        .insert(habitLogs)
        .values({ userId: user.id, habitId, date, count: 1 })
        .returning();
      return NextResponse.json({ count: created.count });
    }
  }

  const title = String(body.title || "").trim();
  if (!title) {
    return NextResponse.json({ error: "اسم العادة مطلوب" }, { status: 400 });
  }

  const [created] = await db
    .insert(habits)
    .values({
      userId: user.id,
      title,
      category: body.category || "general",
      targetDays: Array.isArray(body.targetDays) ? body.targetDays : [0, 1, 2, 3, 4, 5, 6],
      targetCount: Math.max(1, Number(body.targetCount) || 1),
    })
    .returning();

  return NextResponse.json({ habit: created }, { status: 201 });
}

export async function PATCH(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "غير مصرح" }, { status: 401 });

  const body = await req.json();
  const db = await getDb();

  const updates: Record<string, unknown> = {};
  if (typeof body.title === "string" && body.title.trim()) updates.title = body.title.trim();
  if (typeof body.category === "string") updates.category = body.category;
  if (Array.isArray(body.targetDays)) updates.targetDays = body.targetDays;
  if (typeof body.targetCount === "number") updates.targetCount = Math.max(1, body.targetCount);
  if (typeof body.isActive === "boolean") updates.isActive = body.isActive;

  const [updated] = await db
    .update(habits)
    .set(updates)
    .where(and(eq(habits.id, body.id), eq(habits.userId, user.id)))
    .returning();

  return NextResponse.json({ habit: updated });
}

export async function DELETE(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "غير مصرح" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "المعرف مطلوب" }, { status: 400 });

  const db = await getDb();
  await db.delete(habits).where(and(eq(habits.id, id), eq(habits.userId, user.id)));
  return NextResponse.json({ ok: true });
}
