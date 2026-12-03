"use client";

import React, { useState } from "react";
import {
  Sparkles,
  Target,
  BookMarked,
  PenLine,
  Plus,
  Check,
  Trash2,
  Star,
} from "lucide-react";
import { useToast } from "@/components/providers/ToastProvider";
import { useOffline } from "@/components/providers/OfflineProvider";
import { gText } from "@/lib/gender";

interface GrowthProps {
  today: string;
  gender?: "female" | "male";
  initialGoals: {
    id: string;
    title: string;
    category: string;
    timeframe: string;
    completed: boolean;
  }[];
  initialMilestones: {
    id: string;
    goalId: string;
    title: string;
    completed: boolean;
  }[];
  initialLearning: {
    id: string;
    type: string;
    title: string;
    authorOrSource: string | null;
    totalUnits: number;
    completedUnits: number;
    status: string;
  }[];
  initialJournals: {
    id: string;
    date: string;
    title: string | null;
    content: string;
  }[];
  initialReflection: {
    gratitude: string;
    reflection: string;
    dayRating: number;
  };
}

const GOAL_CATEGORIES = [
  { id: "health", label: "الصحة" },
  { id: "faith", label: "الإيمان والعبادة" },
  { id: "education", label: "التعليم والدراسة" },
  { id: "personal_growth", label: "التطوير الشخصي" },
];

