export async function ensureSchema(exec: (sql: string) => Promise<unknown>) {
  await exec(`
    CREATE TABLE IF NOT EXISTS users (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      app_name TEXT NOT NULL DEFAULT 'GANNA',
      religion TEXT NOT NULL DEFAULT 'muslim',
      gender TEXT NOT NULL DEFAULT 'female',
      city TEXT NOT NULL DEFAULT 'Cairo',
      latitude REAL NOT NULL DEFAULT 30.0444,
      longitude REAL NOT NULL DEFAULT 31.2357,
      theme TEXT NOT NULL DEFAULT 'light',
      water_goal_cups INTEGER NOT NULL DEFAULT 8,
      weekly_study_goal_hours REAL NOT NULL DEFAULT 15,
      weekly_quran_goal_pages INTEGER NOT NULL DEFAULT 14,
      track_nutrition_macros BOOLEAN NOT NULL DEFAULT FALSE,
      dashboard_sections JSONB,
      prayer_offsets JSONB,
      created_at TIMESTAMP NOT NULL DEFAULT NOW()
    );

    ALTER TABLE users ADD COLUMN IF NOT EXISTS religion TEXT NOT NULL DEFAULT 'muslim';
    ALTER TABLE users ADD COLUMN IF NOT EXISTS gender TEXT NOT NULL DEFAULT 'female';
    ALTER TABLE users ADD COLUMN IF NOT EXISTS onboarding_completed BOOLEAN NOT NULL DEFAULT FALSE;
    ALTER TABLE users ADD COLUMN IF NOT EXISTS height_cm REAL;
    ALTER TABLE users ADD COLUMN IF NOT EXISTS sleep_goal_hours REAL NOT NULL DEFAULT 8;

    CREATE TABLE IF NOT EXISTS daily_checkins (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      date TEXT NOT NULL,
      todays_focus TEXT,
      mood INTEGER,
      energy INTEGER,
      water_cups INTEGER NOT NULL DEFAULT 0,
      sleep_hours REAL,
      steps INTEGER NOT NULL DEFAULT 0,
      weight REAL,
      gratitude TEXT,
      reflection TEXT,
      day_rating INTEGER,
      morning_adhkar BOOLEAN NOT NULL DEFAULT FALSE,
      evening_adhkar BOOLEAN NOT NULL DEFAULT FALSE,
      quran_pages INTEGER NOT NULL DEFAULT 0,
      quran_ayahs INTEGER NOT NULL DEFAULT 0,
      quran_reflection TEXT,
      morning_routine_done JSONB DEFAULT '[]'::jsonb,
      night_routine_done JSONB DEFAULT '[]'::jsonb,
      weekly_reset_done JSONB DEFAULT '[]'::jsonb,
      updated_at TIMESTAMP NOT NULL DEFAULT NOW()
    );
    CREATE UNIQUE INDEX IF NOT EXISTS daily_checkins_user_date_idx ON daily_checkins(user_id, date);

    CREATE TABLE IF NOT EXISTS prayer_logs (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      date TEXT NOT NULL,
      prayer TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'unlogged',
      updated_at TIMESTAMP NOT NULL DEFAULT NOW()
    );
    CREATE UNIQUE INDEX IF NOT EXISTS prayer_logs_user_date_prayer_idx ON prayer_logs(user_id, date, prayer);

    CREATE TABLE IF NOT EXISTS custom_worships (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      title TEXT NOT NULL,
      target_per_week INTEGER NOT NULL DEFAULT 7,
      is_active BOOLEAN NOT NULL DEFAULT TRUE,
      created_at TIMESTAMP NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS custom_worship_logs (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      worship_id UUID NOT NULL REFERENCES custom_worships(id) ON DELETE CASCADE,
      date TEXT NOT NULL,
      completed BOOLEAN NOT NULL DEFAULT TRUE
    );
    CREATE UNIQUE INDEX IF NOT EXISTS custom_worship_logs_unique_idx ON custom_worship_logs(user_id, worship_id, date);

    CREATE TABLE IF NOT EXISTS habits (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      title TEXT NOT NULL,
      category TEXT NOT NULL DEFAULT 'general',
      target_days JSONB NOT NULL DEFAULT '[0,1,2,3,4,5,6]'::jsonb,
      target_count INTEGER NOT NULL DEFAULT 1,
      is_active BOOLEAN NOT NULL DEFAULT TRUE,
      created_at TIMESTAMP NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS habit_logs (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      habit_id UUID NOT NULL REFERENCES habits(id) ON DELETE CASCADE,
      date TEXT NOT NULL,
      count INTEGER NOT NULL DEFAULT 1
    );
    CREATE UNIQUE INDEX IF NOT EXISTS habit_logs_unique_idx ON habit_logs(user_id, habit_id, date);

    CREATE TABLE IF NOT EXISTS subjects (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      name TEXT NOT NULL,
      color TEXT NOT NULL DEFAULT '#8FA895',
      exam_date TEXT,
      progress INTEGER NOT NULL DEFAULT 0,
      target_hours REAL NOT NULL DEFAULT 10,
      created_at TIMESTAMP NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS study_sessions (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      subject_id UUID REFERENCES subjects(id) ON DELETE SET NULL,
      date TEXT NOT NULL,
      duration_minutes INTEGER NOT NULL,
      notes TEXT,
      created_at TIMESTAMP NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS study_plan_blocks (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      subject_id UUID NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
      date TEXT NOT NULL,
      title TEXT NOT NULL,
      duration_minutes INTEGER NOT NULL DEFAULT 60,
      completed BOOLEAN NOT NULL DEFAULT FALSE
    );

    CREATE TABLE IF NOT EXISTS goals (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      title TEXT NOT NULL,
      category TEXT NOT NULL DEFAULT 'personal_growth',
      timeframe TEXT NOT NULL DEFAULT 'monthly',
      target_date TEXT,
      completed BOOLEAN NOT NULL DEFAULT FALSE,
      created_at TIMESTAMP NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS goal_milestones (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      goal_id UUID NOT NULL REFERENCES goals(id) ON DELETE CASCADE,
      title TEXT NOT NULL,
      completed BOOLEAN NOT NULL DEFAULT FALSE
    );

    CREATE TABLE IF NOT EXISTS tasks (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      title TEXT NOT NULL,
      description TEXT,
      due_date TEXT NOT NULL,
      due_time TEXT,
      category TEXT NOT NULL DEFAULT 'personal',
      priority TEXT NOT NULL DEFAULT 'medium',
      completed BOOLEAN NOT NULL DEFAULT FALSE,
      subject_id UUID REFERENCES subjects(id) ON DELETE SET NULL,
      goal_id UUID REFERENCES goals(id) ON DELETE SET NULL,
      created_at TIMESTAMP NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS workout_splits (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      day_of_week INTEGER NOT NULL,
      title TEXT NOT NULL,
      is_rest_day BOOLEAN NOT NULL DEFAULT FALSE
    );

    CREATE TABLE IF NOT EXISTS workouts (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      date TEXT NOT NULL,
      split_name TEXT NOT NULL,
      duration_minutes INTEGER NOT NULL DEFAULT 45,
      is_rest_day BOOLEAN NOT NULL DEFAULT FALSE,
      exercises JSONB NOT NULL DEFAULT '[]'::jsonb,
      notes TEXT,
      created_at TIMESTAMP NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS meals (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      date TEXT NOT NULL,
      meal_type TEXT NOT NULL DEFAULT 'breakfast',
      title TEXT NOT NULL,
      protein INTEGER,
      calories INTEGER,
      is_planned BOOLEAN NOT NULL DEFAULT FALSE,
      created_at TIMESTAMP NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS body_measurements (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      date TEXT NOT NULL,
      waist REAL,
      hips REAL,
      chest REAL,
      notes TEXT,
      created_at TIMESTAMP NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS learning_items (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      type TEXT NOT NULL DEFAULT 'book',
      title TEXT NOT NULL,
      author_or_source TEXT,
      total_units INTEGER NOT NULL DEFAULT 100,
      completed_units INTEGER NOT NULL DEFAULT 0,
      status TEXT NOT NULL DEFAULT 'in_progress',
      notes TEXT,
      created_at TIMESTAMP NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS journal_entries (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      date TEXT NOT NULL,
      title TEXT,
      content TEXT NOT NULL,
      mood INTEGER,
      created_at TIMESTAMP NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS quick_notes (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      content TEXT NOT NULL,
      color TEXT NOT NULL DEFAULT 'cream',
      pinned BOOLEAN NOT NULL DEFAULT FALSE,
      created_at TIMESTAMP NOT NULL DEFAULT NOW()
    );
  `);
}
