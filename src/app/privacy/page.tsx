import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { APP_CONFIG } from "@/config/app";

export default function PrivacyPage() {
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
          سياسة الخصوصية — {APP_CONFIG.defaultName} ({APP_CONFIG.organization})
        </h1>

        <div className="space-y-4 text-sm leading-relaxed" style={{ color: "var(--text-secondary)" }}>
          <section className="space-y-1.5">
            <h2 className="text-base font-bold" style={{ color: "var(--text-primary)" }}>
              1. لماذا نجمع الديانة والنوع؟
            </h2>
            <p>
              يتم طلب اختيار الديانة (مسلم / مسيحي) والنوع (بنت / ولد) فقط لتخصيص تجربتك داخل
              التطبيق: عرض الصلوات والأذكار أو صلوات الأجبية والقراءة الروحية المناسبة لك،
              واستخدام صيغة المخاطبة العربية الصحيحة. لا تُستخدم هذه البيانات في أي أغراض
              إعلانية أو خارجية إطلاقًا.
            </p>
          </section>

          <section className="space-y-1.5">
            <h2 className="text-base font-bold" style={{ color: "var(--text-primary)" }}>
              2. كيف تُحفظ بياناتك وتُحمى؟
            </h2>
            <p>
              تُحفظ بياناتك في قاعدة بيانات PostgreSQL معزولة لكل حساب مستخدم على حدة. يتم
              تشفير كلمات المرور بخوارزمية `bcrypt` ولا تُخزن بصيغة نصية أبدًا، كما تُحمى
              الجلسات عبر ملفات تعريف ارتباط `HTTP-only` موقعة.
            </p>
          </section>

          <section className="space-y-1.5">
            <h2 className="text-base font-bold" style={{ color: "var(--text-primary)" }}>
              3. التحكم الكامل في بياناتك
            </h2>
            <p>
              يمكنك تعديل اسمك أو ديانتك أو نوعك أو أي من أهدافك في أي وقت من صفحة الإعدادات،
              ولن تُشارك بياناتك اليومية أو تدويناتك الخاصة مع أي طرف ثالث.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
