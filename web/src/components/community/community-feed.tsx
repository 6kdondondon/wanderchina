"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import type { Lang } from "@/lib/i18n/cookies";
import { dictionaries } from "@/lib/i18n/dictionaries";
import type { CityName } from "@/types/destination";

/** 社区聚合流条目(景点帖摘要) */
export interface CommunityFeedItem {
  citySlug: string;
  cityName: CityName;
  attractionId: string;
  name: CityName;
  image: string;
  lead: CityName;
}

interface CommunityCardProps {
  item: CommunityFeedItem;
  lang: Lang;
}

/** 社区卡片:封面(失败降级)、城市、景点双语名、导语摘要;整卡链接帖页 */
export function CommunityCard({ item, lang }: CommunityCardProps) {
  const [imageFailed, setImageFailed] = useState(false);

  return (
    <Link
      href={`/guides/${item.citySlug}/${item.attractionId}`}
      data-testid="community-card"
      className="group block overflow-hidden rounded-2xl bg-surface shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
    >
      <div className="relative aspect-[16/10] w-full bg-brand-soft">
        {imageFailed ? (
          <div className="absolute inset-0 flex items-center justify-center bg-brand-soft">
            <span className="px-4 text-center text-sm font-medium text-brand-primary">
              {item.name[lang]}
            </span>
          </div>
        ) : (
          <Image
            src={item.image}
            alt={`${item.name[lang]} — ${item.cityName[lang]}`}
            fill
            sizes="(max-width: 640px) 50vw, 33vw"
            className="object-cover transition-transform duration-200 group-hover:scale-105"
            onError={() => setImageFailed(true)}
          />
        )}
      </div>
      <div className="p-4">
        <p className="text-xs font-medium text-brand-primary">
          {item.cityName[lang]} · {item.name[lang] === item.name.zh ? item.name.en : item.name.zh}
        </p>
        <h2 className="mt-1 line-clamp-1 text-base font-semibold text-text-primary">{item.name[lang]}</h2>
        <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-text-secondary">{item.lead[lang]}</p>
      </div>
    </Link>
  );
}

interface CommunityFeedProps {
  items: CommunityFeedItem[];
  lang: Lang;
}

/** 社区聚合流:移动 2 列、桌面 3 列 */
export function CommunityFeed({ items, lang }: CommunityFeedProps) {
  return (
    <div data-testid="community-grid" className="grid grid-cols-2 gap-4 lg:grid-cols-3 lg:gap-6">
      {items.map((item) => (
        <CommunityCard key={`${item.citySlug}-${item.attractionId}`} item={item} lang={lang} />
      ))}
    </div>
  );
}

/** 社区加载失败降级:双语错误提示 + 重试按钮 */
export function CommunityUnavailable({ lang }: { lang: Lang }) {
  const dict = dictionaries[lang];
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      <h1 className="text-2xl font-bold text-text-primary">{dict.community.title}</h1>
      <p className="mt-4 text-text-secondary">{dict.community.loadFailed}</p>
      <button
        type="button"
        onClick={() => window.location.reload()}
        className="mt-6 rounded-full bg-brand-accent px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-brand-accent/90"
      >
        {dict.community.retry}
      </button>
    </div>
  );
}
