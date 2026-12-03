import { getDb } from "@/db";
import { customWorships, workoutSplits } from "@/db/schema";

export async function seedStarterTemplatesForUser(
  userId: string,
  religion: "muslim" | "christian" = "muslim"
) {
  const db = await getDb();

  if (religion === "christian") {
    await db.insert(customWorships).values([
      { userId, title: "صلاة الشكر", targetPerWeek: 7 },
      { userId, title: "مزامير المساء", targetPerWeek: 7 },
      { userId, title: "خلوة وتأمل روحي", targetPerWeek: 5 },
    ]);
  } else {
    await db.insert(customWorships).values([
      { userId, title: "صلاة الضحى", targetPerWeek: 5 },
      { userId, title: "السنن الرواتب", targetPerWeek: 7 },
      { userId, title: "قيام الليل / الوتر", targetPerWeek: 5 },
    ]);
  }

  await db.insert(workoutSplits).values([
    { userId, dayOfWeek: 0, title: "Upper Body", isRestDay: false },
    { userId, dayOfWeek: 1, title: "Lower Body", isRestDay: false },
    { userId, dayOfWeek: 2, title: "راحة وتعافي", isRestDay: true },
    { userId, dayOfWeek: 3, title: "Full Body / Core", isRestDay: false },
    { userId, dayOfWeek: 4, title: "Cardio & Conditioning", isRestDay: false },
    { userId, dayOfWeek: 5, title: "راحة وتعافي", isRestDay: true },
    { userId, dayOfWeek: 6, title: "Active Walk / Stretch", isRestDay: false },
  ]);
}
