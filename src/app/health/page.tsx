import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { getDb } from "@/db";
import {
  workouts,
  workoutSplits,
  meals,
  bodyMeasurements,
  dailyCheckins,
} from "@/db/schema";
import { and, desc, eq, gte } from "drizzle-orm";
import { addDaysISO, getTodayISO } from "@/lib/dates";
import { AppShell } from "@/components/ui/AppShell";
import { HealthClient } from "@/components/health/HealthClient";

export const dynamic = "force-dynamic";

export default async function HealthPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const today = getTodayISO();
  const start = addDaysISO(today, -29);
  const db = await getDb();

  const [userWorkouts, splits, todayMeals, measurements, recentCheckins] =
    await Promise.all([
      db
        .select()
        .from(workouts)
        .where(eq(workouts.userId, user.id))
        .orderBy(desc(workouts.date)),
      db.select().from(workoutSplits).where(eq(workoutSplits.userId, user.id)),
      db
        .select()
        .from(meals)
        .where(and(eq(meals.userId, user.id), eq(meals.date, today))),
      db
        .select()
        .from(bodyMeasurements)
        .where(eq(bodyMeasurements.userId, user.id))
        .orderBy(desc(bodyMeasurements.date)),
      db
        .select()
        .from(dailyCheckins)
        .where(and(eq(dailyCheckins.userId, user.id), gte(dailyCheckins.date, start)))
        .orderBy(desc(dailyCheckins.date)),
    ]);

  return (
    <AppShell appName={user.appName} userName={user.name}>
      <HealthClient
        today={today}
        gender={(user.gender as "female" | "male") || "female"}
        waterGoalCups={user.waterGoalCups}
        trackMacrosInitial={user.trackNutritionMacros}
        initialWorkouts={userWorkouts}
        initialSplits={splits}
        initialMeals={todayMeals}
        initialMeasurements={measurements}
        initialCheckins={recentCheckins}
      />
    </AppShell>
  );
}
