import Image from "next/image";
import Link from "next/link";
import { dictionaries } from "@/lib/i18n/dictionaries";
import type { Lang } from "@/lib/i18n/cookies";
import { formatViewCount } from "@/types/destination";
import { sectionAnchor, type SearchResponse } from "@/types/search";

interface SearchResultsProps {
  result: SearchResponse;
  keyword: string;
  lang: Lang;
}

/**
 * 搜索结果区(服务端组件):城市/景点/攻略条目三组结果卡。
 * 城市跳攻略页顶部、景点跳 `#attraction-<id>` 锚点、攻略条目跳板块锚点 `#guide-<section>`。
 */
export function SearchResults({ result, keyword, lang }: SearchResultsProps) {
  const dict = dictionaries[lang];
  const isEmpty =
    result.cities.length === 0 && result.attractions.length === 0 && result.guideEntries.length === 0;

  if (isEmpty) {
    return (
      <div className="py-16 text-center">
        <p className="text-sm text-text-secondary">{dict.search.noResults(keyword)}</p>
      </div>
    );
  }

  return (
    <div className="space-y-10">
      {result.cities.length > 0 && (
        <section aria-labelledby="search-cities-title">
          <h2 id="search-cities-title" className="mb-4 text-lg font-semibold text-text-primary">
            {dict.search.citiesTitle}
          </h2>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-6">
            {result.cities.map((city) => (
              <Link
                key={city.slug}
                href={`/guides/${city.slug}`}
                className="group block overflow-hidden rounded-2xl bg-surface shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
              >
                <div className="relative aspect-[4/3] w-full bg-brand-soft">
                  <Image
                    src={city.coverImage}
                    alt={city.cityName[lang]}
                    fill
                    sizes="(max-width: 640px) 50vw, 25vw"
                    className="object-cover transition-transform duration-200 group-hover:scale-105"
                  />
                </div>
                <div className="p-3">
                  <h3 className="line-clamp-1 text-sm font-semibold text-text-primary">
                    {city.cityName[lang]}
                  </h3>
                  <p className="mt-1 text-xs text-text-secondary">
                    {formatViewCount(city.viewCount, lang)} {dict.hotDestinations.viewCountSuffix}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {result.attractions.length > 0 && (
        <section aria-labelledby="search-attractions-title">
          <h2 id="search-attractions-title" className="mb-4 text-lg font-semibold text-text-primary">
            {dict.search.attractionsTitle}
          </h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {result.attractions.map((hit) => (
              <Link
                key={`${hit.citySlug}-${hit.id}`}
                href={`/guides/${hit.citySlug}#attraction-${hit.id}`}
                className="flex items-center gap-4 rounded-2xl border border-border bg-surface p-4 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
              >
                <div className="relative size-16 shrink-0 overflow-hidden rounded-xl bg-brand-soft">
                  <Image
                    src={hit.image}
                    alt={hit.name[lang]}
                    fill
                    sizes="64px"
                    className="object-cover"
                  />
                </div>
                <div className="min-w-0">
                  <h3 className="line-clamp-1 text-sm font-semibold text-text-primary">{hit.name[lang]}</h3>
                  <p className="mt-1 line-clamp-1 text-xs text-text-secondary">
                    {hit.cityName[lang]} · {hit.category}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {result.guideEntries.length > 0 && (
        <section aria-labelledby="search-guides-title">
          <h2 id="search-guides-title" className="mb-4 text-lg font-semibold text-text-primary">
            {dict.search.guidesTitle}
          </h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {result.guideEntries.map((hit) => (
              <Link
                key={`${hit.citySlug}-${hit.section}-${hit.label.en}`}
                href={`/guides/${hit.citySlug}#${sectionAnchor(hit.section)}`}
                className="block rounded-2xl border border-border bg-surface p-4 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
              >
                <h3 className="line-clamp-1 text-sm font-semibold text-text-primary">{hit.label[lang]}</h3>
                <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-text-secondary">
                  {hit.detail[lang]}
                </p>
                <p className="mt-2 text-xs font-medium text-brand-primary">{hit.cityName[lang]}</p>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
