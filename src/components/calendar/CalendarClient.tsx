"use client";

import React, { useState, useMemo } from "react";
import { CalendarDays, Plus, Check, ChevronRight, ChevronLeft, Trash2 } from "lucide-react";
import { ARABIC_DAYS_SHORT, addDaysISO, getTodayISO } from "@/lib/dates";
import { useOffline } from "@/components/providers/OfflineProvider";
import { useToast } from "@/components/providers/ToastProvider";
import { gText } from "@/lib/gender";

interface CalendarProps {
  today: string;
  gender?: "female" | "male";
  initialTasks: {
    id: string;
    title: string;
    dueDate: string;
    dueTime: string | null;
    category: string;
    completed: boolean;
  }[];
  subjects: { id: string; name: string; examDate: string | null }[];
  workouts: { id: string; date: string; splitName: string; isRestDay: boolean }[];
  planBlocks: { id: string; date: string; title: string; completed: boolean }[];
}

export function CalendarClient({
  today,
  gender = "female",
  initialTasks,
  subjects,
  workouts,
  planBlocks,
}: CalendarProps) {
  const { safeMutate } = useOffline();
  const { showToast } = useToast();

  const [view, setView] = useState<"month" | "week" | "day">("month");
  const [selectedDate, setSelectedDate] = useState(today);
  const [currentMonth, setCurrentMonth] = useState(() => {
    const [y, m] = today.split("-").map(Number);
    return { year: y, month: m - 1 };
  });
  const [tasksList, setTasksList] = useState(initialTasks);
  const [newTitle, setNewTitle] = useState("");
  const [newCategory, setNewCategory] = useState("personal");
  const [dragTaskId, setDragTaskId] = useState<string | null>(null);

  const monthDays = useMemo(() => {
    const first = new Date(currentMonth.year, currentMonth.month, 1);
    const startOffset = first.getDay();
    const daysInMonth = new Date(currentMonth.year, currentMonth.month + 1, 0).getDate();
    const cells: (string | null)[] = [];
    for (let i = 0; i < startOffset; i++) cells.push(null);
    for (let d = 1; d <= daysInMonth; d++) {
      cells.push(getTodayISO(new Date(currentMonth.year, currentMonth.month, d)));
    }
    return cells;
  }, [currentMonth]);

  const weekDays = useMemo(() => {
    const dt = new Date(selectedDate + "T12:00:00");
    const start = addDaysISO(selectedDate, -dt.getDay());
    return Array.from({ length: 7 }, (_, i) => addDaysISO(start, i));
  }, [selectedDate]);

  const monthLabel = new Intl.DateTimeFormat("ar-EG", {
    month: "long",
    year: "numeric",
  }).format(new Date(currentMonth.year, currentMonth.month, 1));

  const handleAddTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    const res = await fetch("/api/tasks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: newTitle.trim(),
        dueDate: selectedDate,
        category: newCategory,
      }),
    });
    if (res.ok) {
      const data = await res.json();
      setTasksList((prev) => [...prev, data.task]);
      setNewTitle("");
      showToast("تمت إضافة المهمة إلى التقويم");
    }
  };

  const toggleTask = async (id: string, completed: boolean) => {
    setTasksList((prev) =>
      prev.map((t) => (t.id === id ? { ...t, completed: !completed } : t))
    );
    await safeMutate("/api/tasks", "PATCH", { id, completed: !completed });
  };

  const moveTaskToDate = async (taskId: string, targetDate: string) => {
    setTasksList((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, dueDate: targetDate } : t))
    );
    await safeMutate("/api/tasks", "PATCH", { id: taskId, dueDate: targetDate });
    showToast(`تم نقل المهمة إلى ${targetDate}`);
  };

  const deleteTask = async (id: string) => {
    setTasksList((prev) => prev.filter((t) => t.id !== id));
    await fetch(`/api/tasks?id=${id}`, { method: "DELETE" });
  };

  const getItemsForDate = (d: string) => ({
    tasks: tasksList.filter((t) => t.dueDate === d),
    exams: subjects.filter((s) => s.examDate === d),
    workouts: workouts.filter((w) => w.date === d),
    studyBlocks: planBlocks.filter((b) => b.date === d),
  });

  const selectedItems = getItemsForDate(selectedDate);

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <CalendarDays className="w-6 h-6" style={{ color: "var(--sage)" }} />
            <span>التقويم والتخطيط</span>
          </h1>
          <p className="text-sm mt-1" style={{ color: "var(--text-secondary)" }}>
            {gText(
              gender,
              "مهامكِ، امتحاناتكِ، تمارينكِ، وخطتكِ في مكان واحد (اسحبي المهام لتغيير يومها).",
              "مهامك، امتحاناتك، تمارينك، وخطتك في مكان واحد (اسحب المهام لتغيير يومها)."
            )}
          </p>
        </div>

        <div className="flex gap-1.5 p-1 rounded-2xl border self-start" style={{ borderColor: "var(--border-soft)", backgroundColor: "var(--bg-card)" }}>
          {[
            { id: "month" as const, label: "شهري" },
            { id: "week" as const, label: "أسبوعي" },
            { id: "day" as const, label: "يومي" },
          ].map((v) => (
            <button
              key={v.id}
              onClick={() => setView(v.id)}
              className="px-3.5 py-1.5 rounded-xl text-xs font-medium soft-transition"
              style={{
                backgroundColor: view === v.id ? "var(--bg-sage-soft)" : "transparent",
                color: view === v.id ? "var(--text-primary)" : "var(--text-secondary)",
              }}
            >
              {v.label}
            </button>
          ))}
        </div>
      </div>

      {view === "month" && (
        <section className="card-surface p-4 sm:p-6">
          <div className="flex items-center justify-between mb-4">
            <button
              onClick={() =>
                setCurrentMonth((prev) =>
                  prev.month === 0
                    ? { year: prev.year - 1, month: 11 }
                    : { year: prev.year, month: prev.month - 1 }
                )
              }
              className="p-2 rounded-xl border"
              style={{ borderColor: "var(--border-soft)" }}
            >
              <ChevronRight className="w-4 h-4" />
            </button>
            <h2 className="text-base font-bold">{monthLabel}</h2>
            <button
              onClick={() =>
                setCurrentMonth((prev) =>
                  prev.month === 11
                    ? { year: prev.year + 1, month: 0 }
                    : { year: prev.year, month: prev.month + 1 }
                )
              }
              className="p-2 rounded-xl border"
              style={{ borderColor: "var(--border-soft)" }}
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-7 gap-1.5 text-center text-[11px] font-semibold mb-2" style={{ color: "var(--text-muted)" }}>
            {ARABIC_DAYS_SHORT.map((d) => (
              <div key={d} className="py-1">{d}</div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1.5">
            {monthDays.map((d, idx) => {
              if (!d) return <div key={idx} className="h-16 sm:h-20" />;
              const items = getItemsForDate(d);
              const isSelected = d === selectedDate;
              const isToday = d === today;
              const count =
                items.tasks.length +
                items.exams.length +
                items.workouts.length +
                items.studyBlocks.length;

              return (
                <button
                  key={d}
                  onClick={() => setSelectedDate(d)}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={() => {
                    if (dragTaskId) {
                      moveTaskToDate(dragTaskId, d);
                      setDragTaskId(null);
                    }
                  }}
                  className="h-16 sm:h-20 p-1.5 rounded-2xl border flex flex-col items-start justify-between text-start soft-transition"
                  style={{
                    backgroundColor: isSelected
                      ? "var(--bg-sage-soft)"
                      : "var(--bg-page)",
                    borderColor: isToday
                      ? "var(--rose)"
                      : isSelected
                      ? "var(--sage)"
                      : "var(--border-soft)",
                  }}
                >
                  <span className="text-xs font-bold">{Number(d.slice(8))}</span>
                  {count > 0 && (
                    <div className="flex flex-wrap gap-1">
                      {items.tasks.length > 0 && (
                        <span className="w-2 h-2 rounded-full" style={{ backgroundColor: "var(--sage)" }} />
                      )}
                      {items.exams.length > 0 && (
                        <span className="w-2 h-2 rounded-full" style={{ backgroundColor: "var(--rose)" }} />
                      )}
                      {items.workouts.length > 0 && (
                        <span className="w-2 h-2 rounded-full bg-amber-500/70" />
                      )}
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </section>
      )}

      {view === "week" && (
        <section className="grid grid-cols-1 sm:grid-cols-7 gap-3">
          {weekDays.map((d, i) => {
            const items = getItemsForDate(d);
            const active = d === selectedDate;
            return (
              <div
                key={d}
                onClick={() => setSelectedDate(d)}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => {
                  if (dragTaskId) {
                    moveTaskToDate(dragTaskId, d);
                    setDragTaskId(null);
                  }
                }}
                className="card-surface p-3 cursor-pointer space-y-2"
                style={{
                  borderColor: active ? "var(--sage)" : "var(--border-soft)",
                  backgroundColor: active ? "var(--bg-sage-soft)" : "var(--bg-card)",
                }}
              >
                <div className="flex justify-between items-center text-xs font-bold">
                  <span>{ARABIC_DAYS_SHORT[i]}</span>
                  <span style={{ color: "var(--text-muted)" }}>{d.slice(5)}</span>
                </div>
                <div className="space-y-1">
                  {items.tasks.map((t) => (
                    <div
                      key={t.id}
                      draggable
                      onDragStart={() => setDragTaskId(t.id)}
                      className="text-[11px] p-1.5 rounded-xl border truncate"
                      style={{ backgroundColor: "var(--bg-page)", borderColor: "var(--border-soft)" }}
                    >
                      {t.title}
                    </div>
                  ))}
                  {items.exams.map((ex) => (
                    <div
                      key={ex.id}
                      className="text-[11px] p-1.5 rounded-xl truncate"
                      style={{ backgroundColor: "var(--bg-rose-soft)" }}
                    >
                      امتحان: {ex.name}
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </section>
      )}

      {/* Selected Day Agenda & Direct Add */}
      <section className="card-surface p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold">جدول يوم {selectedDate}</h2>
          <span className="text-xs" style={{ color: "var(--text-muted)" }}>
            {gText(
              gender,
              "اسحبي أي مهمة لأي يوم في التقويم لتغيير موعدها",
              "اسحب أي مهمة لأي يوم في التقويم لتغيير موعدها"
            )}
          </span>
        </div>

        <form onSubmit={handleAddTask} className="flex flex-col sm:flex-row gap-2">
          <input
            type="text"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder={gText(
              gender,
              "أضيفي مهمة أو موعدًا لهذا اليوم...",
              "أضف مهمة أو موعدًا لهذا اليوم..."
            )}
            className="flex-1 rounded-2xl px-4 py-2.5 text-sm border outline-none"
            style={{ backgroundColor: "var(--bg-page)", borderColor: "var(--border-soft)" }}
          />
          <select
            value={newCategory}
            onChange={(e) => setNewCategory(e.target.value)}
            className="rounded-2xl px-3 py-2.5 text-sm border outline-none"
            style={{ backgroundColor: "var(--bg-page)", borderColor: "var(--border-soft)" }}
          >
            <option value="personal">شخصي</option>
            <option value="study">دراسة</option>
            <option value="health">صحة</option>
            <option value="appointment">موعد</option>
          </select>
          <button
            type="submit"
            className="px-5 py-2.5 rounded-2xl text-sm font-semibold text-white flex items-center justify-center gap-1"
            style={{ backgroundColor: "var(--sage)" }}
          >
            <Plus className="w-4 h-4" />
            <span>إضافة</span>
          </button>
        </form>

        <div className="space-y-2">
          {selectedItems.exams.map((ex) => (
            <div
              key={ex.id}
              className="p-3 rounded-2xl text-xs font-semibold"
              style={{ backgroundColor: "var(--bg-rose-soft)" }}
            >
              🎓 موعد امتحان: {ex.name}
            </div>
          ))}
          {selectedItems.workouts.map((w) => (
            <div
              key={w.id}
              className="p-3 rounded-2xl text-xs font-semibold"
              style={{ backgroundColor: "var(--bg-sage-soft)" }}
            >
              💪 تمرين: {w.splitName}
            </div>
          ))}
          {selectedItems.studyBlocks.map((b) => (
            <div
              key={b.id}
              className="p-3 rounded-2xl border text-xs"
              style={{ backgroundColor: "var(--bg-page)", borderColor: "var(--border-soft)" }}
            >
              📖 خطة الدراسة: {b.title}
            </div>
          ))}
          {selectedItems.tasks.map((t) => (
            <div
              key={t.id}
              draggable
              onDragStart={() => setDragTaskId(t.id)}
              className="flex items-center justify-between p-3 rounded-2xl border cursor-grab active:cursor-grabbing"
              style={{ backgroundColor: "var(--bg-page)", borderColor: "var(--border-soft)" }}
            >
              <button
                onClick={() => toggleTask(t.id, t.completed)}
                className="flex items-center gap-2.5 text-start flex-1"
              >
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
              </button>
              <button
                onClick={() => deleteTask(t.id)}
                className="p-1 opacity-60 hover:opacity-100"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}

          {selectedItems.tasks.length === 0 &&
            selectedItems.exams.length === 0 &&
            selectedItems.workouts.length === 0 &&
            selectedItems.studyBlocks.length === 0 && (
              <p className="text-xs text-center py-6" style={{ color: "var(--text-muted)" }}>
                لا توجد عناصر مسجلة في هذا اليوم.
              </p>
            )}
        </div>
      </section>
    </div>
  );
}
