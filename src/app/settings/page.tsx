import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { AppShell } from "@/components/ui/AppShell";
import { SettingsClient } from "@/components/settings/SettingsClient";
import { DEFAULT_DASHBOARD_SECTIONS } from "@/config/app";

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const sections =
    user.dashboardSections && user.dashboardSections.length > 0
      ? user.dashboardSections
      : [...DEFAULT_DASHBOARD_SECTIONS];

  return (
    <AppShell appName={user.appName} userName={user.name}>
      <SettingsClient
        initialUser={{
          name: user.name,
          appName: user.appName,
          religion: user.religion,
          gender: user.gender,
          city: user.city,
          waterGoalCups: user.waterGoalCups,
          weeklyStudyGoalHours: user.weeklyStudyGoalHours,
          weeklyQuranGoalPages: user.weeklyQuranGoalPages,
          trackNutritionMacros: user.trackNutritionMacros,
          dashboardSections: sections,
          prayerOffsets: user.prayerOffsets ?? {
            fajr: 0,
            dhuhr: 0,
            asr: 0,
            maghrib: 0,
            isha: 0,
          },
        }}
      />
    </AppShell>
  );
}
