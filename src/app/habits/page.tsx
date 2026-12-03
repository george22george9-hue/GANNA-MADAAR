import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { getDb } from "@/db";
import { habits, habitLogs } from "@/db/schema";
import { and, eq, gte } from "drizzle-orm";
import { addDaysISO, getTodayISO } from "@/lib/dates";
import { AppShell } from "@/components/ui/AppShell";
import { HabitsClient } from "@/components/habits/HabitsClient";

export const dynamic = "force-dynamic";

export default async function HabitsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const today = getTodayISO();
  const start = addDaysISO(today, -30);
  const db = await getDb();

  const [userHabits, logs] = await Promise.all([
    db.select().from(habits).where(eq(habits.userId, user.id)),
    db
      .select()
      .from(habitLogs)
      .where(and(eq(habitLogs.userId, user.id), gte(habitLogs.date, start))),
  ]);

  return (
    <AppShell appName={user.appName} userName={user.name}>
      <HabitsClient
        today={today}
        gender={(user.gender as "female" | "male") || "female"}
        initialHabits={userHabits}
        initialLogs={logs}
      />
    </AppShell>
  );
}
