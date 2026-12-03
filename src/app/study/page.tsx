import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { getDb } from "@/db";
import { subjects, studySessions, studyPlanBlocks, tasks } from "@/db/schema";
import { and, desc, eq } from "drizzle-orm";
import { getTodayISO, getLastNDays } from "@/lib/dates";
import { AppShell } from "@/components/ui/AppShell";
import { StudyClient } from "@/components/study/StudyClient";

export const dynamic = "force-dynamic";

export default async function StudyPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const today = getTodayISO();
  const db = await getDb();

  const [userSubjects, sessions, planBlocks, studyTasks] = await Promise.all([
    db.select().from(subjects).where(eq(subjects.userId, user.id)),
    db
      .select()
      .from(studySessions)
      .where(eq(studySessions.userId, user.id))
      .orderBy(desc(studySessions.date)),
    db.select().from(studyPlanBlocks).where(eq(studyPlanBlocks.userId, user.id)),
    db
      .select()
      .from(tasks)
      .where(and(eq(tasks.userId, user.id), eq(tasks.category, "study"))),
  ]);

  const last7 = getLastNDays(7, today);
  const weeklyMinutes = sessions
    .filter((s) => last7.includes(s.date))
    .reduce((sum, s) => sum + s.durationMinutes, 0);

  return (
    <AppShell appName={user.appName} userName={user.name}>
      <StudyClient
        today={today}
        gender={(user.gender as "female" | "male") || "female"}
        weeklyStudyGoalHours={user.weeklyStudyGoalHours}
        weeklyMinutesInitial={weeklyMinutes}
        initialSubjects={userSubjects}
        initialSessions={sessions}
        initialPlanBlocks={planBlocks}
        initialStudyTasks={studyTasks}
      />
    </AppShell>
  );
}
