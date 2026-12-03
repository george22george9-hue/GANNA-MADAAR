import Link from "next/link";
import {
  Sparkles,
  MoonStar,
  HeartPulse,
  BookOpen,
  Repeat,
  Target,
  BarChart3,
  ArrowLeft,
  CheckCircle2,
  ShieldCheck,
} from "lucide-react";
import { APP_CONFIG } from "@/config/app";

const FEATURES = [
  {
    icon: MoonStar,
    title: "العبادات والروحانيات",
    desc: "متابعة الصلوات اليومية، القراءة الروحية، التسابيح، والأهداف الأسبوعية بأسلوب هادئ ومشجع.",
  },
  {
    icon: HeartPulse,
    title: "الصحة واللياقة والتغذية",
    desc: "تسجيل التمارين الأسبوعية، شرب الماء، ساعات النوم، الخطوات، وتخطيط الوجبات.",
  },
  {
    icon: BookOpen,
    title: "الدراسة والمخطط الذكي",
    desc: "مؤقت Pomodoro، متابعة المواد ومواعيد الامتحانات، وتوزيع خطة المذاكرة تلقائيًا.",
  },
  {
    icon: Repeat,
    title: "متتبع العادات المتقدم",
    desc: "بناء عادات يومية مرنة مع تقويم شهري وإحصائيات استمرارية دون عقاب أو ضغط.",
  },
  {
    icon: Target,
    title: "الأهداف والتطوير الشخصي",
    desc: "تنظيم أهداف الشهر والسنة مع خطوات صغيرة (Milestones)، الكتب، والتدوين اليومي.",
  },
  {
    icon: BarChart3,
    title: "التقويم والتحليلات",
    desc: "عرض يومي وأسبوعي وشهري مع رسوم بيانية واضحة وتقارير تقدم أسبوعية.",
  },
];

