import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getDb } from "@/db";
import { quickNotes } from "@/db/schema";
import { and, desc, eq } from "drizzle-orm";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "غير مصرح" }, { status: 401 });

  const db = await getDb();
  const notes = await db
    .select()
    .from(quickNotes)
    .where(eq(quickNotes.userId, user.id))
    .orderBy(desc(quickNotes.pinned), desc(quickNotes.createdAt));

  return NextResponse.json({ notes });
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "غير مصرح" }, { status: 401 });

  const body = await req.json();
  const content = String(body.content || "").trim();
  if (!content) {
    return NextResponse.json({ error: "المحتوى مطلوب" }, { status: 400 });
  }

  const db = await getDb();
  const [created] = await db
    .insert(quickNotes)
    .values({
      userId: user.id,
      content,
      color: body.color || "cream",
      pinned: Boolean(body.pinned),
    })
    .returning();

  return NextResponse.json({ note: created }, { status: 201 });
}

export async function DELETE(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "غير مصرح" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "المعرف مطلوب" }, { status: 400 });

  const db = await getDb();
  await db
    .delete(quickNotes)
    .where(and(eq(quickNotes.id, id), eq(quickNotes.userId, user.id)));
  return NextResponse.json({ ok: true });
}
