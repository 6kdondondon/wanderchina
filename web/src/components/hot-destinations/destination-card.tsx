"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import type { Lang } from "@/lib/i18n/cookies";

interface DestinationCardProps {
  slug: string;
  rank: number;
  cityName: string;
  coverImage: string;
  coverAlt: string;
  viewCountLabel: string;
}

/** 单卡：next/image 封面（懒加载）、城市名、rank 角标、浏览量；封面失败降级浅滩水色占位 */
export function DestinationCard({
  slug,
  rank,
  cityName,
  coverImage,
  coverAlt,
  viewCountLabel,
}: DestinationCardProps) {
  const [imageFailed, setImageFailed] = useState(false);

  return (
    <Link
      href={`/guides/${slug}`}
      className="group block overflow-hidden rounded-2xl bg-surface shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
    >
      <div className="relative aspect-[4/3] w-full bg-brand-soft">
        {imageFailed ? (
          <div className="absolute inset-0 flex items-center justify-center bg-brand-soft">
            <span className="text-sm font-medium text-brand-primary">{cityName}</span>
          </div>
        ) : (
          <Image
            src={coverImage}
            alt={coverAlt}
            fill
            sizes="(max-width: 640px) 50vw, 25vw"
            className="object-cover transition-transform duration-200 group-hover:scale-105"
            onError={() => setImageFailed(true)}
          />
        )}
        <span
          aria-hidden="true"
          className={`absolute left-3 top-3 flex size-7 items-center justify-center rounded-full text-sm font-bold text-white ${
            rank <= 3 ? "bg-brand-accent" : "bg-slate-400/80"
          }`}
        >
          {rank}
        </span>
      </div>
      <div className="p-4">
        <h3 className="line-clamp-1 text-base font-semibold text-text-primary">{cityName}</h3>
        <p className="mt-1 text-sm text-text-secondary">{viewCountLabel}</p>
      </div>
    </Link>
  );
}
