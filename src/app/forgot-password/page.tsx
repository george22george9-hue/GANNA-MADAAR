"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Sparkles, ArrowRight } from "lucide-react";
import { APP_CONFIG } from "@/config/app";

export default function ForgotPasswordPage() {
  const router = useRouter();
  const [identifier, setIdentifier] = useState("");
  const [name, setName] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!identifier.trim()) {
      setError("يرجى إدخال البريد الإلكتروني أو رقم الهاتف");
      return;
    }
    if (!name.trim()) {
      setError("يرجى إدخال الاسم المسجل للتحقق من ملكية الحساب");
      return;
    }
    if (newPassword.length < 6) {
      setError("كلمة المرور الجديدة يجب أن تكون 6 أحرف على الأقل");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: identifier.trim(),
          name: name.trim(),
          newPassword,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "تعذر إعادة تعيين كلمة المرور");
        setLoading(false);
        return;
      }
      setSuccess(true);
      setTimeout(() => {
        router.push("/login");
      }, 1800);
    } catch {
      setError("تعذر الاتصال بالخادم");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-md card-surface p-7 sm:p-8 animate-fade-in">
        <div className="text-center mb-6">
          <div
            className="w-12 h-12 rounded-2xl mx-auto mb-3 flex items-center justify-center"
            style={{ backgroundColor: "var(--bg-sage-soft)" }}
          >
            <Sparkles className="w-6 h-6" style={{ color: "var(--sage-deep)" }} />
          </div>
          <h1 className="text-2xl font-bold" style={{ color: "var(--text-primary)" }}>
            استعادة كلمة المرور
          </h1>
          <p className="text-xs mt-1.5" style={{ color: "var(--text-secondary)" }}>
            أدخل بيانات حسابك لتعيين كلمة مرور جديدة
          </p>
        </div>

        {error && (
          <div
            className="mb-4 p-3 rounded-2xl text-xs font-semibold text-center border"
            style={{
              backgroundColor: "var(--bg-rose-soft)",
              borderColor: "var(--rose)",
              color: "var(--rose-deep)",
            }}
          >
            {error}
          </div>
        )}

        {success ? (
          <div
            className="p-4 rounded-2xl text-sm font-semibold text-center border"
            style={{
              backgroundColor: "var(--bg-sage-soft)",
              borderColor: "var(--sage)",
              color: "var(--sage-deep)",
            }}
          >
            تم تحديث كلمة المرور بنجاح! جاري تحويلك لصفحة تسجيل الدخول...
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <div>
              <label className="block text-xs font-semibold mb-1.5" style={{ color: "var(--text-secondary)" }}>
                البريد الإلكتروني أو رقم الهاتف
              </label>
              <input
                type="text"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="name@example.com أو 010xxxxxxxx"
                className="w-full rounded-2xl px-4 py-3 text-sm border outline-none"
                style={{ backgroundColor: "var(--bg-page)", borderColor: "var(--border-soft)" }}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1.5" style={{ color: "var(--text-secondary)" }}>
                الاسم المسجل في الحساب
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="الاسم الذي أنشأت به الحساب"
                className="w-full rounded-2xl px-4 py-3 text-sm border outline-none"
                style={{ backgroundColor: "var(--bg-page)", borderColor: "var(--border-soft)" }}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1.5" style={{ color: "var(--text-secondary)" }}>
                كلمة المرور الجديدة (6 أحرف فأكثر)
              </label>
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-2xl px-4 py-3 text-sm border outline-none"
                style={{ backgroundColor: "var(--bg-page)", borderColor: "var(--border-soft)" }}
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-2xl text-sm font-bold text-white soft-transition disabled:opacity-60"
              style={{ backgroundColor: "var(--sage)" }}
            >
              {loading ? "جاري التحديث..." : "تحديث كلمة المرور"}
            </button>
          </form>
        )}

        <div className="mt-6 text-center">
          <Link
            href="/login"
            className="inline-flex items-center gap-1.5 text-xs font-bold underline"
            style={{ color: "var(--sage-deep)" }}
          >
            <ArrowRight className="w-3.5 h-3.5" />
            <span>العودة إلى تسجيل الدخول</span>
          </Link>
        </div>

        <p className="text-center text-[11px] mt-4 pt-3 border-t" style={{ borderColor: "var(--border-soft)", color: "var(--text-muted)" }}>
          أحد مشاريع منظمة <strong style={{ color: "var(--sage-deep)" }}>{APP_CONFIG.organization}</strong>
        </p>
      </div>
    </div>
  );
}