export function LandingPage() {
  return (
    <div className="min-h-screen flex flex-col">
      {/* Top Navbar */}
      <header
        className="sticky top-0 z-30 border-b backdrop-blur-md"
        style={{
          backgroundColor: "color-mix(in srgb, var(--bg-card) 92%, transparent)",
          borderColor: "var(--border-soft)",
        }}
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center"
              style={{ backgroundColor: "var(--bg-sage-soft)" }}
            >
              <Sparkles className="w-5 h-5" style={{ color: "var(--sage-deep)" }} />
            </div>
            <div>
              <span
                className="text-xl font-bold tracking-widest block leading-none"
                style={{ fontFamily: "var(--font-display)", color: "var(--sage-deep)" }}
              >
                {APP_CONFIG.defaultName}
              </span>
              <span className="text-[10px]" style={{ color: "var(--text-secondary)" }}>
                by {APP_CONFIG.organization}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              href="/login"
              className="px-3.5 py-2 rounded-2xl text-xs sm:text-sm font-semibold border soft-transition"
              style={{ borderColor: "var(--border-soft)", color: "var(--text-primary)" }}
            >
              تسجيل الدخول
            </Link>
            <Link
              href="/register"
              className="px-4 py-2 rounded-2xl text-xs sm:text-sm font-bold text-white soft-transition"
              style={{ backgroundColor: "var(--sage)" }}
            >
              ابدأ رحلتك
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-1">
        <section className="max-w-6xl mx-auto px-4 sm:px-6 py-12 sm:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-6">
            <span
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold"
              style={{ backgroundColor: "var(--bg-sage-soft)", color: "var(--sage-deep)" }}
            >
              <ShieldCheck className="w-4 h-4" />
              <span>مساحة شخصية متكاملة من منظمة {APP_CONFIG.organization}</span>
            </span>

            <h1 className="text-3xl sm:text-5xl font-bold leading-tight">
              نظّم حياتك اليومية بتوازن وهدوء،{" "}
              <span style={{ color: "var(--sage-deep)" }}>دون ضغط أو تشتت</span>
            </h1>

            <p className="text-base sm:text-lg leading-relaxed max-w-2xl" style={{ color: "var(--text-secondary)" }}>
              تطبيق <strong>{APP_CONFIG.defaultName}</strong> يجمع العبادات، الصحة واللياقة،
              الدراسة، العادات اليومية، والأهداف في مساحة واحدة هادئة ومخصصة لهويتك، تعمل
              على الكمبيوتر والموبايل مع دعم التثبيت والعمل دون اتصال.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                href="/register"
                className="px-7 py-3.5 rounded-2xl text-sm font-bold text-white flex items-center gap-2 soft-transition"
                style={{ backgroundColor: "var(--sage)" }}
              >
                <span>ابدأ رحلتك الآن</span>
                <ArrowLeft className="w-4 h-4" />
              </Link>
              <Link
                href="/login"
                className="px-6 py-3.5 rounded-2xl text-sm font-bold border soft-transition"
                style={{
                  borderColor: "var(--border-soft)",
                  backgroundColor: "var(--bg-card)",
                  color: "var(--text-primary)",
                }}
              >
                تسجيل الدخول
              </Link>
            </div>
          </div>

          {/* Dashboard Preview Mock */}
          <div className="lg:col-span-5">
            <div className="card-surface p-6 space-y-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold" style={{ color: "var(--text-secondary)" }}>
                    معاينة لوحة اليوم
                  </p>
                  <h2 className="text-lg font-bold mt-0.5">صباح النور والسكينة</h2>
                </div>
                <div
                  className="w-16 h-16 rounded-full border-4 flex items-center justify-center font-bold text-sm"
                  style={{ borderColor: "var(--sage)", color: "var(--sage-deep)" }}
                >
                  82%
                </div>
              </div>

              <div className="space-y-2.5">
                {[
                  { label: "الحياة الروحية", pct: 90, color: "var(--gold)" },
                  { label: "الصحة والماء", pct: 80, color: "var(--sage)" },
                  { label: "الدراسة والمهام", pct: 75, color: "var(--rose)" },
                ].map((bar) => (
                  <div key={bar.label} className="space-y-1">
                    <div className="flex justify-between text-xs font-semibold">
                      <span>{bar.label}</span>
                      <span>{bar.pct}%</span>
                    </div>
                    <div className="h-2 rounded-full overflow-hidden" style={{ backgroundColor: "var(--bg-subtle)" }}>
                      <div className="h-full rounded-full" style={{ width: `${bar.pct}%`, backgroundColor: bar.color }} />
                    </div>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-2.5 pt-1">
                {["تسجيل الصلوات", "مؤقت Pomodoro", "شرب 8 أكواب ماء", "مراجعة العادات"].map(
                  (item) => (
                    <div
                      key={item}
                      className="p-2.5 rounded-xl border text-xs font-medium flex items-center gap-1.5"
                      style={{ backgroundColor: "var(--bg-page)", borderColor: "var(--border-soft)" }}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 shrink-0" style={{ color: "var(--sage-deep)" }} />
                      <span className="truncate">{item}</span>
                    </div>
                  )
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Features Grid */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 py-12">
          <div className="text-center max-w-xl mx-auto mb-10">
            <h2 className="text-2xl sm:text-3xl font-bold">كل ما تحتاجه لتوازن يومك</h2>
            <p className="text-sm mt-2" style={{ color: "var(--text-secondary)" }}>
              مصمم بعناية ليمنحك وضوحًا وهدوءًا في متابعة حياتك اليومية.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {FEATURES.map((f) => {
              const Icon = f.icon;
              return (
                <div key={f.title} className="card-surface p-6 space-y-2.5">
                  <div
                    className="w-10 h-10 rounded-2xl flex items-center justify-center"
                    style={{ backgroundColor: "var(--bg-sage-soft)" }}
                  >
                    <Icon className="w-5 h-5" style={{ color: "var(--sage-deep)" }} />
                  </div>
                  <h3 className="text-base font-bold">{f.title}</h3>
                  <p className="text-xs leading-relaxed" style={{ color: "var(--text-secondary)" }}>
                    {f.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* About & Support */}
        <section id="about" className="max-w-6xl mx-auto px-4 sm:px-6 py-10 grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="card-surface p-6 space-y-2">
            <h2 className="text-lg font-bold">عن تطبيق {APP_CONFIG.defaultName}</h2>
            <p className="text-sm leading-relaxed" style={{ color: "var(--text-secondary)" }}>
              تطبيق {APP_CONFIG.defaultName} هو أحد مشاريع منظمة{" "}
              <strong>{APP_CONFIG.organization}</strong>، يهدف إلى توفير مساحة شخصية آمنة
              ومنظمة تساعدك على التوازن بين العبادة والصحة والدراسة والتطوير الشخصي، مع احترام
              كامل لخصوصيتك.
            </p>
          </div>
          <div id="support" className="card-surface p-6 space-y-2">
            <h2 className="text-lg font-bold">الدعم والمساعدة</h2>
            <p className="text-sm leading-relaxed" style={{ color: "var(--text-secondary)" }}>
              يمكنك استخدام التطبيق مباشرة من المتصفح أو تثبيته على هاتفك (PWA) للوصول السريع.
              في حال نسيت كلمة المرور، يمكنك استعادتها مباشرة من صفحة تسجيل الدخول.
            </p>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t py-6 mt-8" style={{ borderColor: "var(--border-soft)", backgroundColor: "var(--bg-card)" }}>
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs" style={{ color: "var(--text-secondary)" }}>
          <p>
            © {new Date().getFullYear()} {APP_CONFIG.defaultName} — منظمة{" "}
            <strong style={{ color: "var(--sage-deep)" }}>{APP_CONFIG.organization}</strong>
          </p>
          <div className="flex flex-wrap items-center gap-4 font-semibold">
            <Link href="/privacy" className="hover:underline">
              سياسة الخصوصية
            </Link>
            <Link href="/terms" className="hover:underline">
              الشروط والأحكام
            </Link>
            <Link href="#about" className="hover:underline">
              عن التطبيق
            </Link>
            <Link href="#support" className="hover:underline">
              الدعم
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
