import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getDb } from "@/db";
import { tasks } from "@/db/schema";
import { and, asc, eq, gte, lte } from "drizzle-orm";
import { getTodayISO } from "@/lib/dates";

export async function GET(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "غير مصرح" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const start = searchParams.get("start");
  const end = searchParams.get("end");
  const date = searchParams.get("date");

  const db = await getDb();
  const conditions = [eq(tasks.userId, user.id)];
  if (date) {
    conditions.push(eq(tasks.dueDate, date));
  } else {
    if (start) conditions.push(gte(tasks.dueDate, start));
    if (end) conditions.push(lte(tasks.dueDate, end));
  }

  const list = await db
    .select()
    .from(tasks)
    .where(and(...conditions))
    .orderBy(asc(tasks.completed), asc(tasks.dueDate));

  return NextResponse.json({ tasks: list });
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "غير مصرح" }, { status: 401 });

  const body = await req.json();
  const title = String(body.title || "").trim();
  if (!title) {
    return NextResponse.json({ error: "عنوان المهمة مطلوب" }, { status: 400 });
  }

  const db = await getDb();
  const [created] = await db
    .insert(tasks)
    .values({
      userId: user.id,
      title,
      description: body.description || null,
      dueDate: body.dueDate || getTodayISO(),
      dueTime: body.dueTime || null,
      category: body.category || "personal",
      priority: body.priority || "medium",
      subjectId: body.subjectId || null,
      goalId: body.goalId || null,
    })
    .returning();

  return NextResponse.json({ task: created }, { status: 201 });
}

export async function PATCH(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "غير مصرح" }, { status: 401 });

  const body = await req.json();
  const db = await getDb();

  const updates: Record<string, unknown> = {};
  if (typeof body.completed === "boolean") updates.completed = body.completed;
  if (typeof body.title === "string" && body.title.trim()) updates.title = body.title.trim();
  if (typeof body.dueDate === "string") updates.dueDate = body.dueDate;
  if (typeof body.dueTime === "string" || body.dueTime === null) updates.dueTime = body.dueTime;
  if (typeof body.priority === "string") updates.priority = body.priority;
  if (typeof body.category === "string") updates.category = body.category;

  const [updated] = await db
    .update(tasks)
    .set(updates)
    .where(and(eq(tasks.id, body.id), eq(tasks.userId, user.id)))
    .returning();

  return NextResponse.json({ task: updated });
}

export async function DELETE(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "غير مصرح" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "المعرف مطلوب" }, { status: 400 });

  const db = await getDb();
  await db.delete(tasks).where(and(eq(tasks.id, id), eq(tasks.userId, user.id)));
  return NextResponse.json({ ok: true });
}
