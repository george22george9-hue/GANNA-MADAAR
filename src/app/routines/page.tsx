import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { getDb } from "@/db";
import { dailyCheckins, quickNotes } from "@/db/schema";
import { and, desc, eq } from "drizzle-orm";
import { getTodayISO } from "@/lib/dates";
import { AppShell } from "@/components/ui/AppShell";
import { RoutinesClient } from "@/components/routines/RoutinesClient";

export const dynamic = "force-dynamic";

export default async function RoutinesPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const today = getTodayISO();
  const db = await getDb();

  const [[checkin], notes] = await Promise.all([
    db
      .select()
      .from(dailyCheckins)
      .where(and(eq(dailyCheckins.userId, user.id), eq(dailyCheckins.date, today)))
      .limit(1),
    db
      .select()
      .from(quickNotes)
      .where(eq(quickNotes.userId, user.id))
      .orderBy(desc(quickNotes.createdAt)),
  ]);

  return (
    <AppShell appName={user.appName} userName={user.name}>
      <RoutinesClient
        today={today}
        religion={(user.religion as "muslim" | "christian") || "muslim"}
        gender={(user.gender as "female" | "male") || "female"}
        initialMorningDone={checkin?.morningRoutineDone ?? []}
        initialNightDone={checkin?.nightRoutineDone ?? []}
        initialWeeklyDone={checkin?.weeklyResetDone ?? []}
        initialFocus={checkin?.todaysFocus || ""}
        initialNotes={notes}
      />
    </AppShell>
  );
}
