"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { APP_CONFIG } from "@/config/app";
import { Sparkles, Eye, EyeOff, ArrowLeft } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    const trimmed = identifier.trim();
    if (trimmed.length < 3) {
      setError("يرجى إدخال البريد الإلكتروني أو رقم الهاتف بشكل صحيح");
      return;
    }
    if (!password) {
      setError("يرجى إدخال كلمة المرور");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: trimmed, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "بيانات الدخول غير صحيحة");
        setLoading(false);
        return;
      }
      router.push("/");
      router.refresh();
    } catch {
      setError("تعذر الاتصال بالخادم، حاول مجددًا");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-md card-surface p-7 sm:p-8 animate-fade-in">
        {/* Brand */}
        <div className="text-center mb-6">
          <div
            className="w-12 h-12 rounded-2xl mx-auto mb-3 flex items-center justify-center"
            style={{ backgroundColor: "var(--bg-sage-soft)" }}
          >
            <Sparkles className="w-6 h-6" style={{ color: "var(--sage-deep)" }} />
          </div>
          <h1
            className="text-3xl font-bold tracking-widest"
            style={{ fontFamily: "var(--font-display)", color: "var(--sage-deep)" }}
          >
            {APP_CONFIG.defaultName}
          </h1>
          <p className="text-xs mt-1.5" style={{ color: "var(--text-secondary)" }}>
            أهلًا بعودتك إلى مساحتك الهادئة
          </p>
        </div>

        {/* Auth Mode Tabs */}
        <div
          className="grid grid-cols-2 gap-1.5 p-1 rounded-2xl mb-6 border"
          style={{ backgroundColor: "var(--bg-page)", borderColor: "var(--border-soft)" }}
        >
          <div
            className="py-2 rounded-xl text-xs font-bold text-center"
            style={{ backgroundColor: "var(--bg-card)", color: "var(--sage-deep)", boxShadow: "var(--shadow-soft)" }}
          >
            تسجيل الدخول
          </div>
          <Link
            href="/register"
            className="py-2 rounded-xl text-xs font-medium text-center soft-transition hover:opacity-80"
            style={{ color: "var(--text-secondary)" }}
          >
            إنشاء حساب جديد
          </Link>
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

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div>
            <label
              htmlFor="login-id"
              className="block text-xs font-semibold mb-1.5"
              style={{ color: "var(--text-secondary)" }}
            >
              البريد الإلكتروني أو رقم الهاتف
            </label>
            <input
              id="login-id"
              type="text"
              autoComplete="username"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder="name@example.com أو 010xxxxxxxx"
              className="w-full rounded-2xl px-4 py-3 text-sm border outline-none focus:ring-2 focus:ring-[#628455]/30"
              style={{
                backgroundColor: "var(--bg-page)",
                borderColor: "var(--border-soft)",
              }}
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label
                htmlFor="login-pw"
                className="block text-xs font-semibold"
                style={{ color: "var(--text-secondary)" }}
              >
                كلمة المرور
              </label>
              <Link
                href="/forgot-password"
                className="text-xs font-semibold hover:underline"
                style={{ color: "var(--sage-deep)" }}
              >
                نسيت كلمة المرور؟
              </Link>
            </div>
            <div className="relative">
              <input
                id="login-pw"
                type={showPw ? "text" : "password"}
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-2xl px-4 py-3 text-sm border outline-none pe-11 focus:ring-2 focus:ring-[#628455]/30"
                style={{
                  backgroundColor: "var(--bg-page)",
                  borderColor: "var(--border-soft)",
                }}
              />
              <button
                type="button"
                onClick={() => setShowPw(!showPw)}
                className="absolute inset-y-0 end-3 flex items-center"
                style={{ color: "var(--text-muted)" }}
                aria-label="إظهار أو إخفاء كلمة المرور"
              >
                {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-2xl text-sm font-bold text-white soft-transition disabled:opacity-60 flex items-center justify-center gap-2"
            style={{ backgroundColor: "var(--sage)" }}
          >
            <span>{loading ? "جاري الدخول..." : "تسجيل الدخول"}</span>
            {!loading && <ArrowLeft className="w-4 h-4" />}
          </button>
        </form>

        <p className="text-center text-xs mt-6" style={{ color: "var(--text-secondary)" }}>
          أول مرة تستخدم التطبيق؟{" "}
          <Link href="/register" className="font-bold underline" style={{ color: "var(--sage-deep)" }}>
            أنشئ حسابك الآن
          </Link>
        </p>
        <p className="text-center text-[11px] mt-4 pt-3 border-t" style={{ borderColor: "var(--border-soft)", color: "var(--text-muted)" }}>
          أحد مشاريع منظمة <strong style={{ color: "var(--sage-deep)" }}>{APP_CONFIG.organization}</strong>
        </p>
      </div>
    </div>
  );
}
