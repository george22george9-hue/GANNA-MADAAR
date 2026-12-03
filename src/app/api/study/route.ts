import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getDb } from "@/db";
import { subjects, studySessions, studyPlanBlocks } from "@/db/schema";
import { and, desc, eq } from "drizzle-orm";
import { addDaysISO, getTodayISO } from "@/lib/dates";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "غير مصرح" }, { status: 401 });

  const db = await getDb();
  const [userSubjects, sessions, planBlocks] = await Promise.all([
    db.select().from(subjects).where(eq(subjects.userId, user.id)),
    db
      .select()
      .from(studySessions)
      .where(eq(studySessions.userId, user.id))
      .orderBy(desc(studySessions.date)),
    db.select().from(studyPlanBlocks).where(eq(studyPlanBlocks.userId, user.id)),
  ]);

  return NextResponse.json({
    subjects: userSubjects,
    sessions,
    planBlocks,
  });
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "غير مصرح" }, { status: 401 });

  const body = await req.json();
  const db = await getDb();

  if (body.action === "add_subject") {
    const [created] = await db
      .insert(subjects)
      .values({
        userId: user.id,
        name: String(body.name).trim(),
        color: body.color || "#7E9B86",
        examDate: body.examDate || null,
        progress: Number(body.progress) || 0,
        targetHours: Number(body.targetHours) || 10,
      })
      .returning();
    return NextResponse.json({ subject: created }, { status: 201 });
  }

  if (body.action === "log_session") {
    const [created] = await db
      .insert(studySessions)
      .values({
        userId: user.id,
        subjectId: body.subjectId || null,
        date: body.date || getTodayISO(),
        durationMinutes: Math.max(1, Number(body.durationMinutes) || 25),
        notes: body.notes || null,
      })
      .returning();
    return NextResponse.json({ session: created }, { status: 201 });
  }

  if (body.action === "generate_plan") {
    const dailyMinutes = Math.max(30, Number(body.dailyMinutes) || 120);
    const daysAhead = Math.min(21, Math.max(3, Number(body.daysAhead) || 7));
    const selectedIds: string[] = Array.isArray(body.subjectIds) ? body.subjectIds : [];

    const allSubjects = await db
      .select()
      .from(subjects)
      .where(eq(subjects.userId, user.id));

    const targetSubjects =
      selectedIds.length > 0
        ? allSubjects.filter((s) => selectedIds.includes(s.id))
        : allSubjects;

    if (targetSubjects.length === 0) {
      return NextResponse.json({ error: "أضيفي مادة واحدة على الأقل" }, { status: 400 });
    }

    // Sort subjects by earliest examDate first
    const sorted = [...targetSubjects].sort((a, b) => {
      if (a.examDate && b.examDate) return a.examDate.localeCompare(b.examDate);
      if (a.examDate) return -1;
      if (b.examDate) return 1;
      return 0;
    });

    const today = getTodayISO();
    const blocksToInsert: {
      userId: string;
      subjectId: string;
      date: string;
      title: string;
      durationMinutes: number;
    }[] = [];

    const blockSize = Math.min(60, Math.max(30, Math.floor(dailyMinutes / 2)));
    const blocksPerDay = Math.max(1, Math.floor(dailyMinutes / blockSize));

    let subIdx = 0;
    for (let d = 0; d < daysAhead; d++) {
      const dateStr = addDaysISO(today, d);
      for (let b = 0; b < blocksPerDay; b++) {
        const subj = sorted[subIdx % sorted.length];
        blocksToInsert.push({
          userId: user.id,
          subjectId: subj.id,
          date: dateStr,
          title: `مذاكرة ${subj.name}`,
          durationMinutes: blockSize,
        });
        subIdx++;
      }
    }

    const inserted = await db
      .insert(studyPlanBlocks)
      .values(blocksToInsert)
      .returning();

    return NextResponse.json({ planBlocks: inserted }, { status: 201 });
  }

  return NextResponse.json({ error: "إجراء غير معروف" }, { status: 400 });
}

export async function PATCH(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "غير مصرح" }, { status: 401 });

  const body = await req.json();
  const db = await getDb();

  if (body.type === "subject") {
    const updates: Record<string, unknown> = {};
    if (typeof body.progress === "number") updates.progress = Math.max(0, Math.min(100, body.progress));
    if (typeof body.name === "string") updates.name = body.name.trim();
    if (typeof body.examDate === "string" || body.examDate === null) updates.examDate = body.examDate;
    const [updated] = await db
      .update(subjects)
      .set(updates)
      .where(and(eq(subjects.id, body.id), eq(subjects.userId, user.id)))
      .returning();
    return NextResponse.json({ subject: updated });
  }

  if (body.type === "plan_block") {
    const updates: Record<string, unknown> = {};
    if (typeof body.completed === "boolean") updates.completed = body.completed;
    if (typeof body.date === "string") updates.date = body.date;
    if (typeof body.title === "string") updates.title = body.title;
    const [updated] = await db
      .update(studyPlanBlocks)
      .set(updates)
      .where(and(eq(studyPlanBlocks.id, body.id), eq(studyPlanBlocks.userId, user.id)))
      .returning();
    return NextResponse.json({ planBlock: updated });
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
  if (type === "subject") {
    await db.delete(subjects).where(and(eq(subjects.id, id), eq(subjects.userId, user.id)));
  } else if (type === "plan_block") {
    await db
      .delete(studyPlanBlocks)
      .where(and(eq(studyPlanBlocks.id, id), eq(studyPlanBlocks.userId, user.id)));
  } else if (type === "session") {
    await db
      .delete(studySessions)
      .where(and(eq(studySessions.id, id), eq(studySessions.userId, user.id)));
  }

  return NextResponse.json({ ok: true });
}
