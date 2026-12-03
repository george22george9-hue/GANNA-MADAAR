"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Home,
  MoonStar,
  HeartPulse,
  BookOpen,
  Sparkles,
  Repeat,
  CalendarDays,
  BarChart3,
  Compass,
  Settings,
  Plus,
  Sun,
  Moon,
  WifiOff,
  LogOut,
  Menu,
  X,
} from "lucide-react";
import { useTheme } from "@/components/providers/ThemeProvider";
import { useOffline } from "@/components/providers/OfflineProvider";
import { QuickAddModal } from "./QuickAddModal";
import { APP_CONFIG } from "@/config/app";

interface AppShellProps {
  children: React.ReactNode;
  appName: string;
  userName: string;
  onQuickAdded?: () => void;
}

const NAV_ITEMS = [
  { href: "/", label: "يومي", icon: Home },
  { href: "/spiritual", label: "العبادات", icon: MoonStar },
  { href: "/health", label: "الصحة والجيم", icon: HeartPulse },
  { href: "/study", label: "الدراسة", icon: BookOpen },
  { href: "/habits", label: "العادات", icon: Repeat },
  { href: "/growth", label: "التطوير والأهداف", icon: Sparkles },
  { href: "/calendar", label: "التقويم", icon: CalendarDays },
  { href: "/analytics", label: "التحليلات", icon: BarChart3 },
  { href: "/routines", label: "الروتين والتركيز", icon: Compass },
  { href: "/settings", label: "الإعدادات", icon: Settings },
];

const MOBILE_BOTTOM = [
  { href: "/", label: "يومي", icon: Home },
  { href: "/spiritual", label: "العبادات", icon: MoonStar },
  { href: "/health", label: "الصحة", icon: HeartPulse },
  { href: "/study", label: "الدراسة", icon: BookOpen },
  { href: "/habits", label: "العادات", icon: Repeat },
];

