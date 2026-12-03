import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getDb } from "@/db";
import {
  prayerLogs,
  customWorships,
  customWorshipLogs,
  dailyCheckins,
} from "@/db/schema";
import { and, eq, gte, lte } from "drizzle-orm";
import { addDaysISO, getTodayISO } from "@/lib/dates";

export async function GET(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "غير مصرح" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const date = searchParams.get("date") || getTodayISO();
  const startDate = addDaysISO(date, -29);

  const db = await getDb();
  const [logs, worships, worshipLogs, checkinRows] = await Promise.all([
    db
      .select()
      .from(prayerLogs)
      .where(
        and(
          eq(prayerLogs.userId, user.id),
          gte(prayerLogs.date, startDate),
          lte(prayerLogs.date, date)
        )
      ),
    db
      .select()
      .from(customWorships)
      .where(and(eq(customWorships.userId, user.id), eq(customWorships.isActive, true))),
    db
      .select()
      .from(customWorshipLogs)
      .where(and(eq(customWorshipLogs.userId, user.id), eq(customWorshipLogs.date, date))),
    db
      .select()
      .from(dailyCheckins)
      .where(
        and(
          eq(dailyCheckins.userId, user.id),
          gte(dailyCheckins.date, addDaysISO(date, -6)),
          lte(dailyCheckins.date, date)
        )
      ),
  ]);

  return NextResponse.json({
    logs,
    worships,
    worshipLogs,
    weeklyCheckins: checkinRows,
  });
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "غير مصرح" }, { status: 401 });

  const body = await req.json();
  const db = await getDb();

  if (body.action === "log_prayer") {
    const { date = getTodayISO(), prayer, status } = body;
    const [existing] = await db
      .select()
      .from(prayerLogs)
      .where(
        and(
          eq(prayerLogs.userId, user.id),
          eq(prayerLogs.date, date),
          eq(prayerLogs.prayer, prayer)
        )
      )
      .limit(1);

    if (existing) {
      const [updated] = await db
        .update(prayerLogs)
        .set({ status, updatedAt: new Date() })
        .where(eq(prayerLogs.id, existing.id))
        .returning();
      return NextResponse.json({ log: updated });
    } else {
      const [created] = await db
        .insert(prayerLogs)
        .values({ userId: user.id, date, prayer, status })
        .returning();
      return NextResponse.json({ log: created });
    }
  }

  if (body.action === "add_worship") {
    const [created] = await db
      .insert(customWorships)
      .values({
        userId: user.id,
        title: String(body.title).trim(),
        targetPerWeek: Number(body.targetPerWeek) || 7,
      })
      .returning();
    return NextResponse.json({ worship: created }, { status: 201 });
  }

  if (body.action === "toggle_worship") {
    const { worshipId, date = getTodayISO() } = body;
    const [existing] = await db
      .select()
      .from(customWorshipLogs)
      .where(
        and(
          eq(customWorshipLogs.userId, user.id),
          eq(customWorshipLogs.worshipId, worshipId),
          eq(customWorshipLogs.date, date)
        )
      )
      .limit(1);

    if (existing) {
      await db.delete(customWorshipLogs).where(eq(customWorshipLogs.id, existing.id));
      return NextResponse.json({ completed: false });
    } else {
      await db
        .insert(customWorshipLogs)
        .values({ userId: user.id, worshipId, date, completed: true });
      return NextResponse.json({ completed: true });
    }
  }

  if (body.action === "delete_worship") {
    await db
      .delete(customWorships)
      .where(and(eq(customWorships.id, body.id), eq(customWorships.userId, user.id)));
    return NextResponse.json({ ok: true });
  }

  return NextResponse.json({ error: "إجراء غير معروف" }, { status: 400 });
}
