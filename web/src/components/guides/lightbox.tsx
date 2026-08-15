"use client";

import { useState } from "react";
import { createPortal } from "react-dom";
import type { Lang } from "@/lib/i18n/cookies";
import { dictionaries } from "@/lib/i18n/dictionaries";

interface LightboxProps {
  image: string;
  alt: string;
  lang: Lang;
  onClose: () => void;
}

/**
 * 图片 lightbox（受控组件）：打开后立即自动呈现大图，
 * 点击遮罩或关闭按钮关闭；图片加载失败时展示双语占位提示。
 * 通过 createPortal 渲染到 body：避开卡片 hover transform 建立的定位上下文，
 * 保证 fixed 遮罩始终相对视口定位（否则 lightbox 会跟随卡片动画抖动/闪烁）。
 */
export function Lightbox({ image, alt, lang, onClose }: LightboxProps) {
  const [failed, setFailed] = useState(false);
  const dict = dictionaries[lang];

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={alt}
      className="fixed inset-0 z-50 flex animate-[fade-in_150ms_ease-out] items-center justify-center p-4 lg:p-8"
    >
      {/* 遮罩：点击关闭 */}
      <div
        data-testid="lightbox-backdrop"
        className="absolute inset-0 bg-black/80"
        onClick={onClose}
      />
      {/* 关闭按钮 */}
      <button
        type="button"
        aria-label={dict.lightbox.close}
        onClick={onClose}
        className="absolute right-4 top-4 z-10 flex size-10 items-center justify-center rounded-full bg-black/50 text-xl text-white transition-colors hover:bg-black/70 lg:right-8 lg:top-8"
      >
        ✕
      </button>
      {/* 大图或失败占位 */}
      {failed ? (
        <div
          role="img"
          aria-label={alt}
          className="relative z-10 flex aspect-[4/3] w-full max-w-3xl items-center justify-center rounded-2xl bg-surface"
        >
          <p className="px-6 text-center text-sm font-medium text-text-secondary">
            {dict.lightbox.loadFailed}
          </p>
        </div>
      ) : (
        <img
          src={image}
          alt={alt}
          loading="eager"
          onError={() => setFailed(true)}
          className="relative z-10 max-h-[85vh] max-w-full rounded-2xl object-contain shadow-2xl"
        />
      )}
    </div>,
    document.body
  );
}