export function AppShell({
  children,
  appName,
  userName,
  onQuickAdded,
}: AppShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { theme, toggleTheme } = useTheme();
  const { isOnline, pendingCount } = useOffline();
  const [quickOpen, setQuickOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row">
      {/* Desktop Sidebar */}
      <aside
        className="hidden md:flex md:w-64 md:flex-col md:fixed md:inset-y-0 md:start-0 border-e z-30 p-5 justify-between"
        style={{
          backgroundColor: "var(--bg-card)",
          borderColor: "var(--border-soft)",
        }}
      >
        <div>
          <div className="flex items-center justify-between mb-8 px-2">
            <div>
              <span
                className="text-2xl font-bold tracking-widest block"
                style={{ fontFamily: "var(--font-display)", color: "var(--sage)" }}
              >
                {appName}
              </span>
              <span className="text-xs" style={{ color: "var(--text-muted)" }}>
                أهلًا {userName}
              </span>
            </div>
            <button
              onClick={toggleTheme}
              className="p-2 rounded-xl border soft-transition hover:opacity-80"
              style={{ borderColor: "var(--border-soft)", backgroundColor: "var(--bg-page)" }}
              aria-label="تبديل المظهر"
            >
              {theme === "dark" ? (
                <Sun className="w-4 h-4" style={{ color: "var(--rose)" }} />
              ) : (
                <Moon className="w-4 h-4" style={{ color: "var(--sage)" }} />
              )}
            </button>
          </div>

          <nav className="space-y-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-sm font-medium soft-transition"
                  style={{
                    backgroundColor: active ? "var(--bg-sage-soft)" : "transparent",
                    color: active ? "var(--text-primary)" : "var(--text-secondary)",
                  }}
                >
                  <Icon
                    className="w-4 h-4 shrink-0"
                    style={{ color: active ? "var(--sage)" : "var(--text-muted)" }}
                  />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="space-y-2 pt-4 border-t" style={{ borderColor: "var(--border-soft)" }}>
          <button
            onClick={() => setQuickOpen(true)}
            className="w-full flex items-center justify-center gap-2 py-2.5 rounded-2xl text-sm font-semibold text-white soft-transition hover:opacity-95"
            style={{ backgroundColor: "var(--sage)" }}
          >
            <Plus className="w-4 h-4" />
            <span>إضافة سريعة</span>
          </button>
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 py-2 rounded-2xl text-xs font-medium soft-transition hover:opacity-80"
            style={{ color: "var(--text-muted)" }}
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>تسجيل الخروج</span>
          </button>
          <p className="text-[10px] text-center pt-1 tracking-wide" style={{ color: "var(--text-muted)" }}>
            تابع لمنظمة <strong style={{ color: "var(--sage-deep)" }}>{APP_CONFIG.organization}</strong>
          </p>
        </div>
      </aside>

      {/* Mobile Top Bar */}
      <header
        className="md:hidden sticky top-0 z-30 flex items-center justify-between px-4 py-3 border-b backdrop-blur-md"
        style={{
          backgroundColor: "color-mix(in srgb, var(--bg-card) 88%, transparent)",
          borderColor: "var(--border-soft)",
        }}
      >
        <div className="flex items-center gap-2.5">
          <button
            onClick={() => setMobileMenuOpen(true)}
            className="p-2 rounded-xl border"
            style={{ borderColor: "var(--border-soft)" }}
            aria-label="القائمة"
          >
            <Menu className="w-4 h-4" />
          </button>
          <span
            className="text-xl font-bold tracking-widest"
            style={{ fontFamily: "var(--font-display)", color: "var(--sage)" }}
          >
            {appName}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {!isOnline && (
            <span
              className="flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px]"
              style={{ backgroundColor: "var(--bg-rose-soft)", color: "var(--rose)" }}
            >
              <WifiOff className="w-3 h-3" />
              {pendingCount > 0 ? `(${pendingCount})` : "أوفلاين"}
            </span>
          )}
          <button
            onClick={toggleTheme}
            className="p-2 rounded-xl border"
            style={{ borderColor: "var(--border-soft)" }}
            aria-label="تبديل المظهر"
          >
            {theme === "dark" ? (
              <Sun className="w-4 h-4" style={{ color: "var(--rose)" }} />
            ) : (
              <Moon className="w-4 h-4" style={{ color: "var(--sage)" }} />
            )}
          </button>
          <button
            onClick={() => setQuickOpen(true)}
            className="p-2 rounded-xl text-white"
            style={{ backgroundColor: "var(--sage)" }}
            aria-label="إضافة سريعة"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div
            className="fixed inset-0 bg-black/30"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div
            className="relative w-72 max-w-[85vw] h-full p-5 flex flex-col justify-between z-10 overflow-y-auto"
            style={{ backgroundColor: "var(--bg-card)" }}
          >
            <div>
              <div className="flex items-center justify-between mb-6">
                <div>
                  <span
                    className="text-xl font-bold tracking-widest block"
                    style={{ fontFamily: "var(--font-display)", color: "var(--sage)" }}
                  >
                    {appName}
                  </span>
                  <span className="text-xs" style={{ color: "var(--text-muted)" }}>
                    {userName}
                  </span>
                </div>
                <button
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-2 rounded-xl"
                  style={{ backgroundColor: "var(--bg-subtle)" }}
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <nav className="space-y-1">
                {NAV_ITEMS.map((item) => {
                  const Icon = item.icon;
                  const active = pathname === item.href;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-sm font-medium"
                      style={{
                        backgroundColor: active ? "var(--bg-sage-soft)" : "transparent",
                        color: active ? "var(--text-primary)" : "var(--text-secondary)",
                      }}
                    >
                      <Icon
                        className="w-4 h-4"
                        style={{ color: active ? "var(--sage)" : "var(--text-muted)" }}
                      />
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
              </nav>
            </div>
            <button
              onClick={handleLogout}
              className="mt-6 flex items-center justify-center gap-2 py-2.5 rounded-2xl text-xs font-medium border"
              style={{ borderColor: "var(--border-soft)", color: "var(--text-secondary)" }}
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>تسجيل الخروج</span>
            </button>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 md:ms-64 pb-24 md:pb-10">
        {!isOnline && (
          <div
            className="hidden md:flex items-center justify-center gap-2 py-1.5 text-xs"
            style={{ backgroundColor: "var(--bg-rose-soft)", color: "var(--text-primary)" }}
          >
            <WifiOff className="w-3.5 h-3.5" style={{ color: "var(--rose)" }} />
            <span>
              وضع عدم الاتصال — التعديلات تُحفظ محليًا وتُزامن عند عودة الإنترنت
              {pendingCount > 0 ? ` (${pendingCount} قيد الانتظار)` : ""}
            </span>
          </div>
        )}
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6">{children}</div>
      </main>

      {/* Mobile Bottom Nav */}
      <nav
        className="md:hidden fixed bottom-0 inset-x-0 z-30 border-t flex items-center justify-around py-2 px-2 backdrop-blur-md"
        style={{
          backgroundColor: "color-mix(in srgb, var(--bg-card) 92%, transparent)",
          borderColor: "var(--border-soft)",
        }}
      >
        {MOBILE_BOTTOM.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className="flex flex-col items-center gap-1 px-3 py-1 rounded-xl text-[11px] font-medium"
              style={{
                color: active ? "var(--sage)" : "var(--text-muted)",
              }}
            >
              <Icon className="w-5 h-5" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <QuickAddModal
        open={quickOpen}
        onClose={() => setQuickOpen(false)}
        onCreated={() => {
          onQuickAdded?.();
          router.refresh();
        }}
      />
    </div>
  );
}
