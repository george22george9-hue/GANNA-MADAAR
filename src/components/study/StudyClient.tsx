"use client";

import React, { useState, useEffect } from "react";
import {
  BookOpen,
  Play,
  Pause,
  RotateCcw,
  Plus,
  Trash2,
  Calendar,
  Sparkles,
  Check,
  Clock,
} from "lucide-react";
import { useToast } from "@/components/providers/ToastProvider";
import { useOffline } from "@/components/providers/OfflineProvider";
import { gText } from "@/lib/gender";

interface StudyProps {
  today: string;
  gender?: "female" | "male";
  weeklyStudyGoalHours: number;
  weeklyMinutesInitial: number;
  initialSubjects: {
    id: string;
    name: string;
    color: string;
    examDate: string | null;
    progress: number;
    targetHours: number;
  }[];
  initialSessions: {
    id: string;
    subjectId: string | null;
    date: string;
    durationMinutes: number;
    notes: string | null;
  }[];
  initialPlanBlocks: {
    id: string;
    subjectId: string;
    date: string;
    title: string;
    durationMinutes: number;
    completed: boolean;
  }[];
  initialStudyTasks: {
    id: string;
    title: string;
    dueDate: string;
    completed: boolean;
  }[];
}

export function StudyClient({
  today,
  gender = "female",
  weeklyStudyGoalHours,
  weeklyMinutesInitial,
  initialSubjects,
  initialSessions,
  initialPlanBlocks,
  initialStudyTasks,
}: StudyProps) {
  const { showToast } = useToast();
  const { safeMutate } = useOffline();

  const [subjects, setSubjects] = useState(initialSubjects);
  const [sessions, setSessions] = useState(initialSessions);
  const [planBlocks, setPlanBlocks] = useState(initialPlanBlocks);
  const [studyTasks, setStudyTasks] = useState(initialStudyTasks);
  const [weeklyMinutes, setWeeklyMinutes] = useState(weeklyMinutesInitial);

  // Add Subject form
  const [subName, setSubName] = useState("");
  const [subExamDate, setSubExamDate] = useState("");
  const [subTargetHours, setSubTargetHours] = useState(12);

  // Pomodoro state
  const [pomodoroMinutes, setPomodoroMinutes] = useState(25);
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const [selectedSubjectId, setSelectedSubjectId] = useState(
    initialSubjects[0]?.id || ""
  );

  // Smart Planner state
  const [dailyMinutes, setDailyMinutes] = useState(120);
  const [daysAhead, setDaysAhead] = useState(7);
  const [generating, setGenerating] = useState(false);

  // Study Task quick add
  const [taskTitle, setTaskTitle] = useState("");
  const [taskDue, setTaskDue] = useState(today);

  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setRunning(false);
          logPomodoroSession(pomodoroMinutes);
          return pomodoroMinutes * 60;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [running, pomodoroMinutes]);

  const logPomodoroSession = async (mins: number) => {
    const res = await fetch("/api/study", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "log_session",
        subjectId: selectedSubjectId || null,
        date: today,
        durationMinutes: mins,
        notes: "جلسة بومودورو",
      }),
    });
    if (res.ok) {
      const data = await res.json();
      setSessions((prev) => [data.session, ...prev]);
      setWeeklyMinutes((m) => m + mins);
      showToast(`أحسنتِ! تم تسجيل ${mins} دقيقة مذاكرة 🎉`);
    }
  };

  const handleAddSubject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subName.trim()) return;
    const res = await fetch("/api/study", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "add_subject",
        name: subName.trim(),
        examDate: subExamDate || null,
        targetHours: subTargetHours,
      }),
    });
    if (res.ok) {
      const data = await res.json();
      setSubjects((prev) => [...prev, data.subject]);
      if (!selectedSubjectId) setSelectedSubjectId(data.subject.id);
      setSubName("");
      setSubExamDate("");
      showToast("تمت إضافة المادة الدراسية");
    }
  };

  const updateSubjectProgress = async (id: string, progress: number) => {
    setSubjects((prev) =>
      prev.map((s) => (s.id === id ? { ...s, progress } : s))
    );
    await safeMutate("/api/study", "PATCH", { type: "subject", id, progress });
  };

  const deleteSubject = async (id: string) => {
    setSubjects((prev) => prev.filter((s) => s.id !== id));
    await fetch(`/api/study?type=subject&id=${id}`, { method: "DELETE" });
  };

  const handleGeneratePlan = async () => {
    if (subjects.length === 0) {
      showToast("أضيفي مادة واحدة على الأقل أولًا", "error");
      return;
    }
    setGenerating(true);
    try {
      const res = await fetch("/api/study", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "generate_plan",
          dailyMinutes,
          daysAhead,
          subjectIds: subjects.map((s) => s.id),
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setPlanBlocks((prev) => [...prev, ...data.planBlocks]);
        showToast("تم إنشاء خطة الدراسة الذكية ✨");
      }
    } finally {
      setGenerating(false);
    }
  };

  const togglePlanBlock = async (id: string, completed: boolean) => {
    setPlanBlocks((prev) =>
      prev.map((b) => (b.id === id ? { ...b, completed: !completed } : b))
    );
    await safeMutate("/api/study", "PATCH", {
      type: "plan_block",
      id,
      completed: !completed,
    });
  };

  const deletePlanBlock = async (id: string) => {
    setPlanBlocks((prev) => prev.filter((b) => b.id !== id));
    await fetch(`/api/study?type=plan_block&id=${id}`, { method: "DELETE" });
  };

  const handleAddStudyTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskTitle.trim()) return;
    const res = await fetch("/api/tasks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: taskTitle.trim(),
        dueDate: taskDue,
        category: "study",
      }),
    });
    if (res.ok) {
      const data = await res.json();
      setStudyTasks((prev) => [...prev, data.task]);
      setTaskTitle("");
      showToast("تمت إضافة المهمة الدراسية");
    }
  };

  const toggleStudyTask = async (id: string, completed: boolean) => {
    setStudyTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, completed: !completed } : t))
    );
    await safeMutate("/api/tasks", "PATCH", { id, completed: !completed });
  };

  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const ss = String(secondsLeft % 60).padStart(2, "0");
  const weeklyHours = (weeklyMinutes / 60).toFixed(1);

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <BookOpen className="w-6 h-6" style={{ color: "var(--sage)" }} />
            <span>الدراسة والإنتاجية</span>
          </h1>
          <p className="text-sm mt-1" style={{ color: "var(--text-secondary)" }}>
            {gText(
              gender,
              "نظمي موادكِ، جلسات التركيز، وخطتكِ الذكية للامتحانات بهدوء.",
              "نظّم موادك، جلسات التركيز، وخطتك الذكية للامتحانات بهدوء."
            )}
          </p>
        </div>
        <div
          className="px-4 py-2 rounded-2xl text-xs font-semibold self-start"
          style={{ backgroundColor: "var(--bg-sage-soft)", color: "var(--sage)" }}
        >
          هدف الأسبوع: {weeklyHours} / {weeklyStudyGoalHours} ساعة
        </div>
      </div>

      {/* Pomodoro + Weekly Goal */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <section className="card-surface p-6 flex flex-col items-center justify-center text-center space-y-4">
          <div className="flex items-center gap-2 text-sm font-bold">
            <Clock className="w-4 h-4" style={{ color: "var(--rose)" }} />
            <span>مؤقت التركيز (Pomodoro)</span>
          </div>

          <div className="flex gap-2">
            {[25, 45, 50].map((m) => (
              <button
                key={m}
                onClick={() => {
                  setRunning(false);
                  setPomodoroMinutes(m);
                  setSecondsLeft(m * 60);
                }}
                className="px-3 py-1 rounded-xl text-xs border"
                style={{
                  backgroundColor: pomodoroMinutes === m ? "var(--bg-sage-soft)" : "transparent",
                  borderColor: pomodoroMinutes === m ? "var(--sage)" : "var(--border-soft)",
                }}
              >
                {m} د
              </button>
            ))}
          </div>

          <div
            className="text-5xl font-bold tracking-wider py-2"
            style={{ fontFamily: "var(--font-display)" }}
          >
            {mm}:{ss}
          </div>

          <select
            value={selectedSubjectId}
            onChange={(e) => setSelectedSubjectId(e.target.value)}
            className="w-full max-w-xs rounded-2xl px-3.5 py-2 text-xs border outline-none"
            style={{ backgroundColor: "var(--bg-page)", borderColor: "var(--border-soft)" }}
          >
            <option value="">مذاكرة عامة</option>
            {subjects.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setRunning(!running)}
              className="flex items-center gap-2 px-6 py-2.5 rounded-2xl text-sm font-semibold text-white"
              style={{ backgroundColor: "var(--sage)" }}
            >
              {running ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              <span>{running ? "إيقاف مؤقت" : "بدء التركيز"}</span>
            </button>
            <button
              onClick={() => {
                setRunning(false);
                setSecondsLeft(pomodoroMinutes * 60);
              }}
              className="p-2.5 rounded-2xl border"
              style={{ borderColor: "var(--border-soft)" }}
              aria-label="إعادة ضبط"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
            <button
              onClick={() => logPomodoroSession(pomodoroMinutes)}
              className="px-3 py-2.5 rounded-2xl text-xs border"
              style={{ borderColor: "var(--border-soft)" }}
            >
              تسجيل يدوي
            </button>
          </div>
        </section>

        {/* Subjects & Exams */}
        <section className="card-surface p-5 sm:p-6 space-y-4">
          <h2 className="text-base font-bold">المواد الدراسية ومواعيد الامتحانات</h2>
          <form onSubmit={handleAddSubject} className="grid grid-cols-12 gap-2">
            <input
              type="text"
              placeholder="اسم المادة"
              value={subName}
              onChange={(e) => setSubName(e.target.value)}
              className="col-span-5 rounded-2xl px-3 py-2 text-xs border outline-none"
              style={{ backgroundColor: "var(--bg-page)", borderColor: "var(--border-soft)" }}
            />
            <input
              type="date"
              value={subExamDate}
              onChange={(e) => setSubExamDate(e.target.value)}
              className="col-span-4 rounded-2xl px-2 py-2 text-xs border outline-none"
              style={{ backgroundColor: "var(--bg-page)", borderColor: "var(--border-soft)" }}
            />
            <input
              type="number"
              min="1"
              value={subTargetHours}
              onChange={(e) => setSubTargetHours(Number(e.target.value) || 10)}
              placeholder="ساعات"
              className="col-span-2 rounded-2xl px-2 py-2 text-xs border outline-none text-center"
              style={{ backgroundColor: "var(--bg-page)", borderColor: "var(--border-soft)" }}
            />
            <button
              type="submit"
              className="col-span-1 rounded-2xl text-white flex items-center justify-center"
              style={{ backgroundColor: "var(--sage)" }}
            >
              <Plus className="w-4 h-4" />
            </button>
          </form>

          <div className="space-y-2.5 max-h-64 overflow-y-auto">
            {subjects.length === 0 ? (
              <p className="text-xs text-center py-6" style={{ color: "var(--text-muted)" }}>
                أضيفي موادكِ الدراسية لمتابعة التقدم ومواعيد الامتحانات.
              </p>
            ) : (
              subjects.map((sub) => (
                <div
                  key={sub.id}
                  className="p-3 rounded-2xl border space-y-2"
                  style={{ backgroundColor: "var(--bg-page)", borderColor: "var(--border-soft)" }}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-sm font-bold">{sub.name}</span>
                      {sub.examDate && (
                        <span className="text-[11px] ms-2 inline-flex items-center gap-1" style={{ color: "var(--rose)" }}>
                          <Calendar className="w-3 h-3" />
                          امتحان: {sub.examDate}
                        </span>
                      )}
                    </div>
                    <button
                      onClick={() => deleteSubject(sub.id)}
                      className="p-1 opacity-60 hover:opacity-100"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="flex items-center gap-3">
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={sub.progress}
                      onChange={(e) => updateSubjectProgress(sub.id, Number(e.target.value))}
                      className="flex-1 accent-[#7E9B86]"
                    />
                    <span className="text-xs font-bold w-10 text-end">{sub.progress}%</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>
      </div>

      {/* Smart Study Planner + Study Tasks */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <section className="card-surface p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold flex items-center gap-2">
              <Sparkles className="w-4 h-4" style={{ color: "var(--sage)" }} />
              <span>مخطط الدراسة الذكي</span>
            </h2>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs mb-1" style={{ color: "var(--text-secondary)" }}>
                الوقت المتاح يوميًا (دقيقة)
              </label>
              <input
                type="number"
                value={dailyMinutes}
                onChange={(e) => setDailyMinutes(Number(e.target.value) || 60)}
                className="w-full rounded-2xl px-3 py-2 text-sm border outline-none"
                style={{ backgroundColor: "var(--bg-page)", borderColor: "var(--border-soft)" }}
              />
            </div>
            <div>
              <label className="block text-xs mb-1" style={{ color: "var(--text-secondary)" }}>
                توزيع على (أيام)
              </label>
              <input
                type="number"
                min="3"
                max="21"
                value={daysAhead}
                onChange={(e) => setDaysAhead(Number(e.target.value) || 7)}
                className="w-full rounded-2xl px-3 py-2 text-sm border outline-none"
                style={{ backgroundColor: "var(--bg-page)", borderColor: "var(--border-soft)" }}
              />
            </div>
          </div>

          <button
            onClick={handleGeneratePlan}
            disabled={generating}
            className="w-full py-2.5 rounded-2xl text-sm font-semibold text-white disabled:opacity-60"
            style={{ backgroundColor: "var(--sage)" }}
          >
            {generating ? "جاري توزيع الخطة..." : "إنشاء خطة دراسة تلقائية"}
          </button>

          <div className="space-y-2 max-h-64 overflow-y-auto">
            {planBlocks.map((b) => (
              <div
                key={b.id}
                className="flex items-center justify-between p-3 rounded-2xl border"
                style={{
                  backgroundColor: b.completed ? "var(--bg-sage-soft)" : "var(--bg-page)",
                  borderColor: b.completed ? "var(--sage)" : "var(--border-soft)",
                }}
              >
                <button
                  onClick={() => togglePlanBlock(b.id, b.completed)}
                  className="flex items-center gap-2.5 text-start flex-1"
                >
                  <span
                    className="w-5 h-5 rounded-lg border flex items-center justify-center shrink-0"
                    style={{
                      backgroundColor: b.completed ? "var(--sage)" : "transparent",
                      borderColor: b.completed ? "var(--sage)" : "var(--border-soft)",
                      color: "#fff",
                    }}
                  >
                    {b.completed && <Check className="w-3 h-3" />}
                  </span>
                  <div>
                    <p className={`text-xs font-semibold ${b.completed ? "line-through opacity-60" : ""}`}>
                      {b.title}
                    </p>
                    <p className="text-[11px]" style={{ color: "var(--text-muted)" }}>
                      {b.date} • {b.durationMinutes} دقيقة
                    </p>
                  </div>
                </button>
                <button
                  onClick={() => deletePlanBlock(b.id)}
                  className="p-1 opacity-60 hover:opacity-100"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* Assignments & Deadlines */}
        <section className="card-surface p-5 sm:p-6 space-y-4">
          <h2 className="text-base font-bold">الواجبات والمهام الدراسية</h2>
          <form onSubmit={handleAddStudyTask} className="flex gap-2">
            <input
              type="text"
              placeholder="مهمة أو واجب دراسي..."
              value={taskTitle}
              onChange={(e) => setTaskTitle(e.target.value)}
              className="flex-1 rounded-2xl px-3.5 py-2 text-sm border outline-none"
              style={{ backgroundColor: "var(--bg-page)", borderColor: "var(--border-soft)" }}
            />
            <input
              type="date"
              value={taskDue}
              onChange={(e) => setTaskDue(e.target.value)}
              className="rounded-2xl px-2.5 py-2 text-xs border outline-none"
              style={{ backgroundColor: "var(--bg-page)", borderColor: "var(--border-soft)" }}
            />
            <button
              type="submit"
              className="p-2.5 rounded-2xl text-white"
              style={{ backgroundColor: "var(--sage)" }}
            >
              <Plus className="w-4 h-4" />
            </button>
          </form>

          <div className="space-y-2 max-h-64 overflow-y-auto">
            {studyTasks.length === 0 ? (
              <p className="text-xs text-center py-6" style={{ color: "var(--text-muted)" }}>
                لا توجد واجبات دراسية مسجلة.
              </p>
            ) : (
              studyTasks.map((t) => (
                <button
                  key={t.id}
                  onClick={() => toggleStudyTask(t.id, t.completed)}
                  className="w-full flex items-center justify-between p-3 rounded-2xl border text-start"
                  style={{ backgroundColor: "var(--bg-page)", borderColor: "var(--border-soft)" }}
                >
                  <div className="flex items-center gap-2.5">
                    <span
                      className="w-5 h-5 rounded-lg border flex items-center justify-center"
                      style={{
                        backgroundColor: t.completed ? "var(--sage)" : "transparent",
                        borderColor: t.completed ? "var(--sage)" : "var(--border-soft)",
                        color: "#fff",
                      }}
                    >
                      {t.completed && <Check className="w-3 h-3" />}
                    </span>
                    <span className={`text-sm ${t.completed ? "line-through opacity-60" : ""}`}>
                      {t.title}
                    </span>
                  </div>
                  <span className="text-[11px]" style={{ color: "var(--text-muted)" }}>
                    {t.dueDate}
                  </span>
                </button>
              ))
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