export function GrowthClient({
  today,
  gender = "female",
  initialGoals,
  initialMilestones,
  initialLearning,
  initialJournals,
  initialReflection,
}: GrowthProps) {
  const { showToast } = useToast();
  const { safeMutate } = useOffline();

  const [tab, setTab] = useState<"goals" | "learning" | "journal">("goals");

  // Goals state
  const [goals, setGoals] = useState(initialGoals);
  const [milestones, setMilestones] = useState(initialMilestones);
  const [goalTitle, setGoalTitle] = useState("");
  const [goalCat, setGoalCat] = useState("personal_growth");
  const [goalTimeframe, setGoalTimeframe] = useState("monthly");
  const [milestoneInputs, setMilestoneInputs] = useState<Record<string, string>>({});

  // Learning state
  const [learning, setLearning] = useState(initialLearning);
  const [learnType, setLearnType] = useState("book");
  const [learnTitle, setLearnTitle] = useState("");
  const [learnSource, setLearnSource] = useState("");
  const [learnTotal, setLearnTotal] = useState(200);

  // Journal & Reflection state
  const [journals, setJournals] = useState(initialJournals);
  const [journalTitle, setJournalTitle] = useState("");
  const [journalContent, setJournalContent] = useState("");
  const [gratitude, setGratitude] = useState(initialReflection.gratitude);
  const [reflection, setReflection] = useState(initialReflection.reflection);
  const [dayRating, setDayRating] = useState(initialReflection.dayRating);

  const handleAddGoal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!goalTitle.trim()) return;
    const res = await fetch("/api/growth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "add_goal",
        title: goalTitle.trim(),
        category: goalCat,
        timeframe: goalTimeframe,
      }),
    });
    if (res.ok) {
      const data = await res.json();
      setGoals((prev) => [...prev, data.goal]);
      setGoalTitle("");
      showToast("تمت إضافة الهدف");
    }
  };

  const toggleGoal = async (id: string, completed: boolean) => {
    setGoals((prev) =>
      prev.map((g) => (g.id === id ? { ...g, completed: !completed } : g))
    );
    await safeMutate("/api/growth", "PATCH", {
      type: "goal",
      id,
      completed: !completed,
    });
  };

  const deleteGoal = async (id: string) => {
    setGoals((prev) => prev.filter((g) => g.id !== id));
    await fetch(`/api/growth?type=goal&id=${id}`, { method: "DELETE" });
  };

  const handleAddMilestone = async (goalId: string) => {
    const text = (milestoneInputs[goalId] || "").trim();
    if (!text) return;
    const res = await fetch("/api/growth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "add_milestone", goalId, title: text }),
    });
    if (res.ok) {
      const data = await res.json();
      setMilestones((prev) => [...prev, data.milestone]);
      setMilestoneInputs((prev) => ({ ...prev, [goalId]: "" }));
    }
  };

  const toggleMilestone = async (id: string, completed: boolean) => {
    setMilestones((prev) =>
      prev.map((m) => (m.id === id ? { ...m, completed: !completed } : m))
    );
    await safeMutate("/api/growth", "PATCH", {
      type: "milestone",
      id,
      completed: !completed,
    });
  };

  const handleAddLearning = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!learnTitle.trim()) return;
    const res = await fetch("/api/growth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "add_learning",
        type: learnType,
        title: learnTitle.trim(),
        authorOrSource: learnSource.trim() || null,
        totalUnits: learnTotal,
      }),
    });
    if (res.ok) {
      const data = await res.json();
      setLearning((prev) => [...prev, data.item]);
      setLearnTitle("");
      setLearnSource("");
      showToast("تمت الإضافة بنجاح");
    }
  };

  const updateLearningProgress = async (id: string, completedUnits: number, total: number) => {
    const status = completedUnits >= total ? "completed" : "in_progress";
    setLearning((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, completedUnits, status } : item
      )
    );
    await safeMutate("/api/growth", "PATCH", {
      type: "learning",
      id,
      completedUnits,
      status,
    });
  };

  const deleteLearning = async (id: string) => {
    setLearning((prev) => prev.filter((l) => l.id !== id));
    await fetch(`/api/growth?type=learning&id=${id}`, { method: "DELETE" });
  };

  const saveDailyReflection = async () => {
    await safeMutate("/api/checkin", "PATCH", {
      date: today,
      gratitude,
      reflection,
      dayRating,
    });
    showToast("تم حفظ تأملات اليوم");
  };

  const handleAddJournal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!journalContent.trim()) return;
    const res = await fetch("/api/growth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "add_journal",
        date: today,
        title: journalTitle.trim() || null,
        content: journalContent.trim(),
      }),
    });
    if (res.ok) {
      const data = await res.json();
      setJournals((prev) => [data.journal, ...prev]);
      setJournalTitle("");
      setJournalContent("");
      showToast("تم حفظ التدوينة");
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Sparkles className="w-6 h-6" style={{ color: "var(--sage)" }} />
          <span>التطوير الشخصي وأهدافي</span>
        </h1>
        <p className="text-sm mt-1" style={{ color: "var(--text-secondary)" }}>
          {gText(
            gender,
            "مساحة لأهدافكِ، قراءاتكِ، مهاراتكِ، وخواطركِ اليومية.",
            "مساحة لأهدافك، قراءاتك، مهاراتك، وخواطرك اليومية."
          )}
        </p>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1">
        {[
          { id: "goals" as const, label: "أهدافي (My Goals)", icon: Target },
          { id: "learning" as const, label: "الكتب والمهارات والكورسات", icon: BookMarked },
          { id: "journal" as const, label: "التدوين والامتنان", icon: PenLine },
        ].map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className="flex items-center gap-2 px-4 py-2.5 rounded-2xl text-sm font-medium border soft-transition shrink-0"
              style={{
                backgroundColor: active ? "var(--bg-sage-soft)" : "var(--bg-card)",
                borderColor: active ? "var(--sage)" : "var(--border-soft)",
              }}
            >
              <Icon className="w-4 h-4" style={{ color: active ? "var(--sage)" : undefined }} />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {tab === "goals" && (
        <div className="space-y-5">
          <section className="card-surface p-5">
            <form onSubmit={handleAddGoal} className="grid grid-cols-1 sm:grid-cols-12 gap-3">
              <input
                type="text"
                placeholder="اكتبي هدفًا جديدًا..."
                value={goalTitle}
                onChange={(e) => setGoalTitle(e.target.value)}
                className="sm:col-span-5 rounded-2xl px-4 py-2.5 text-sm border outline-none"
                style={{ backgroundColor: "var(--bg-page)", borderColor: "var(--border-soft)" }}
              />
              <select
                value={goalCat}
                onChange={(e) => setGoalCat(e.target.value)}
                className="sm:col-span-3 rounded-2xl px-3 py-2.5 text-sm border outline-none"
                style={{ backgroundColor: "var(--bg-page)", borderColor: "var(--border-soft)" }}
              >
                {GOAL_CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
              </select>
              <select
                value={goalTimeframe}
                onChange={(e) => setGoalTimeframe(e.target.value)}
                className="sm:col-span-2 rounded-2xl px-3 py-2.5 text-sm border outline-none"
                style={{ backgroundColor: "var(--bg-page)", borderColor: "var(--border-soft)" }}
              >
                <option value="monthly">هدف الشهر</option>
                <option value="yearly">هدف السنة</option>
              </select>
              <button
                type="submit"
                className="sm:col-span-2 py-2.5 rounded-2xl text-sm font-semibold text-white"
                style={{ backgroundColor: "var(--sage)" }}
              >
                إضافة هدف
              </button>
            </form>
          </section>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {GOAL_CATEGORIES.map((cat) => {
              const catGoals = goals.filter((g) => g.category === cat.id);
              return (
                <section key={cat.id} className="card-surface p-5 space-y-3">
                  <h2 className="text-base font-bold">{cat.label}</h2>
                  {catGoals.length === 0 ? (
                    <p className="text-xs py-4" style={{ color: "var(--text-muted)" }}>
                      لا توجد أهداف في هذا القسم بعد.
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {catGoals.map((goal) => {
                        const gMilestones = milestones.filter((m) => m.goalId === goal.id);
                        return (
                          <div
                            key={goal.id}
                            className="p-3.5 rounded-2xl border space-y-2.5"
                            style={{ backgroundColor: "var(--bg-page)", borderColor: "var(--border-soft)" }}
                          >
                            <div className="flex items-start justify-between gap-2">
                              <button
                                onClick={() => toggleGoal(goal.id, goal.completed)}
                                className="flex items-center gap-2.5 text-start flex-1"
                              >
                                <span
                                  className="w-5 h-5 rounded-lg border flex items-center justify-center shrink-0"
                                  style={{
                                    backgroundColor: goal.completed ? "var(--sage)" : "transparent",
                                    borderColor: goal.completed ? "var(--sage)" : "var(--border-soft)",
                                    color: "#fff",
                                  }}
                                >
                                  {goal.completed && <Check className="w-3 h-3" />}
                                </span>
                                <div>
                                  <p className={`text-sm font-semibold ${goal.completed ? "line-through opacity-60" : ""}`}>
                                    {goal.title}
                                  </p>
                                  <span className="text-[10px]" style={{ color: "var(--rose)" }}>
                                    {goal.timeframe === "monthly" ? "هدف الشهر" : "هدف السنة"}
                                  </span>
                                </div>
                              </button>
                              <button
                                onClick={() => deleteGoal(goal.id)}
                                className="p-1 opacity-60 hover:opacity-100"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>

                            {/* Milestones */}
                            {gMilestones.length > 0 && (
                              <div className="ps-6 space-y-1.5">
                                {gMilestones.map((m) => (
                                  <button
                                    key={m.id}
                                    onClick={() => toggleMilestone(m.id, m.completed)}
                                    className="flex items-center gap-2 text-xs text-start w-full"
                                  >
                                    <span
                                      className="w-4 h-4 rounded border flex items-center justify-center shrink-0"
                                      style={{
                                        backgroundColor: m.completed ? "var(--sage)" : "transparent",
                                        borderColor: m.completed ? "var(--sage)" : "var(--border-soft)",
                                        color: "#fff",
                                      }}
                                    >
                                      {m.completed && <Check className="w-2.5 h-2.5" />}
                                    </span>
                                    <span className={m.completed ? "line-through opacity-60" : ""}>
                                      {m.title}
                                    </span>
                                  </button>
                                ))}
                              </div>
                            )}

                            <div className="flex gap-1.5 ps-6">
                              <input
                                type="text"
                                placeholder="أضيفي خطوة صغيرة (Milestone)..."
                                value={milestoneInputs[goal.id] || ""}
                                onChange={(e) =>
                                  setMilestoneInputs((prev) => ({
                                    ...prev,
                                    [goal.id]: e.target.value,
                                  }))
                                }
                                className="flex-1 rounded-xl px-2.5 py-1 text-xs border outline-none"
                                style={{ backgroundColor: "var(--bg-card)", borderColor: "var(--border-soft)" }}
                              />
                              <button
                                onClick={() => handleAddMilestone(goal.id)}
                                className="px-2.5 py-1 rounded-xl text-xs text-white"
                                style={{ backgroundColor: "var(--sage)" }}
                              >
                                <Plus className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </section>
              );
            })}
          </div>
        </div>
      )}

      {tab === "learning" && (
        <div className="space-y-5">
          <section className="card-surface p-5">
            <form onSubmit={handleAddLearning} className="grid grid-cols-1 sm:grid-cols-12 gap-3">
              <select
                value={learnType}
                onChange={(e) => setLearnType(e.target.value)}
                className="sm:col-span-2 rounded-2xl px-3 py-2.5 text-sm border outline-none"
                style={{ backgroundColor: "var(--bg-page)", borderColor: "var(--border-soft)" }}
              >
                <option value="book">كتاب</option>
                <option value="course">كورس</option>
                <option value="skill">مهارة</option>
              </select>
              <input
                type="text"
                placeholder="العنوان..."
                value={learnTitle}
                onChange={(e) => setLearnTitle(e.target.value)}
                className="sm:col-span-4 rounded-2xl px-4 py-2.5 text-sm border outline-none"
                style={{ backgroundColor: "var(--bg-page)", borderColor: "var(--border-soft)" }}
              />
              <input
                type="text"
                placeholder="المؤلف / المنصة"
                value={learnSource}
                onChange={(e) => setLearnSource(e.target.value)}
                className="sm:col-span-3 rounded-2xl px-4 py-2.5 text-sm border outline-none"
                style={{ backgroundColor: "var(--bg-page)", borderColor: "var(--border-soft)" }}
              />
              <input
                type="number"
                min="1"
                placeholder="الصفحات/الدروس"
                value={learnTotal}
                onChange={(e) => setLearnTotal(Number(e.target.value) || 100)}
                className="sm:col-span-1 rounded-2xl px-2 py-2.5 text-sm border outline-none text-center"
                style={{ backgroundColor: "var(--bg-page)", borderColor: "var(--border-soft)" }}
              />
              <button
                type="submit"
                className="sm:col-span-2 py-2.5 rounded-2xl text-sm font-semibold text-white"
                style={{ backgroundColor: "var(--sage)" }}
              >
                إضافة
              </button>
            </form>
          </section>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {learning.map((item) => {
              const pct = Math.min(
                100,
                Math.round((item.completedUnits / Math.max(1, item.totalUnits)) * 100)
              );
              return (
                <div key={item.id} className="card-surface p-5 space-y-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <span
                        className="text-[11px] px-2.5 py-0.5 rounded-full"
                        style={{ backgroundColor: "var(--bg-sage-soft)", color: "var(--sage)" }}
                      >
                        {item.type === "book" ? "كتاب" : item.type === "course" ? "كورس" : "مهارة"}
                      </span>
                      <h3 className="text-base font-bold mt-1.5">{item.title}</h3>
                      {item.authorOrSource && (
                        <p className="text-xs" style={{ color: "var(--text-secondary)" }}>
                          {item.authorOrSource}
                        </p>
                      )}
                    </div>
                    <button
                      onClick={() => deleteLearning(item.id)}
                      className="p-1 opacity-60 hover:opacity-100"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex justify-between text-xs">
                      <span>
                        {item.completedUnits} / {item.totalUnits}
                      </span>
                      <span className="font-bold">{pct}%</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max={item.totalUnits}
                      value={item.completedUnits}
                      onChange={(e) =>
                        updateLearningProgress(item.id, Number(e.target.value), item.totalUnits)
                      }
                      className="w-full accent-[#7E9B86]"
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {tab === "journal" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Daily Reflection & Gratitude */}
          <section className="card-surface p-5 sm:p-6 space-y-4">
            <h2 className="text-base font-bold">تأمل اليوم والامتنان</h2>
            <div>
              <label className="block text-xs mb-1.5" style={{ color: "var(--text-secondary)" }}>
                تقييمكِ لليوم
              </label>
              <div className="flex gap-2">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    onClick={() => setDayRating(n)}
                    className="p-2 rounded-xl border"
                    style={{
                      backgroundColor: dayRating >= n ? "var(--bg-rose-soft)" : "var(--bg-page)",
                      borderColor: dayRating >= n ? "var(--rose)" : "var(--border-soft)",
                    }}
                  >
                    <Star
                      className="w-4 h-4"
                      style={{
                        color: dayRating >= n ? "var(--rose)" : "var(--text-muted)",
                        fill: dayRating >= n ? "var(--rose)" : "none",
                      }}
                    />
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs mb-1" style={{ color: "var(--text-secondary)" }}>
                امتنان اليوم (ثلاث نعم تشكرين الله عليها)
              </label>
              <textarea
                rows={2}
                value={gratitude}
                onChange={(e) => setGratitude(e.target.value)}
                placeholder="الحمد لله على..."
                className="w-full rounded-2xl px-4 py-2.5 text-sm border outline-none"
                style={{ backgroundColor: "var(--bg-page)", borderColor: "var(--border-soft)" }}
              />
            </div>

            <div>
              <label className="block text-xs mb-1" style={{ color: "var(--text-secondary)" }}>
                مراجعة لطيفة لليوم (Daily Reflection)
              </label>
              <textarea
                rows={3}
                value={reflection}
                onChange={(e) => setReflection(e.target.value)}
                placeholder="ما الذي سار بشكل جميل اليوم؟ وما الذي تتمنينه غدًا؟"
                className="w-full rounded-2xl px-4 py-2.5 text-sm border outline-none"
                style={{ backgroundColor: "var(--bg-page)", borderColor: "var(--border-soft)" }}
              />
            </div>

            <button
              onClick={saveDailyReflection}
              className="w-full py-2.5 rounded-2xl text-sm font-semibold text-white"
              style={{ backgroundColor: "var(--sage)" }}
            >
              حفظ تأملات اليوم
            </button>
          </section>

          {/* Journaling */}
          <section className="card-surface p-5 sm:p-6 space-y-4">
            <h2 className="text-base font-bold">دفتر التدوين (Journaling)</h2>
            <form onSubmit={handleAddJournal} className="space-y-3">
              <input
                type="text"
                placeholder="عنوان التدوينة (اختياري)"
                value={journalTitle}
                onChange={(e) => setJournalTitle(e.target.value)}
                className="w-full rounded-2xl px-4 py-2 text-sm border outline-none"
                style={{ backgroundColor: "var(--bg-page)", borderColor: "var(--border-soft)" }}
              />
              <textarea
                rows={3}
                placeholder="اكتبي بحرية..."
                value={journalContent}
                onChange={(e) => setJournalContent(e.target.value)}
                className="w-full rounded-2xl px-4 py-2.5 text-sm border outline-none"
                style={{ backgroundColor: "var(--bg-page)", borderColor: "var(--border-soft)" }}
              />
              <button
                type="submit"
                className="w-full py-2.5 rounded-2xl text-sm font-semibold text-white"
                style={{ backgroundColor: "var(--rose)" }}
              >
                حفظ التدوينة
              </button>
            </form>

            <div className="space-y-2.5 max-h-60 overflow-y-auto pt-2">
              {journals.map((j) => (
                <div
                  key={j.id}
                  className="p-3.5 rounded-2xl border"
                  style={{ backgroundColor: "var(--bg-page)", borderColor: "var(--border-soft)" }}
                >
                  <div className="flex justify-between text-xs mb-1" style={{ color: "var(--text-muted)" }}>
                    <span className="font-semibold" style={{ color: "var(--text-primary)" }}>
                      {j.title || "خاطرة"}
                    </span>
                    <span>{j.date}</span>
                  </div>
                  <p className="text-xs leading-relaxed whitespace-pre-wrap">{j.content}</p>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
