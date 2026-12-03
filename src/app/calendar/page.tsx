import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { getDb } from "@/db";
import { tasks, subjects, workouts, studyPlanBlocks } from "@/db/schema";
import { eq } from "drizzle-orm";
import { getTodayISO } from "@/lib/dates";
import { AppShell } from "@/components/ui/AppShell";
import { CalendarClient } from "@/components/calendar/CalendarClient";

export const dynamic = "force-dynamic";

export default async function CalendarPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const today = getTodayISO();
  const db = await getDb();

  const [userTasks, userSubjects, userWorkouts, planBlocks] = await Promise.all([
    db.select().from(tasks).where(eq(tasks.userId, user.id)),
    db.select().from(subjects).where(eq(subjects.userId, user.id)),
    db.select().from(workouts).where(eq(workouts.userId, user.id)),
    db.select().from(studyPlanBlocks).where(eq(studyPlanBlocks.userId, user.id)),
  ]);

  return (
    <AppShell appName={user.appName} userName={user.name}>
      <CalendarClient
        today={today}
        gender={(user.gender as "female" | "male") || "female"}
        initialTasks={userTasks}
        subjects={userSubjects}
        workouts={userWorkouts}
        planBlocks={planBlocks}
      />
    </AppShell>
  );
}
