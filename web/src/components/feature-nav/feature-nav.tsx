import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { MessagesSquare, Map, Sparkles, Circle } from "lucide-react";
import type { Lang } from "@/lib/i18n/cookies";
import { dictionaries } from "@/lib/i18n/dictionaries";

interface FeatureCardData {
  key: "community" | "guides" | "ai";
  icon: LucideIcon;
  href: "/community" | "/guides" | "/ai";
}

const CARDS: FeatureCardData[] = [
  { key: "community", icon: MessagesSquare, href: "/community" },
  { key: "guides", icon: Map, href: "/guides" },
  { key: "ai", icon: Sparkles, href: "/ai" },
];

/** 三大平台入口卡片：顺序固定（社区 → 攻略 → AI），同站路由跳转 */
export function FeatureNav({ lang }: { lang: Lang }) {
  const dict = dictionaries[lang];

  return (
    <section aria-labelledby="feature-nav-title" className="py-12">
      <h2 id="feature-nav-title" className="mb-6 text-2xl font-bold text-text-primary lg:text-3xl">
        {dict.featureNav.title}
      </h2>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3 lg:gap-6">
        {CARDS.map((card) => (
          <FeatureCard key={card.key} card={card} lang={lang} />
        ))}
      </div>
    </section>
  );
}

/** 单卡：图标 + 标题 + 一句话描述；图标缺失时降级为占位图标 */
function FeatureCard({ card, lang }: { card: FeatureCardData; lang: Lang }) {
  const dict = dictionaries[lang];
  const content = dict.featureNav[card.key];
  const Icon = card.icon ?? Circle;

  return (
    <Link
      href={card.href}
      className="group block rounded-2xl bg-surface p-6 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
    >
      <Icon aria-hidden="true" className="mb-4 size-10 text-brand-primary" />
      <h3 className="mb-2 line-clamp-2 text-lg font-semibold text-text-primary">{content.title}</h3>
      <p className="line-clamp-2 text-sm leading-relaxed text-text-secondary">
        {content.description}
      </p>
    </Link>
  );
}
