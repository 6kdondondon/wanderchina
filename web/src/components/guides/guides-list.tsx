"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import type { Lang } from "@/lib/i18n/cookies";
import { dictionaries } from "@/lib/i18n/dictionaries";
import type { CitySummary } from "@/types/city";
import { formatViewCount } from "@/types/destination";

interface GuideCityCardProps {
  city: CitySummary;
  lang: Lang;
}

/** 城市卡:封面(失败降级)、双语城市名、一句话简介、浏览量;整卡链接城市攻略页 */
export function GuideCityCard({ city, lang }: GuideCityCardProps) {
  const [imageFailed, setImageFailed] = useState(false);
  const dict = dictionaries[lang];

  return (
    <Link
      href={`/guides/${city.slug}`}
      className="group block overflow-hidden rounded-2xl bg-surface shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
    >
      <div className="relative aspect-[4/3] w-full bg-brand-soft">
        {imageFailed ? (
          <div
            data-testid="guide-card-fallback"
            className="absolute inset-0 flex items-center justify-center bg-brand-soft"
          >
            <span className="px-4 text-center text-sm font-medium text-brand-primary">
              {city.cityName[lang]}
            </span>
          </div>
        ) : (
          <Image
            src={city.coverImage}
            alt={city.cityName[lang]}
            fill
            sizes="(max-width: 640px) 50vw, 25vw"
            className="object-cover transition-transform duration-200 group-hover:scale-105"
            onError={() => setImageFailed(true)}
          />
        )}
      </div>
      <div className="p-4">
        <h2 className="line-clamp-1 text-base font-semibold text-text-primary">{city.cityName[lang]}</h2>
        <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-text-secondary">
          {city.description[lang]}
        </p>
        <p className="mt-2 text-xs text-text-secondary">
          {formatViewCount(city.viewCount, lang)} {dict.hotDestinations.viewCountSuffix}
        </p>
      </div>
    </Link>
  );
}

interface GuidesListProps {
  cities: CitySummary[];
  lang: Lang;
}

/** 攻略列表网格:移动 2 列、桌面 4 列 */
export function GuidesList({ cities, lang }: GuidesListProps) {
  return (
    <div data-testid="guides-grid" className="grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-6">
      {cities.map((city) => (
        <GuideCityCard key={city.slug} city={city} lang={lang} />
      ))}
    </div>
  );
}

/** 列表加载失败降级:双语错误提示 + 重试按钮(整页刷新重取) */
export function GuidesListUnavailable({ lang }: { lang: Lang }) {
  const dict = dictionaries[lang];
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      <h1 className="text-2xl font-bold text-text-primary">{dict.guidesIndex.title}</h1>
      <p className="mt-4 text-text-secondary">{dict.guidesIndex.loadFailed}</p>
      <button
        type="button"
        onClick={() => window.location.reload()}
        className="mt-6 rounded-full bg-brand-accent px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-brand-accent/90"
      >
        {dict.guidesIndex.retry}
      </button>
    </div>
  );
}
