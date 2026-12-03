"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { APP_CONFIG } from "@/config/app";
import { Sparkles, Eye, EyeOff, ArrowLeft } from "lucide-react";

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [religion, setReligion] = useState<"muslim" | "christian">("muslim");
  const [gender, setGender] = useState<"female" | "male">("female");
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    const trimmedName = name.trim();
    const trimmedId = identifier.trim();

    if (trimmedName.length < 2) {
      setError("يرجى كتابة الاسم (حرفين على الأقل)");
      return;
    }
    if (trimmedId.length < 5) {
      setError("يرجى إدخال بريد إلكتروني أو رقم هاتف صحيح");
      return;
    }
    if (password.length < 6) {
      setError("كلمة المرور يجب أن تكون 6 أحرف على الأقل");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: trimmedName, email: trimmedId, password, religion, gender }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "تعذر إنشاء الحساب");
        setLoading(false);
        return;
      }
      router.push("/onboarding");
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
            ابدأ رحلتك بتوازن وهدوء
          </p>
        </div>

        {/* Auth Mode Tabs */}
        <div
          className="grid grid-cols-2 gap-1.5 p-1 rounded-2xl mb-6 border"
          style={{ backgroundColor: "var(--bg-page)", borderColor: "var(--border-soft)" }}
        >
          <Link
            href="/login"
            className="py-2 rounded-xl text-xs font-medium text-center soft-transition hover:opacity-80"
            style={{ color: "var(--text-secondary)" }}
          >
            تسجيل الدخول
          </Link>
          <div
            className="py-2 rounded-xl text-xs font-bold text-center"
            style={{ backgroundColor: "var(--bg-card)", color: "var(--sage-deep)", boxShadow: "var(--shadow-soft)" }}
          >
            إنشاء حساب جديد
          </div>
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
              htmlFor="reg-name"
              className="block text-xs font-semibold mb-1.5"
              style={{ color: "var(--text-secondary)" }}
            >
              الاسم
            </label>
            <input
              id="reg-name"
              type="text"
              autoComplete="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="مثال: جنة / أحمد"
              className="w-full rounded-2xl px-4 py-3 text-sm border outline-none focus:ring-2 focus:ring-[#628455]/30"
              style={{
                backgroundColor: "var(--bg-page)",
                borderColor: "var(--border-soft)",
              }}
            />
          </div>

          <div>
            <label
              htmlFor="reg-id"
              className="block text-xs font-semibold mb-1.5"
              style={{ color: "var(--text-secondary)" }}
            >
              البريد الإلكتروني أو رقم الهاتف
            </label>
            <input
              id="reg-id"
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
            <label
              htmlFor="reg-pw"
              className="block text-xs font-semibold mb-1.5"
              style={{ color: "var(--text-secondary)" }}
            >
              كلمة المرور (6 أحرف فأكثر)
            </label>
            <div className="relative">
              <input
                id="reg-pw"
                type={showPw ? "text" : "password"}
                autoComplete="new-password"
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

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold mb-1.5" style={{ color: "var(--text-secondary)" }}>
                الديانة
              </label>
              <div className="grid grid-cols-2 gap-1.5">
                {[
                  { id: "muslim" as const, label: "مسلم" },
                  { id: "christian" as const, label: "مسيحي" },
                ].map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => setReligion(r.id)}
                    className="py-2 rounded-xl text-xs font-semibold border soft-transition"
                    style={{
                      backgroundColor: religion === r.id ? "var(--bg-sage-soft)" : "var(--bg-page)",
                      borderColor: religion === r.id ? "var(--sage)" : "var(--border-soft)",
                      color: religion === r.id ? "var(--sage-deep)" : "var(--text-secondary)",
                    }}
                  >
                    {r.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1.5" style={{ color: "var(--text-secondary)" }}>
                النوع
              </label>
              <div className="grid grid-cols-2 gap-1.5">
                {[
                  { id: "female" as const, label: "بنت" },
                  { id: "male" as const, label: "ولد" },
                ].map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => setGender(g.id)}
                    className="py-2 rounded-xl text-xs font-semibold border soft-transition"
                    style={{
                      backgroundColor: gender === g.id ? "var(--bg-rose-soft)" : "var(--bg-page)",
                      borderColor: gender === g.id ? "var(--rose)" : "var(--border-soft)",
                      color: gender === g.id ? "var(--rose-deep)" : "var(--text-secondary)",
                    }}
                  >
                    {g.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-2xl text-sm font-bold text-white soft-transition disabled:opacity-60 flex items-center justify-center gap-2"
            style={{ backgroundColor: "var(--sage)" }}
          >
            <span>{loading ? "جاري إنشاء المساحة..." : "إنشاء حسابي"}</span>
            {!loading && <ArrowLeft className="w-4 h-4" />}
          </button>
        </form>

        <p className="text-center text-xs mt-6" style={{ color: "var(--text-secondary)" }}>
          لديك حساب بالفعل؟{" "}
          <Link href="/login" className="font-bold underline" style={{ color: "var(--sage-deep)" }}>
            تسجيل الدخول
          </Link>
        </p>
        <p className="text-center text-[11px] mt-4 pt-3 border-t" style={{ borderColor: "var(--border-soft)", color: "var(--text-muted)" }}>
          أحد مشاريع منظمة <strong style={{ color: "var(--sage-deep)" }}>{APP_CONFIG.organization}</strong>
        </p>
      </div>
    </div>
  );
}
