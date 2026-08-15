import type { Lang } from "@/lib/i18n/cookies";
import { dictionaries } from "@/lib/i18n/dictionaries";
import { HeroSearch } from "./hero-search";
import { HeroBackground } from "./hero-background";

/**
 * Hero 区（服务端组件）：背景主视觉（全宽）、双语标语/副标题（max-w-6xl 内居中）、
 * 搜索框。背景图失败降级由客户端 HeroBackground 处理。
 */
export function HeroSection({ lang }: { lang: Lang }) {
  const dict = dictionaries[lang];

  return (
    <section data-testid="hero-section" className="relative overflow-hidden">
      {/* 背景主视觉：全宽 */}
      <div className="absolute inset-0">
        <HeroBackground alt={dict.hero.heroImageAlt} />
      </div>
      {/* 内容层 */}
      <div className="relative mx-auto flex w-full max-w-6xl flex-col items-center gap-6 px-4 py-20 text-center lg:px-8 lg:py-32">
        <h1
          data-testid="hero-slogan"
          className="text-4xl font-bold tracking-tight text-white drop-shadow-lg lg:text-6xl"
        >
          {dict.hero.slogan}
        </h1>
        <p
          data-testid="hero-subtitle"
          className="max-w-2xl text-base leading-relaxed text-white/90 drop-shadow lg:text-xl"
        >
          {dict.hero.subtitle}
        </p>
        <HeroSearch
          placeholder={dict.hero.searchPlaceholder}
          ariaLabel={dict.hero.searchAriaLabel}
          buttonLabel={dict.hero.searchButtonLabel}
        />
      </div>
    </section>
  );
}
