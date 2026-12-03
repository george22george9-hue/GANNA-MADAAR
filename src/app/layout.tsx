import type { Metadata, Viewport } from "next";
import { Cairo, Cormorant_Garamond } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/providers/ThemeProvider";
import { ToastProvider } from "@/components/providers/ToastProvider";
import { OfflineProvider } from "@/components/providers/OfflineProvider";
import { APP_CONFIG } from "@/config/app";

const cairo = Cairo({
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-cairo",
});

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-cormorant",
});

export const metadata: Metadata = {
  title: `${APP_CONFIG.defaultName} — مساحتك الهادئة لتنظيم الحياة | MADAAR`,
  description:
    "تطبيق شخصي متكامل من منظمة MADAAR لإدارة الحياة اليومية، العبادات، الصحة واللياقة، الدراسة، الأهداف والعادات.",
  manifest: "/manifest.webmanifest",
  verification: {
    google: "JAmhd15VnbcVATtDF8fbFSKyQKH59QvOfVQHJjUJz0Q",
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: APP_CONFIG.defaultName,
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#FAF7F2" },
    { media: "(prefers-color-scheme: dark)", color: "#151715" },
  ],
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="ar"
      dir="rtl"
      suppressHydrationWarning
      className={`${cairo.variable} ${cormorant.variable}`}
    >
      <body className="min-h-screen antialiased selection:bg-[#7E9B86]/20">
        <ThemeProvider>
          <ToastProvider>
            <OfflineProvider>{children}</OfflineProvider>
          </ToastProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
