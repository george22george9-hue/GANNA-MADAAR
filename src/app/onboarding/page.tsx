import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { OnboardingClient } from "@/components/onboarding/OnboardingClient";

export const dynamic = "force-dynamic";

export default async function OnboardingPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  return (
    <OnboardingClient
      user={{
        name: user.name,
        religion: user.religion,
        gender: user.gender,
        appName: user.appName,
      }}
    />
  );
}
