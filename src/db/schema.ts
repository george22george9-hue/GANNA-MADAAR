import {
  pgTable,
  uuid,
  text,
  integer,
  real,
  boolean,
  timestamp,
  jsonb,
  uniqueIndex,
} from "drizzle-orm/pg-core";

export interface DashboardSectionPref {
  id: string;
  label: string;
  visible: boolean;
}

export interface PrayerOffsets {
  fajr: number;
  dhuhr: number;
  asr: number;
  maghrib: number;
  isha: number;
}

export interface WorkoutExercise {
  name: string;
  sets: number;
  reps: number;
  weight: number;
}

export const users = pgTable("users", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  appName: text("app_name").notNull().default("GANNA"),
  religion: text("religion").notNull().default("muslim"), // muslim | christian
  gender: text("gender").notNull().default("female"), // female | male
  onboardingCompleted: boolean("onboarding_completed").notNull().default(false),
  heightCm: real("height_cm"),
  sleepGoalHours: real("sleep_goal_hours").notNull().default(8),
  city: text("city").notNull().default("Cairo"),
  latitude: real("latitude").notNull().default(30.0444),
  longitude: real("longitude").notNull().default(31.2357),
  theme: text("theme").notNull().default("light"),
  waterGoalCups: integer("water_goal_cups").notNull().default(8),
  weeklyStudyGoalHours: real("weekly_study_goal_hours").notNull().default(15),
  weeklyQuranGoalPages: integer("weekly_quran_goal_pages").notNull().default(14),
  trackNutritionMacros: boolean("track_nutrition_macros").notNull().default(false),
  dashboardSections: jsonb("dashboard_sections").$type<DashboardSectionPref[]>(),
  prayerOffsets: jsonb("prayer_offsets").$type<PrayerOffsets>(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const dailyCheckins = pgTable(
  "daily_checkins",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    date: text("date").notNull(),
    todaysFocus: text("todays_focus"),
    mood: integer("mood"),
    energy: integer("energy"),
    waterCups: integer("water_cups").notNull().default(0),
    sleepHours: real("sleep_hours"),
    steps: integer("steps").notNull().default(0),
    weight: real("weight"),
    gratitude: text("gratitude"),
    reflection: text("reflection"),
    dayRating: integer("day_rating"),
    morningAdhkar: boolean("morning_adhkar").notNull().default(false),
    eveningAdhkar: boolean("evening_adhkar").notNull().default(false),
    quranPages: integer("quran_pages").notNull().default(0),
    quranAyahs: integer("quran_ayahs").notNull().default(0),
    quranReflection: text("quran_reflection"),
    morningRoutineDone: jsonb("morning_routine_done").$type<string[]>().default([]),
    nightRoutineDone: jsonb("night_routine_done").$type<string[]>().default([]),
    weeklyResetDone: jsonb("weekly_reset_done").$type<string[]>().default([]),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => [uniqueIndex("daily_checkins_user_date_idx").on(table.userId, table.date)]
);

export const prayerLogs = pgTable(
  "prayer_logs",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    date: text("date").notNull(),
    prayer: text("prayer").notNull(), // fajr | dhuhr | asr | maghrib | isha
    status: text("status").notNull().default("unlogged"), // on_time | completed | late | unlogged
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex("prayer_logs_user_date_prayer_idx").on(
      table.userId,
      table.date,
      table.prayer
    ),
  ]
);

export const customWorships = pgTable("custom_worships", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  targetPerWeek: integer("target_per_week").notNull().default(7),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const customWorshipLogs = pgTable(
  "custom_worship_logs",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    worshipId: uuid("worship_id")
      .notNull()
      .references(() => customWorships.id, { onDelete: "cascade" }),
    date: text("date").notNull(),
    completed: boolean("completed").notNull().default(true),
  },
  (table) => [
    uniqueIndex("custom_worship_logs_unique_idx").on(
      table.userId,
      table.worshipId,
      table.date
    ),
  ]
);

export const habits = pgTable("habits", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  category: text("category").notNull().default("general"),
  targetDays: jsonb("target_days").$type<number[]>().notNull().default([0, 1, 2, 3, 4, 5, 6]),
  targetCount: integer("target_count").notNull().default(1),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const habitLogs = pgTable(
  "habit_logs",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    habitId: uuid("habit_id")
      .notNull()
      .references(() => habits.id, { onDelete: "cascade" }),
    date: text("date").notNull(),
    count: integer("count").notNull().default(1),
  },
  (table) => [
    uniqueIndex("habit_logs_unique_idx").on(table.userId, table.habitId, table.date),
  ]
);

export const subjects = pgTable("subjects", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  color: text("color").notNull().default("#8FA895"),
  examDate: text("exam_date"),
  progress: integer("progress").notNull().default(0),
  targetHours: real("target_hours").notNull().default(10),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const studySessions = pgTable("study_sessions", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  subjectId: uuid("subject_id").references(() => subjects.id, {
    onDelete: "set null",
  }),
  date: text("date").notNull(),
  durationMinutes: integer("duration_minutes").notNull(),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const studyPlanBlocks = pgTable("study_plan_blocks", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  subjectId: uuid("subject_id")
    .notNull()
    .references(() => subjects.id, { onDelete: "cascade" }),
  date: text("date").notNull(),
  title: text("title").notNull(),
  durationMinutes: integer("duration_minutes").notNull().default(60),
  completed: boolean("completed").notNull().default(false),
});

export const goals = pgTable("goals", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  category: text("category").notNull().default("personal_growth"), // health | faith | education | personal_growth
  timeframe: text("timeframe").notNull().default("monthly"), // monthly | yearly
  targetDate: text("target_date"),
  completed: boolean("completed").notNull().default(false),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const goalMilestones = pgTable("goal_milestones", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  goalId: uuid("goal_id")
    .notNull()
    .references(() => goals.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  completed: boolean("completed").notNull().default(false),
});

export const tasks = pgTable("tasks", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  description: text("description"),
  dueDate: text("due_date").notNull(),
  dueTime: text("due_time"),
  category: text("category").notNull().default("personal"), // personal | study | health | faith | appointment
  priority: text("priority").notNull().default("medium"), // low | medium | high
  completed: boolean("completed").notNull().default(false),
  subjectId: uuid("subject_id").references(() => subjects.id, {
    onDelete: "set null",
  }),
  goalId: uuid("goal_id").references(() => goals.id, { onDelete: "set null" }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const workoutSplits = pgTable("workout_splits", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  dayOfWeek: integer("day_of_week").notNull(),
  title: text("title").notNull(),
  isRestDay: boolean("is_rest_day").notNull().default(false),
});

export const workouts = pgTable("workouts", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  date: text("date").notNull(),
  splitName: text("split_name").notNull(),
  durationMinutes: integer("duration_minutes").notNull().default(45),
  isRestDay: boolean("is_rest_day").notNull().default(false),
  exercises: jsonb("exercises").$type<WorkoutExercise[]>().notNull().default([]),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const meals = pgTable("meals", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  date: text("date").notNull(),
  mealType: text("meal_type").notNull().default("breakfast"), // breakfast | lunch | dinner | snack
  title: text("title").notNull(),
  protein: integer("protein"),
  calories: integer("calories"),
  isPlanned: boolean("is_planned").notNull().default(false),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const bodyMeasurements = pgTable("body_measurements", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  date: text("date").notNull(),
  waist: real("waist"),
  hips: real("hips"),
  chest: real("chest"),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const learningItems = pgTable("learning_items", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  type: text("type").notNull().default("book"), // book | skill | course
  title: text("title").notNull(),
  authorOrSource: text("author_or_source"),
  totalUnits: integer("total_units").notNull().default(100),
  completedUnits: integer("completed_units").notNull().default(0),
  status: text("status").notNull().default("in_progress"), // planned | in_progress | completed
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const journalEntries = pgTable("journal_entries", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  date: text("date").notNull(),
  title: text("title"),
  content: text("content").notNull(),
  mood: integer("mood"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const quickNotes = pgTable("quick_notes", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  content: text("content").notNull(),
  color: text("color").notNull().default("cream"),
  pinned: boolean("pinned").notNull().default(false),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});
