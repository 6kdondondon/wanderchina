"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import type { Lang } from "@/lib/i18n/cookies";
import { dictionaries } from "@/lib/i18n/dictionaries";
import type { Attraction } from "@/types/city";
import { Lightbox } from "@/components/guides/lightbox";

interface AttractionCardProps {
  attraction: Attraction;
  lang: Lang;
  citySlug: string;
}

/** 单景点卡:next/image 封面(懒加载、失败降级占位)、双语名、分类徽章、简介;标题链接独立帖页 */
export function AttractionCard({ attraction, lang, citySlug }: AttractionCardProps) {
  const [imageFailed, setImageFailed] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const dict = dictionaries[lang];
  const categoryLabel =
    dict.attractionCategories[attraction.category as keyof typeof dict.attractionCategories] ??
    attraction.category;

  return (
    <article
      id={`attraction-${attraction.id}`}
      className="group overflow-hidden rounded-2xl bg-surface shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
    >
      <div
        className="relative aspect-[4/3] w-full cursor-zoom-in bg-brand-soft"
        onClick={() => setLightboxOpen(true)}
        role="button"
        aria-label={`${attraction.name[lang]} — ${attraction.name.en}`}
      >
        {imageFailed ? (
          <div className="absolute inset-0 flex items-center justify-center bg-brand-soft">
            <span className="px-4 text-center text-sm font-medium text-brand-primary">
              {attraction.name[lang]}
            </span>
          </div>
        ) : (
          <Image
            src={attraction.image}
            alt={`${attraction.name[lang]} — ${attraction.name.en}`}
            fill
            sizes="(max-width: 640px) 50vw, 33vw"
            className="object-cover transition-transform duration-200 group-hover:scale-105"
            onError={() => setImageFailed(true)}
          />
        )}
      </div>
      <div className="p-4">
        <div className="flex items-start justify-between gap-2">
          <h3 className="line-clamp-1 text-base font-semibold text-text-primary">
            <Link
              href={`/guides/${citySlug}/${attraction.id}`}
              className="hover:text-brand-primary hover:underline"
            >
              {attraction.name[lang]}
            </Link>
          </h3>
          <span className="shrink-0 rounded-full bg-brand-soft px-2.5 py-0.5 text-xs font-medium text-brand-primary">
            {categoryLabel}
          </span>
        </div>
        <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-text-secondary">
          {attraction.description[lang]}
        </p>
        <Link
          href={`/guides/${citySlug}/${attraction.id}`}
          className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-brand-primary hover:underline"
        >
          {dict.posts.readMore}
          <span aria-hidden="true">→</span>
        </Link>
      </div>
      {lightboxOpen && (
        <Lightbox
          image={attraction.image}
          alt={`${attraction.name[lang]} — ${attraction.name.en}`}
          lang={lang}
          onClose={() => setLightboxOpen(false)}
        />
      )}
    </article>
  );
}
