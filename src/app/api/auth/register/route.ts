import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { getDb } from "@/db";
import { users } from "@/db/schema";
import { eq } from "drizzle-orm";
import { setSessionCookie } from "@/lib/auth";
import { DEFAULT_DASHBOARD_SECTIONS, APP_CONFIG } from "@/config/app";
import { seedStarterTemplatesForUser } from "@/lib/seed-user";

const registerSchema = z.object({
  name: z.string().trim().min(2, "الاسم يجب أن يكون حرفين على الأقل").max(60),
  email: z
    .string()
    .trim()
    .min(5, "يرجى إدخال البريد الإلكتروني أو رقم الهاتف بشكل صحيح")
    .max(120)
    .toLowerCase(),
  password: z.string().min(6, "كلمة المرور يجب أن تكون 6 أحرف على الأقل").max(100),
  religion: z.enum(["muslim", "christian"]).default("muslim"),
  gender: z.enum(["female", "male"]).default("female"),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "بيانات غير صالحة" },
        { status: 400 }
      );
    }

    const { name, email, password, religion, gender } = parsed.data;
    const db = await getDb();

    const existing = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.email, email))
      .limit(1);

    if (existing.length > 0) {
      return NextResponse.json(
        { error: "هذا البريد الإلكتروني أو رقم الهاتف مسجل بالفعل" },
        { status: 409 }
      );
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const [created] = await db
      .insert(users)
      .values({
        name,
        email,
        passwordHash,
        religion,
        gender,
        appName: APP_CONFIG.defaultName,
        dashboardSections: [...DEFAULT_DASHBOARD_SECTIONS],
        prayerOffsets: { fajr: 0, dhuhr: 0, asr: 0, maghrib: 0, isha: 0 },
      })
      .returning({
        id: users.id,
        name: users.name,
        email: users.email,
      });

    await seedStarterTemplatesForUser(created.id, religion);
    await setSessionCookie({ userId: created.id, email: created.email });

    return NextResponse.json({ user: created }, { status: 201 });
  } catch (err) {
    console.error("Register error:", err);
    return NextResponse.json(
      { error: "حدث خطأ أثناء إنشاء الحساب" },
      { status: 500 }
    );
  }
}
