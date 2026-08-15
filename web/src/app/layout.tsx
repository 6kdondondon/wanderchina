import type { Metadata } from "next";
import { cookies } from "next/headers";
import { Geist, Geist_Mono } from "next/font/google";
import { LanguageProvider } from "@/lib/i18n/language";
import { LANG_COOKIE, inferLang, type Lang } from "@/lib/i18n/cookies";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { AIAssistantEntry } from "@/components/ai-entry/ai-assistant-entry";
import { AuthProvider } from "@/components/auth/auth-provider";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "WanderChina — 漫游中国，惊叹中国",
  description:
    "Real stories, in-depth bilingual city guides, and an AI travel companion for exploring China.",
  alternates: {
    languages: {
      en: "/?lang=en",
      "zh-CN": "/?lang=zh",
    },
  },
};

async function readInitialLang(): Promise<Lang> {
  const cookieStore = await cookies();
  const cookieLang = cookieStore.get(LANG_COOKIE)?.value;
  if (cookieLang === "zh" || cookieLang === "en") return cookieLang;
  const accept = cookieStore.get("Accept-Language")?.value ?? null;
  return inferLang(accept);
}

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const initialLang = await readInitialLang();

  return (
    <html
      lang={initialLang === "zh" ? "zh-CN" : "en"}
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-background text-text-primary">
        <LanguageProvider initialLang={initialLang}>
          <AuthProvider>
            <SiteHeader />
            <div className="flex flex-1 flex-col">{children}</div>
            <SiteFooter />
            <AIAssistantEntry />
          </AuthProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}
