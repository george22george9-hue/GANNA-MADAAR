import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { APP_CONFIG } from "@/config/app";

export default function TermsPage() {
  return (
    <div className="min-h-screen py-10 px-4">
      <div className="max-w-3xl mx-auto card-surface p-6 sm:p-10 space-y-6">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-bold underline"
          style={{ color: "var(--sage-deep)" }}
        >
          <ArrowRight className="w-4 h-4" />
          <span>العودة للرئيسية</span>
        </Link>

        <h1 className="text-2xl sm:text-3xl font-bold">
          الشروط والأحكام — {APP_CONFIG.defaultName} ({APP_CONFIG.organization})
        </h1>

        <div className="space-y-4 text-sm leading-relaxed" style={{ color: "var(--text-secondary)" }}>
          <section className="space-y-1.5">
            <h2 className="text-base font-bold" style={{ color: "var(--text-primary)" }}>
              1. طبيعة الخدمة
            </h2>
            <p>
              تطبيق {APP_CONFIG.defaultName} التابع لمنظمة {APP_CONFIG.organization} هو أداة
              شخصية لتنظيم الحياة اليومية، العادات، الدراسة، اللياقة، والمتابعة الروحية. لا
              يقدم التطبيق استشارات طبية أو تشخيصات علاجية.
            </p>
          </section>

          <section className="space-y-1.5">
            <h2 className="text-base font-bold" style={{ color: "var(--text-primary)" }}>
              2. مسؤولية الحساب
            </h2>
            <p>
              أنت مسؤول عن الحفاظ على سرية كلمة المرور الخاصة بحسابك. في حال نسيانها يمكنك
              استخدام صفحة استعادة كلمة المرور.
            </p>
          </section>

          <section className="space-y-1.5">
            <h2 className="text-base font-bold" style={{ color: "var(--text-primary)" }}>
              3. التحديثات والاستمرارية
            </h2>
            <p>
              تعمل منظمة {APP_CONFIG.organization} على تحسين التطبيق باستمرار مع الحفاظ على
              سلامة بيانات المستخدمين المسجلين.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
