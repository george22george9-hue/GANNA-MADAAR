"use client";

import React, { useState } from "react";
import { X, CheckSquare, Sparkles, StickyNote, Droplets } from "lucide-react";
import { useOffline } from "@/components/providers/OfflineProvider";
import { useToast } from "@/components/providers/ToastProvider";
import { getTodayISO } from "@/lib/dates";

interface QuickAddModalProps {
  open: boolean;
  onClose: () => void;
  onCreated?: () => void;
}

type Tab = "task" | "habit" | "note" | "water";

export function QuickAddModal({ open, onClose, onCreated }: QuickAddModalProps) {
  const [tab, setTab] = useState<Tab>("task");
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("personal");
  const [dueDate, setDueDate] = useState(getTodayISO());
  const [priority, setPriority] = useState("medium");
  const [saving, setSaving] = useState(false);

  const { safeMutate } = useOffline();
  const { showToast } = useToast();

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (tab !== "water" && !title.trim()) {
      showToast("يرجى كتابة العنوان أولًا", "error");
      return;
    }

    setSaving(true);
    try {
      if (tab === "task") {
        await safeMutate("/api/tasks", "POST", {
          title: title.trim(),
          category,
          dueDate,
          priority,
        });
        showToast("تمت إضافة المهمة بنجاح");
      } else if (tab === "habit") {
        await safeMutate("/api/habits", "POST", {
          title: title.trim(),
          category: category === "personal" ? "general" : category,
          targetDays: [0, 1, 2, 3, 4, 5, 6],
          targetCount: 1,
        });
        showToast("تمت إضافة العادة الجديدة");
      } else if (tab === "note") {
        await safeMutate("/api/notes", "POST", {
          content: title.trim(),
          color: "cream",
        });
        showToast("تم حفظ الملاحظة السريعة");
      } else if (tab === "water") {
        await safeMutate("/api/checkin", "PATCH", {
          date: getTodayISO(),
          incrementWater: 1,
        });
        showToast("تم تسجيل كوب ماء إضافي 💧");
      }

      setTitle("");
      onCreated?.();
      onClose();
    } catch {
      showToast("تعذر الحفظ، حاولي مجددًا", "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/35 backdrop-blur-[2px] p-0 sm:p-4">
      <div
        className="w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl p-6 border shadow-xl animate-fade-in"
        style={{
          backgroundColor: "var(--bg-card)",
          borderColor: "var(--border-soft)",
        }}
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold" style={{ color: "var(--text-primary)" }}>
            إضافة سريعة
          </h3>
          <button
            onClick={onClose}
            className="p-2 rounded-full hover:opacity-75 soft-transition"
            style={{ backgroundColor: "var(--bg-subtle)" }}
            aria-label="إغلاق"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-4 gap-2 mb-5">
          {[
            { id: "task" as Tab, label: "مهمة", icon: CheckSquare },
            { id: "habit" as Tab, label: "عادة", icon: Sparkles },
            { id: "note" as Tab, label: "ملاحظة", icon: StickyNote },
            { id: "water" as Tab, label: "كوب ماء", icon: Droplets },
          ].map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className="flex flex-col items-center gap-1.5 py-2.5 px-2 rounded-2xl text-xs font-medium border soft-transition"
                style={{
                  backgroundColor: active ? "var(--bg-sage-soft)" : "transparent",
                  borderColor: active ? "var(--sage)" : "var(--border-soft)",
                  color: active ? "var(--text-primary)" : "var(--text-secondary)",
                }}
              >
                <Icon className="w-4 h-4" style={{ color: active ? "var(--sage)" : undefined }} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {tab === "water" ? (
            <div
              className="p-4 rounded-2xl text-center text-sm"
              style={{ backgroundColor: "var(--bg-sage-soft)", color: "var(--text-primary)" }}
            >
              سيتم إضافة كوب ماء واحد (+1) إلى سجل اليوم.
            </div>
          ) : (
            <>
              <div>
                <label className="block text-xs font-medium mb-1.5" style={{ color: "var(--text-secondary)" }}>
                  {tab === "task"
                    ? "ما المهمة؟"
                    : tab === "habit"
                    ? "اسم العادة اليومية"
                    : "اكتبي ملاحظتكِ"}
                </label>
                {tab === "note" ? (
                  <textarea
                    rows={3}
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="فكرة سريعة، تذكير لطيف، أو خاطر..."
                    className="w-full rounded-2xl px-4 py-3 text-sm border outline-none focus:ring-2"
                    style={{
                      backgroundColor: "var(--bg-page)",
                      borderColor: "var(--border-soft)",
                    }}
                  />
                ) : (
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder={
                      tab === "task" ? "مثال: مراجعة الفصل الثالث" : "مثال: قراءة 10 صفحات"
                    }
                    className="w-full rounded-2xl px-4 py-3 text-sm border outline-none"
                    style={{
                      backgroundColor: "var(--bg-page)",
                      borderColor: "var(--border-soft)",
                    }}
                  />
                )}
              </div>

              {tab !== "note" && (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium mb-1.5" style={{ color: "var(--text-secondary)" }}>
                      التصنيف
                    </label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="w-full rounded-2xl px-3 py-2.5 text-sm border outline-none"
                      style={{
                        backgroundColor: "var(--bg-page)",
                        borderColor: "var(--border-soft)",
                      }}
                    >
                      <option value="personal">شخصي</option>
                      <option value="study">دراسة</option>
                      <option value="health">صحة</option>
                      <option value="faith">عبادة</option>
                      {tab === "task" && <option value="appointment">موعد</option>}
                    </select>
                  </div>

                  {tab === "task" && (
                    <div>
                      <label className="block text-xs font-medium mb-1.5" style={{ color: "var(--text-secondary)" }}>
                        الأولوية
                      </label>
                      <select
                        value={priority}
                        onChange={(e) => setPriority(e.target.value)}
                        className="w-full rounded-2xl px-3 py-2.5 text-sm border outline-none"
                        style={{
                          backgroundColor: "var(--bg-page)",
                          borderColor: "var(--border-soft)",
                        }}
                      >
                        <option value="low">هادئة</option>
                        <option value="medium">متوسطة</option>
                        <option value="high">مهمة</option>
                      </select>
                    </div>
                  )}
                </div>
              )}

              {tab === "task" && (
                <div>
                  <label className="block text-xs font-medium mb-1.5" style={{ color: "var(--text-secondary)" }}>
                    التاريخ
                  </label>
                  <input
                    type="date"
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    className="w-full rounded-2xl px-4 py-2.5 text-sm border outline-none"
                    style={{
                      backgroundColor: "var(--bg-page)",
                      borderColor: "var(--border-soft)",
                    }}
                  />
                </div>
              )}
            </>
          )}

          <button
            type="submit"
            disabled={saving}
            className="w-full py-3 rounded-2xl text-sm font-semibold text-white soft-transition disabled:opacity-60"
            style={{ backgroundColor: "var(--sage)" }}
          >
            {saving ? "جاري الحفظ..." : "حفظ"}
          </button>
        </form>
      </div>
    </div>
  );
}
