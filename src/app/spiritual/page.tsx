import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { getDb } from "@/db";
import {
  prayerLogs,
  customWorships,
  customWorshipLogs,
  dailyCheckins,
} from "@/db/schema";
import { and, eq, gte } from "drizzle-orm";
import { addDaysISO, getTodayISO } from "@/lib/dates";
import { computePrayerTimes } from "@/lib/prayer-times";
import { AppShell } from "@/components/ui/AppShell";
import { SpiritualClient } from "@/components/spiritual/SpiritualClient";

export const dynamic = "force-dynamic";

export default async function SpiritualPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const today = getTodayISO();
  const start30 = addDaysISO(today, -29);
  const db = await getDb();

  const [logs, worships, worshipLogs, checkins] = await Promise.all([
    db
      .select()
      .from(prayerLogs)
      .where(and(eq(prayerLogs.userId, user.id), gte(prayerLogs.date, start30))),
    db
      .select()
      .from(customWorships)
      .where(and(eq(customWorships.userId, user.id), eq(customWorships.isActive, true))),
    db
      .select()
      .from(customWorshipLogs)
      .where(and(eq(customWorshipLogs.userId, user.id), eq(customWorshipLogs.date, today))),
    db
      .select()
      .from(dailyCheckins)
      .where(and(eq(dailyCheckins.userId, user.id), gte(dailyCheckins.date, addDaysISO(today, -6)))),
  ]);

  const prayerTimes = computePrayerTimes(
    user.latitude,
    user.longitude,
    new Date(),
    user.prayerOffsets,
    user.city
  );

  return (
    <AppShell appName={user.appName} userName={user.name}>
      <SpiritualClient
        today={today}
        religion={(user.religion as "muslim" | "christian") || "muslim"}
        gender={(user.gender as "female" | "male") || "female"}
        city={user.city}
        weeklyQuranGoalPages={user.weeklyQuranGoalPages}
        prayerTimes={prayerTimes.formatted}
        initialLogs={logs}
        initialWorships={worships}
        initialWorshipLogs={worshipLogs}
        initialCheckins={checkins}
      />
    </AppShell>
  );
}
