import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getDb } from "@/db";
import { users } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  return NextResponse.json({ user });
}

export async function PATCH(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "غير مصرح" }, { status: 401 });

  const body = await req.json();
  const db = await getDb();

  const updates: Record<string, unknown> = {};
  if (typeof body.name === "string" && body.name.trim()) updates.name = body.name.trim();
  if (typeof body.appName === "string" && body.appName.trim()) updates.appName = body.appName.trim();
  if (body.religion === "muslim" || body.religion === "christian") updates.religion = body.religion;
  if (body.gender === "female" || body.gender === "male") updates.gender = body.gender;
  if (typeof body.city === "string") updates.city = body.city;
  if (typeof body.latitude === "number") updates.latitude = body.latitude;
  if (typeof body.longitude === "number") updates.longitude = body.longitude;
  if (body.theme === "light" || body.theme === "dark") updates.theme = body.theme;
  if (typeof body.waterGoalCups === "number") updates.waterGoalCups = Math.max(1, Math.min(30, body.waterGoalCups));
  if (typeof body.weeklyStudyGoalHours === "number") updates.weeklyStudyGoalHours = Math.max(1, body.weeklyStudyGoalHours);
  if (typeof body.weeklyQuranGoalPages === "number") updates.weeklyQuranGoalPages = Math.max(1, body.weeklyQuranGoalPages);
  if (typeof body.trackNutritionMacros === "boolean") updates.trackNutritionMacros = body.trackNutritionMacros;
  if (Array.isArray(body.dashboardSections)) updates.dashboardSections = body.dashboardSections;
  if (body.prayerOffsets && typeof body.prayerOffsets === "object") updates.prayerOffsets = body.prayerOffsets;

  if (Object.keys(updates).length > 0) {
    await db.update(users).set(updates).where(eq(users.id, user.id));
  }

  const updated = await getCurrentUser();
  return NextResponse.json({ user: updated });
}
