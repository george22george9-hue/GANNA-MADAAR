import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getDb } from "@/db";
import { goals, goalMilestones, learningItems, journalEntries } from "@/db/schema";
import { and, desc, eq } from "drizzle-orm";
import { getTodayISO } from "@/lib/dates";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "غير مصرح" }, { status: 401 });

  const db = await getDb();
  const [userGoals, milestones, learning, journals] = await Promise.all([
    db.select().from(goals).where(eq(goals.userId, user.id)),
    db.select().from(goalMilestones).where(eq(goalMilestones.userId, user.id)),
    db.select().from(learningItems).where(eq(learningItems.userId, user.id)),
    db
      .select()
      .from(journalEntries)
      .where(eq(journalEntries.userId, user.id))
      .orderBy(desc(journalEntries.date)),
  ]);

  return NextResponse.json({ goals: userGoals, milestones, learning, journals });
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "غير مصرح" }, { status: 401 });

  const body = await req.json();
  const db = await getDb();

  if (body.action === "add_goal") {
    const [created] = await db
      .insert(goals)
      .values({
        userId: user.id,
        title: String(body.title).trim(),
        category: body.category || "personal_growth",
        timeframe: body.timeframe || "monthly",
        targetDate: body.targetDate || null,
      })
      .returning();
    return NextResponse.json({ goal: created }, { status: 201 });
  }

  if (body.action === "add_milestone") {
    const [created] = await db
      .insert(goalMilestones)
      .values({
        userId: user.id,
        goalId: body.goalId,
        title: String(body.title).trim(),
      })
      .returning();
    return NextResponse.json({ milestone: created }, { status: 201 });
  }

  if (body.action === "add_learning") {
    const [created] = await db
      .insert(learningItems)
      .values({
        userId: user.id,
        type: body.type || "book",
        title: String(body.title).trim(),
        authorOrSource: body.authorOrSource || null,
        totalUnits: Math.max(1, Number(body.totalUnits) || 100),
        completedUnits: Math.max(0, Number(body.completedUnits) || 0),
        status: body.status || "in_progress",
        notes: body.notes || null,
      })
      .returning();
    return NextResponse.json({ item: created }, { status: 201 });
  }

  if (body.action === "add_journal") {
    const [created] = await db
      .insert(journalEntries)
      .values({
        userId: user.id,
        date: body.date || getTodayISO(),
        title: body.title || null,
        content: String(body.content).trim(),
        mood: body.mood ? Number(body.mood) : null,
      })
      .returning();
    return NextResponse.json({ journal: created }, { status: 201 });
  }

  return NextResponse.json({ error: "إجراء غير معروف" }, { status: 400 });
}

export async function PATCH(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "غير مصرح" }, { status: 401 });

  const body = await req.json();
  const db = await getDb();

  if (body.type === "goal") {
    const [updated] = await db
      .update(goals)
      .set({ completed: Boolean(body.completed) })
      .where(and(eq(goals.id, body.id), eq(goals.userId, user.id)))
      .returning();
    return NextResponse.json({ goal: updated });
  }

  if (body.type === "milestone") {
    const [updated] = await db
      .update(goalMilestones)
      .set({ completed: Boolean(body.completed) })
      .where(and(eq(goalMilestones.id, body.id), eq(goalMilestones.userId, user.id)))
      .returning();
    return NextResponse.json({ milestone: updated });
  }

  if (body.type === "learning") {
    const updates: Record<string, unknown> = {};
    if (typeof body.completedUnits === "number") updates.completedUnits = Math.max(0, body.completedUnits);
    if (typeof body.status === "string") updates.status = body.status;
    if (typeof body.notes === "string") updates.notes = body.notes;
    const [updated] = await db
      .update(learningItems)
      .set(updates)
      .where(and(eq(learningItems.id, body.id), eq(learningItems.userId, user.id)))
      .returning();
    return NextResponse.json({ item: updated });
  }

  return NextResponse.json({ error: "نوع غير معروف" }, { status: 400 });
}

export async function DELETE(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "غير مصرح" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const type = searchParams.get("type");
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "المعرف مطلوب" }, { status: 400 });

  const db = await getDb();
  if (type === "goal") {
    await db.delete(goals).where(and(eq(goals.id, id), eq(goals.userId, user.id)));
  } else if (type === "learning") {
    await db
      .delete(learningItems)
      .where(and(eq(learningItems.id, id), eq(learningItems.userId, user.id)));
  } else if (type === "journal") {
    await db
      .delete(journalEntries)
      .where(and(eq(journalEntries.id, id), eq(journalEntries.userId, user.id)));
  }

  return NextResponse.json({ ok: true });
}
