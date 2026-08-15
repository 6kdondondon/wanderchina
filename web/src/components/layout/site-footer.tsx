"use client";

import Link from "next/link";
import { Compass } from "lucide-react";
import { useLanguage } from "@/lib/i18n/language";
import { dictionaries } from "@/lib/i18n/dictionaries";

const PLATFORM_LINKS = [
  { href: "/community", key: "community" },
  { href: "/guides", key: "guides" },
  { href: "/ai", key: "ai" },
] as const;

/** 全局 Footer：品牌、三大平台链接（同站）、双语版权 */
export function SiteFooter() {
  const { lang } = useLanguage();
  const dict = dictionaries[lang];

  return (
    <footer className="border-t border-border bg-surface">
      <div className="mx-auto grid max-w-6xl gap-6 px-4 py-10 md:grid-cols-3 lg:px-8">
        <div className="flex items-center gap-2">
          <Compass className="size-6 text-brand-primary" aria-hidden="true" />
          <span className="font-semibold text-text-primary">{dict.siteName}</span>
        </div>
        <nav aria-label="Platforms" className="flex flex-col gap-2 md:flex-row md:gap-6">
          {PLATFORM_LINKS.map(({ href, key }) => (
            <Link
              key={key}
              href={href}
              className="text-sm text-text-secondary transition-colors hover:text-brand-primary"
            >
              {dict.featureNav[key].title}
            </Link>
          ))}
        </nav>
        <p className="text-sm text-text-secondary md:text-right">{dict.copyright}</p>
      </div>
    </footer>
  );
}
