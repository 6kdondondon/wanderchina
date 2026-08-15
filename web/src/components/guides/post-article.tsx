"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import type { Lang } from "@/lib/i18n/cookies";
import { dictionaries } from "@/lib/i18n/dictionaries";
import type { AttractionPostDetail } from "@/types/city";
import type { CityName } from "@/types/destination";

interface PostArticleProps {
  name: CityName;
  image: string;
  post: AttractionPostDetail;
  citySlug: string;
  cityName: CityName;
  lang: Lang;
}

/**
 * 帖子正文展示(服务端组件):封面 → 标题与导语 → 正文窄栏 →
 * 实用信息 → 来源链接 → 返回城市页。页面保持简洁,不嵌入推荐模块。
 */
export function PostArticle({ name, image, post, citySlug, cityName, lang }: PostArticleProps) {
  const [imageFailed, setImageFailed] = useState(false);
  const dict = dictionaries[lang];
  const altName = `${name[lang]} — ${name[lang] === name.zh ? name.en : name.zh}`;

  return (
    <article className="mx-auto max-w-3xl">
      {/* 封面 */}
      <div className="relative aspect-[16/9] w-full overflow-hidden rounded-3xl bg-brand-soft">
        {imageFailed ? (
          <div
            data-testid="post-image-fallback"
            className="absolute inset-0 flex items-center justify-center bg-brand-soft"
          >
            <span className="px-4 text-center text-lg font-semibold text-brand-primary">{name[lang]}</span>
          </div>
        ) : (
          <Image
            src={image}
            alt={altName}
            fill
            priority
            sizes="(max-width: 640px) 100vw, 768px"
            className="object-cover"
            onError={() => setImageFailed(true)}
          />
        )}
      </div>

      {/* 标题与导语 */}
      <header className="mt-8">
        <p className="text-sm font-medium text-brand-primary">
          <Link href={`/guides/${citySlug}`} className="hover:underline">
            {dict.posts.backToCity}
          </Link>
          <span className="mx-2 text-text-secondary">·</span>
          <span className="text-text-secondary">
            {cityName[lang]} · {name[lang] === name.zh ? name.en : name.zh}
          </span>
        </p>
        <h1 className="mt-2 text-3xl font-bold text-text-primary lg:text-4xl">{name[lang]}</h1>
        <p className="mt-4 text-lg leading-relaxed text-text-primary">{post.lead[lang]}</p>
      </header>

      {/* 正文段落 */}
      <div className="mt-8 space-y-6">
        {post.body[lang].map((paragraph) => (
          <p key={paragraph.slice(0, 24)} className="leading-loose text-text-primary">
            {paragraph}
          </p>
        ))}
      </div>

      {/* 实用信息 */}
      <section aria-labelledby="post-practical-title" className="mt-10 rounded-2xl bg-surface p-6 shadow-sm">
        <h2 id="post-practical-title" className="text-lg font-semibold text-text-primary">
          {dict.guides.practicalTitle}
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-text-secondary">{post.practical[lang]}</p>
      </section>

      {/* 来源链接 */}
      <footer className="mt-8 border-t border-border pt-6">
        <h2 className="text-sm font-semibold text-text-secondary">{dict.posts.sourcesTitle}</h2>
        <ul className="mt-2 space-y-1">
          {post.sources.map((source) => {
            const label = source.replace(/^https?:\/\//, "").replace(/\/$/, "");
            return (
              <li key={source}>
                <a
                  href={source}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-brand-primary hover:underline"
                >
                  {label}
                </a>
              </li>
            );
          })}
        </ul>
      </footer>
    </article>
  );
}
