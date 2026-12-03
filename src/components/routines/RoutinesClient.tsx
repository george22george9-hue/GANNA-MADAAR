"use client";

import React, { useState } from "react";
import {
  Compass,
  Sun,
  Moon,
  RefreshCw,
  StickyNote,
  Plus,
  Trash2,
  Check,
  Maximize2,
  Minimize2,
  Bell,
} from "lucide-react";
import { useOffline } from "@/components/providers/OfflineProvider";
import { useToast } from "@/components/providers/ToastProvider";
import { gText } from "@/lib/gender";

const MORNING_STEPS = [
  { id: "m1", label: "صلاة الفجر وأذكار الصباح" },
  { id: "m2", label: "كوب ماء دافئ / ترطيب" },
  { id: "m3", label: "ترتيب السرير وتنفس هادئ" },
  { id: "m4", label: "تحديد أولوية اليوم (Today's Focus)" },
];

const NIGHT_STEPS = [
  { id: "n1", label: "أذكار المساء والوتر" },
  { id: "n2", label: "تجهيز ملابس ومهام الغد" },
  { id: "n3", label: "تدوين 3 نعم للامتنان" },
  { id: "n4", label: "ترك الهاتف قبل النوم بـ 30 دقيقة" },
];

const WEEKLY_RESET_STEPS = [
  { id: "w1", label: "مراجعة إنجازات الأسبوع بلطف" },
  { id: "w2", label: "تنظيف المكتب وترتيب الغرفة" },
  { id: "w3", label: "تخطيط جدول التمارين والوجبات" },
  { id: "w4", label: "مراجعة مواعيد الدراسة والأهداف" },
];

