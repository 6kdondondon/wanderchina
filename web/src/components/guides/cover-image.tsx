"use client";

import Image from "next/image";
import { useState } from "react";
import type { Lang } from "@/lib/i18n/cookies";
import { Lightbox } from "./lightbox";

interface CoverImageProps {
  src: string;
  alt: string;
  lang: Lang;
}

/** 攻略页封面图（客户端）：点击打开 lightbox 自动呈现大图 */
export function CoverImage({ src, alt, lang }: CoverImageProps) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <div
        className="relative h-full w-full cursor-zoom-in"
        onClick={() => setOpen(true)}
        role="button"
        aria-label={alt}
      >
        <Image
          src={src}
          alt={alt}
          fill
          priority
          sizes="100vw"
          className="object-cover"
        />
      </div>
      {open && <Lightbox image={src} alt={alt} lang={lang} onClose={() => setOpen(false)} />}
    </>
  );
}
