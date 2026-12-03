import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { getDb } from "@/db";
import {
  goals,
  goalMilestones,
  learningItems,
  journalEntries,
  dailyCheckins,
} from "@/db/schema";
import { and, desc, eq } from "drizzle-orm";
import { getTodayISO } from "@/lib/dates";
import { AppShell } from "@/components/ui/AppShell";
import { GrowthClient } from "@/components/growth/GrowthClient";

export const dynamic = "force-dynamic";

export default async function GrowthPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const today = getTodayISO();
  const db = await getDb();

  const [userGoals, milestones, learning, journals, [todayCheckin]] =
    await Promise.all([
      db.select().from(goals).where(eq(goals.userId, user.id)),
      db.select().from(goalMilestones).where(eq(goalMilestones.userId, user.id)),
      db.select().from(learningItems).where(eq(learningItems.userId, user.id)),
      db
        .select()
        .from(journalEntries)
        .where(eq(journalEntries.userId, user.id))
        .orderBy(desc(journalEntries.date)),
      db
        .select()
        .from(dailyCheckins)
        .where(and(eq(dailyCheckins.userId, user.id), eq(dailyCheckins.date, today)))
        .limit(1),
    ]);

  return (
    <AppShell appName={user.appName} userName={user.name}>
      <GrowthClient
        today={today}
        gender={(user.gender as "female" | "male") || "female"}
        initialGoals={userGoals}
        initialMilestones={milestones}
        initialLearning={learning}
        initialJournals={journals}
        initialReflection={{
          gratitude: todayCheckin?.gratitude || "",
          reflection: todayCheckin?.reflection || "",
          dayRating: todayCheckin?.dayRating ?? 4,
        }}
      />
    </AppShell>
  );
}