export function RoutinesClient({
  today,
  gender = "female",
  initialMorningDone,
  initialNightDone,
  initialWeeklyDone,
  initialFocus,
  initialNotes,
}: {
  today: string;
  gender?: "female" | "male";
  initialMorningDone: string[];
  initialNightDone: string[];
  initialWeeklyDone: string[];
  initialFocus: string;
  initialNotes: { id: string; content: string }[];
}) {
  const { safeMutate } = useOffline();
  const { showToast } = useToast();

  const [morningDone, setMorningDone] = useState<string[]>(initialMorningDone);
  const [nightDone, setNightDone] = useState<string[]>(initialNightDone);
  const [weeklyDone, setWeeklyDone] = useState<string[]>(initialWeeklyDone);
  const [notes, setNotes] = useState(initialNotes);
  const [noteText, setNoteText] = useState("");
  const [focusMode, setFocusMode] = useState(false);

  const toggleItem = async (
    field: "morningRoutineDone" | "nightRoutineDone" | "weeklyResetDone",
    list: string[],
    setList: (v: string[]) => void,
    id: string
  ) => {
    const next = list.includes(id) ? list.filter((x) => x !== id) : [...list, id];
    setList(next);
    await safeMutate("/api/checkin", "PATCH", { date: today, [field]: next });
  };

  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteText.trim()) return;
    const res = await fetch("/api/notes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content: noteText.trim() }),
    });
    if (res.ok) {
      const data = await res.json();
      setNotes((prev) => [data.note, ...prev]);
      setNoteText("");
    }
  };

  const deleteNote = async (id: string) => {
    setNotes((prev) => prev.filter((n) => n.id !== id));
    await fetch(`/api/notes?id=${id}`, { method: "DELETE" });
  };

  const enableReminders = async () => {
    if (typeof Notification === "undefined") {
      showToast("المتصفح لا يدعم الإشعارات", "error");
      return;
    }
    const perm = await Notification.requestPermission();
    if (perm === "granted") {
      new Notification("GANNA", {
        body: "تم تفعيل التذكيرات اللطيفة بنجاح ✨",
      });
      showToast("تم تفعيل الإشعارات الذكية");
    } else {
      showToast("لم يتم منح إذن الإشعارات", "info");
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Compass className="w-6 h-6" style={{ color: "var(--sage)" }} />
            <span>الروتين، الملاحظات، ووضع التركيز</span>
          </h1>
          <p className="text-sm mt-1" style={{ color: "var(--text-secondary)" }}>
            {gText(
              gender,
              "طقوس صباحية ومسائية هادئة، مراجعة أسبوعية، وملاحظاتكِ السريعة.",
              "طقوس صباحية ومسائية هادئة، مراجعة أسبوعية، وملاحظاتك السريعة."
            )}
          </p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={enableReminders}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-2xl text-xs font-medium border"
            style={{ borderColor: "var(--border-soft)", backgroundColor: "var(--bg-card)" }}
          >
            <Bell className="w-3.5 h-3.5" style={{ color: "var(--rose)" }} />
            <span>تفعيل التذكيرات</span>
          </button>
          <button
            onClick={() => setFocusMode(true)}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-2xl text-xs font-semibold text-white"
            style={{ backgroundColor: "var(--sage)" }}
          >
            <Maximize2 className="w-3.5 h-3.5" />
            <span>وضع التركيز</span>
          </button>
        </div>
      </div>

      {/* Routines Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <section className="card-surface p-5 space-y-3">
          <h2 className="text-base font-bold flex items-center gap-2">
            <Sun className="w-4 h-4" style={{ color: "var(--rose)" }} />
            <span>الروتين الصباحي</span>
          </h2>
          <div className="space-y-2">
            {MORNING_STEPS.map((s) => {
              const done = morningDone.includes(s.id);
              return (
                <button
                  key={s.id}
                  onClick={() =>
                    toggleItem("morningRoutineDone", morningDone, setMorningDone, s.id)
                  }
                  className="w-full flex items-center gap-2.5 p-3 rounded-2xl border text-start text-xs font-medium"
                  style={{
                    backgroundColor: done ? "var(--bg-sage-soft)" : "var(--bg-page)",
                    borderColor: done ? "var(--sage)" : "var(--border-soft)",
                  }}
                >
                  <span
                    className="w-4 h-4 rounded border flex items-center justify-center shrink-0"
                    style={{
                      backgroundColor: done ? "var(--sage)" : "transparent",
                      borderColor: done ? "var(--sage)" : "var(--border-soft)",
                      color: "#fff",
                    }}
                  >
                    {done && <Check className="w-2.5 h-2.5" />}
                  </span>
                  <span className={done ? "line-through opacity-60" : ""}>{s.label}</span>
                </button>
              );
            })}
          </div>
        </section>

        <section className="card-surface p-5 space-y-3">
          <h2 className="text-base font-bold flex items-center gap-2">
            <Moon className="w-4 h-4" style={{ color: "var(--sage)" }} />
            <span>الروتين المسائي</span>
          </h2>
          <div className="space-y-2">
            {NIGHT_STEPS.map((s) => {
              const done = nightDone.includes(s.id);
              return (
                <button
                  key={s.id}
                  onClick={() =>
                    toggleItem("nightRoutineDone", nightDone, setNightDone, s.id)
                  }
                  className="w-full flex items-center gap-2.5 p-3 rounded-2xl border text-start text-xs font-medium"
                  style={{
                    backgroundColor: done ? "var(--bg-sage-soft)" : "var(--bg-page)",
                    borderColor: done ? "var(--sage)" : "var(--border-soft)",
                  }}
                >
                  <span
                    className="w-4 h-4 rounded border flex items-center justify-center shrink-0"
                    style={{
                      backgroundColor: done ? "var(--sage)" : "transparent",
                      borderColor: done ? "var(--sage)" : "var(--border-soft)",
                      color: "#fff",
                    }}
                  >
                    {done && <Check className="w-2.5 h-2.5" />}
                  </span>
                  <span className={done ? "line-through opacity-60" : ""}>{s.label}</span>
                </button>
              );
            })}
          </div>
        </section>

        <section className="card-surface p-5 space-y-3">
          <h2 className="text-base font-bold flex items-center gap-2">
            <RefreshCw className="w-4 h-4" style={{ color: "var(--sage)" }} />
            <span>التهيئة الأسبوعية (Weekly Reset)</span>
          </h2>
          <div className="space-y-2">
            {WEEKLY_RESET_STEPS.map((s) => {
              const done = weeklyDone.includes(s.id);
              return (
                <button
                  key={s.id}
                  onClick={() =>
                    toggleItem("weeklyResetDone", weeklyDone, setWeeklyDone, s.id)
                  }
                  className="w-full flex items-center gap-2.5 p-3 rounded-2xl border text-start text-xs font-medium"
                  style={{
                    backgroundColor: done ? "var(--bg-sage-soft)" : "var(--bg-page)",
                    borderColor: done ? "var(--sage)" : "var(--border-soft)",
                  }}
                >
                  <span
                    className="w-4 h-4 rounded border flex items-center justify-center shrink-0"
                    style={{
                      backgroundColor: done ? "var(--sage)" : "transparent",
                      borderColor: done ? "var(--sage)" : "var(--border-soft)",
                      color: "#fff",
                    }}
                  >
                    {done && <Check className="w-2.5 h-2.5" />}
                  </span>
                  <span className={done ? "line-through opacity-60" : ""}>{s.label}</span>
                </button>
              );
            })}
          </div>
        </section>
      </div>

      {/* Quick Notes */}
      <section className="card-surface p-5 sm:p-6 space-y-4">
        <h2 className="text-base font-bold flex items-center gap-2">
          <StickyNote className="w-4 h-4" style={{ color: "var(--rose)" }} />
          <span>الملاحظات السريعة</span>
        </h2>

        <form onSubmit={handleAddNote} className="flex gap-2">
          <input
            type="text"
            value={noteText}
            onChange={(e) => setNoteText(e.target.value)}
            placeholder="دوّني فكرة سريعة أو تذكيرًا..."
            className="flex-1 rounded-2xl px-4 py-2.5 text-sm border outline-none"
            style={{ backgroundColor: "var(--bg-page)", borderColor: "var(--border-soft)" }}
          />
          <button
            type="submit"
            className="px-4 py-2.5 rounded-2xl text-white"
            style={{ backgroundColor: "var(--sage)" }}
          >
            <Plus className="w-4 h-4" />
          </button>
        </form>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {notes.map((n) => (
            <div
              key={n.id}
              className="p-4 rounded-2xl border flex items-start justify-between gap-2"
              style={{ backgroundColor: "var(--bg-page)", borderColor: "var(--border-soft)" }}
            >
              <p className="text-xs leading-relaxed whitespace-pre-wrap">{n.content}</p>
              <button
                onClick={() => deleteNote(n.id)}
                className="p-1 opacity-50 hover:opacity-100 shrink-0"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Focus Mode Overlay */}
      {focusMode && (
        <div
          className="fixed inset-0 z-50 flex flex-col items-center justify-center p-6 text-center animate-fade-in"
          style={{ backgroundColor: "var(--bg-page)" }}
        >
          <button
            onClick={() => setFocusMode(false)}
            className="absolute top-6 end-6 flex items-center gap-1.5 px-4 py-2 rounded-2xl border text-xs"
            style={{ borderColor: "var(--border-soft)", backgroundColor: "var(--bg-card)" }}
          >
            <Minimize2 className="w-4 h-4" />
            <span>خروج من وضع التركيز</span>
          </button>

          <div className="max-w-lg space-y-6">
            <span
              className="px-4 py-1.5 rounded-full text-xs font-medium"
              style={{ backgroundColor: "var(--bg-sage-soft)", color: "var(--sage)" }}
            >
              وضع التركيز الهادئ
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold leading-relaxed">
              {initialFocus ||
                gText(
                  gender,
                  "ركّزي على خطوة واحدة فقط الآن، بهدوء وحضور.",
                  "ركّز على خطوة واحدة فقط الآن، بهدوء وحضور."
                )}
            </h2>
            <p className="text-sm" style={{ color: "var(--text-secondary)" }}>
              {gText(
                gender,
                "خذي نفسًا عميقًا، وأبعدي المشتتات لدقائق معدودة.",
                "خذ نفسًا عميقًا، وأبعد المشتتات لدقائق معدودة."
              )}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
