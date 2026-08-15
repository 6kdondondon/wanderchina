import Link from "next/link";
import type { Lang } from "@/lib/i18n/cookies";
import { dictionaries } from "@/lib/i18n/dictionaries";
import { MVP_CITIES, cityName, cityGuidePath } from "@/lib/cities";

/** 8 城快速入口：移动 4 列 / 桌面 8 列；未知 slug 直跳并输出 warning */
export function CityGrid({ lang }: { lang: Lang }) {
  const dict = dictionaries[lang];

  return (
    <section aria-labelledby="city-grid-title" className="py-12">
      <h2 id="city-grid-title" className="mb-6 text-2xl font-bold text-text-primary lg:text-3xl">
        {dict.cityGrid.title}
      </h2>
      <ul className="grid grid-cols-4 gap-4 lg:grid-cols-8">
        {MVP_CITIES.map((city) => {
          const slug = city.slug;
          if (!cityName(slug, lang)) {
            console.warn(`[city-grid] unknown city slug: ${slug}`);
          }
          const Icon = city.icon;
          return (
            <li key={slug}>
              <Link
                href={cityGuidePath(slug)}
                className="group flex flex-col items-center gap-2 rounded-2xl p-3 text-center transition-all duration-200 hover:-translate-y-0.5 hover:bg-brand-soft/60"
              >
                <span className="flex size-12 items-center justify-center rounded-full bg-brand-soft text-brand-primary transition-colors group-hover:bg-brand-primary group-hover:text-white">
                  <Icon aria-hidden="true" className="size-8" />
                </span>
                <span className="line-clamp-2 text-sm text-text-primary">{cityName(slug, lang)}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
