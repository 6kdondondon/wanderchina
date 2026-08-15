"use client";

import { useState } from "react";
import Image from "next/image";

/** 川西高原主视觉（稻城亚丁雪山湖泊）：w=3840 覆盖 next/image 最大设备档位（4K），q=85 平衡画质与体积 */
const HERO_IMAGE_SRC =
  "https://images.unsplash.com/photo-1655812855698-ea91cce6ed22?w=3840&q=85&auto=format&fit=crop";

/** 背景图：next/image fill + priority + blur 占位；onError 切换为降级渐变（海子深水） */
export function HeroBackground({ alt }: { alt: string }) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        data-testid="hero-bg-fallback"
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-br from-teal-700 to-teal-800"
      />
    );
  }

  return (
    <Image
      data-testid="hero-bg-image"
      src={HERO_IMAGE_SRC}
      alt={alt}
      fill
      priority
      placeholder="blur"
      blurDataURL="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='8' height='8'%3E%3Crect fill='%230F766E' width='8' height='8'/%3E%3C/svg%3E"
      sizes="100vw"
      className="object-cover"
      onError={() => setFailed(true)}
    />
  );
}
