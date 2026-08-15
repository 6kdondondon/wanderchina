"use client";

import Link from "next/link";
import { Compass, User, LogOut } from "lucide-react";
import { useLanguage } from "@/lib/i18n/language";
import { dictionaries } from "@/lib/i18n/dictionaries";
import { LanguageSwitcher } from "./language-switcher";
import { useAuth } from "@/components/auth/auth-provider";

/** 全局 Header：sticky 置顶，Logo + 用户区 + 语言切换器 */
export function SiteHeader() {
  const { lang } = useLanguage();
  const dict = dictionaries[lang];
  const { user, logout } = useAuth();

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-surface/95 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 lg:px-8">
        <Link href="/" className="flex items-center gap-2" aria-label={dict.siteName}>
          <Compass className="size-6 text-brand-primary" aria-hidden="true" />
          <span className="text-lg font-semibold text-text-primary">{dict.siteName}</span>
        </Link>
        <div className="flex items-center gap-3">
          {user ? (
            <>
              <Link
                href="/me"
                className="flex items-center gap-1 text-sm text-text-primary hover:text-brand-primary"
              >
                <User className="size-4" aria-hidden="true" />
                <span>{user.nickname}</span>
              </Link>
              <button
                type="button"
                onClick={logout}
                className="flex items-center gap-1 text-sm text-text-secondary hover:text-text-primary"
                aria-label={dict.auth.logout}
              >
                <LogOut className="size-4" aria-hidden="true" />
              </button>
            </>
          ) : (
            <Link
              href="/login"
              className="text-sm font-medium text-brand-primary hover:underline"
            >
              {dict.auth.login}
            </Link>
          )}
          <LanguageSwitcher />
        </div>
      </div>
    </header>
  );
}
