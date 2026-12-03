import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { AppShell } from "@/components/ui/AppShell";
import { AnalyticsClient } from "@/components/analytics/AnalyticsClient";

export const dynamic = "force-dynamic";

export default async function AnalyticsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  return (
    <AppShell appName={user.appName} userName={user.name}>
      <AnalyticsClient gender={(user.gender as "female" | "male") || "female"} />
    </AppShell>
  );
}
