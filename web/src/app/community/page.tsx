import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { cookies } from "next/headers";
import { LANG_COOKIE, inferLang, type Lang } from "@/lib/i18n/cookies";
import { dictionaries } from "@/lib/i18n/dictionaries";
import { MVP_CITIES, cityName } from "@/lib/cities";
import { API_BASE_URL, fetchCityDetail } from "@/lib/data/city";
import { PageContainer } from "@/components/layout/page-container";
import { CommunityUnavailable } from "@/components/community/community-feed";
import type { CommunityFeedItem } from "@/components/community/community-feed";
import type { CommunityPostSummary } from "@/types/community";

export const metadata: Metadata = {
  title: "Travel Community — WanderChina",
  description: "Share your China travel stories and join the discussion.",
};

async function readInitialLang(): Promise<Lang> {
  const cookieStore = await cookies();
  const cookieLang = cookieStore.get(LANG_COOKIE)?.value;
  if (cookieLang === "zh" || cookieLang === "en") return cookieLang;
  return inferLang(null);
}

async function fetchPosts(city: string | null, tag: string | null): Promise<CommunityPostSummary[]> {
  try {
    const params = new URLSearchParams();
    if (city) params.set("city", city);
    if (tag) params.set("tag", tag);
    const query = params.toString();
    const url = query ? `${API_BASE_URL}/api/community/posts?${query}` : `${API_BASE_URL}/api/community/posts`;
    const res = await fetch(url, { cache: "no-store" });
    if (!res.ok) throw new Error("posts fetch failed");
    return (await res.json()) as CommunityPostSummary[];
  } catch {
    return [];
  }
}

/** 社区页:写游记入口 → 话题/标签筛选 → 讨论区 → 发现区(一屏内功能自明) */
export default async function CommunityPage({
  searchParams,
}: {
  searchParams: Promise<{ city?: string; tag?: string }>;
}) {
  const { city, tag } = await searchParams;
  const lang = await readInitialLang();
  const dict = dictionaries[lang];
  const slugs = MVP_CITIES.map((c) => c.slug);
  const activeCity = (slugs as string[]).includes(city ?? "") ? city! : null;
  const activeTag = tag && tag.trim() ? tag.trim() : null;

  const [posts, details] = await Promise.all([
    fetchPosts(activeCity, activeTag),
    Promise.all(MVP_CITIES.map((c) => fetchCityDetail(c.slug).catch(() => null))),
  ]);

  // 精选:按城市浏览量降序取 Top5 城市,每城取 1 篇代表帖(该城第 1 个景点即最热门)
  const feedItems: CommunityFeedItem[] = [];
  const sortedDetails = details
    .filter((d): d is NonNullable<typeof d> => d !== null)
    .sort((a, b) => b.viewCount - a.viewCount);
  for (const detail of sortedDetails) {
    if (feedItems.length >= 5) break;
    const top = detail.attractions[0];
    if (!top) continue;
    feedItems.push({
      citySlug: detail.slug,
      cityName: detail.cityName,
      attractionId: top.id,
      name: top.name,
      image: top.image,
      lead: top.post.lead,
    });
  }

  return (
    <PageContainer className="py-8 lg:py-12">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-text-primary lg:text-3xl">{dict.community.title}</h1>
          <p className="mt-2 text-text-secondary">{dict.community.intro}</p>
        </div>
        <Link
          href="/community/new"
          className="rounded-full bg-brand-accent px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-brand-accent/90"
        >
          + {dict.communityUgc.writeFirst}
        </Link>
      </div>

      {/* 话题筛选 */}
      <div className="mt-6 flex flex-wrap gap-2">
        <Link
          href="/community"
          className={`rounded-full px-3 py-1.5 text-sm font-medium transition-colors ${
            activeCity === null
              ? "bg-brand-accent text-white"
              : "bg-brand-soft text-brand-primary hover:bg-brand-soft/70"
          }`}
        >
          {dict.communityUgc.allTopics}
        </Link>
        {slugs.map((slug) => (
          <Link
            key={slug}
            href={`/community?city=${slug}`}
            className={`rounded-full px-3 py-1.5 text-sm font-medium transition-colors ${
              activeCity === slug
                ? "bg-brand-accent text-white"
                : "bg-brand-soft text-brand-primary hover:bg-brand-soft/70"
            }`}
          >
            {cityName(slug, lang)}
          </Link>
        ))}
      </div>

      {/* 讨论区 */}
      <section className="mt-8">
        {activeTag && (
          <p className="mb-4 text-sm text-text-secondary">
            {dict.communityUgc.tagsLabel}: <span className="font-medium text-brand-primary">{activeTag}</span>
            {" · "}
            <Link href="/community" className="underline hover:text-brand-primary">
              {dict.communityUgc.allTopics}
            </Link>
          </p>
        )}
        {posts.length === 0 ? (
          <p className="rounded-2xl bg-surface p-8 text-center text-text-secondary">
            {dict.communityUgc.noPosts}
          </p>
        ) : (
          <ul className="space-y-4">
            {posts.map((post) => (
              <li key={post.id}>
                <Link
                  href={`/community/${post.id}`}
                  className="block rounded-2xl bg-surface p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md"
                >
                  <p className="text-xs text-text-secondary">
                    {post.authorNickname} · {new Date(post.createdAt).toLocaleDateString(lang === "zh" ? "zh-CN" : "en-US")}
                    {post.cityTopic && ` · ${cityName(post.cityTopic, lang)}`}
                  </p>
                  <h2 className="mt-1 line-clamp-1 text-base font-semibold text-text-primary">{post.title}</h2>
                  <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-text-secondary">{post.excerpt}</p>
                  {post.tags.length > 0 && (
                    <p className="mt-2 flex flex-wrap gap-1.5">
                      {post.tags.map((t) => (
                        <span
                          key={t}
                          className="rounded-full bg-brand-soft px-2 py-0.5 text-xs font-medium text-brand-primary"
                        >
                          {t}
                        </span>
                      ))}
                    </p>
                  )}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* 发现区:编辑精选(浏览量前 5,大图纵向网格) */}
      {feedItems.length > 0 && (
        <section className="mt-12">
          <h2 className="text-lg font-semibold text-text-primary">{dict.communityUgc.discoverTitle}</h2>
          <div className="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-5">
            {feedItems.map((item) => (
              <FeaturedCard key={`${item.citySlug}-${item.attractionId}`} item={item} lang={lang} />
            ))}
          </div>
        </section>
      )}
    </PageContainer>
  );
}

/** 精选卡:右上角「精选」标签,大图 + 城市/双语名 + 导语摘要 */
function FeaturedCard({ item, lang }: { item: CommunityFeedItem; lang: Lang }) {
  const dict = dictionaries[lang];
  return (
    <Link
      href={`/guides/${item.citySlug}/${item.attractionId}`}
      className="group block overflow-hidden rounded-2xl bg-surface shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
    >
      <div className="relative aspect-[4/3] w-full bg-brand-soft">
        <Image
          src={item.image}
          alt={`${item.name[lang]} — ${item.cityName[lang]}`}
          fill
          sizes="(max-width: 640px) 100vw, 20vw"
          className="object-cover transition-transform duration-200 group-hover:scale-105"
        />
        <span className="absolute right-2 top-2 rounded-full bg-brand-accent px-2.5 py-1 text-xs font-semibold text-white shadow-sm">
          {dict.communityUgc.featuredLabel}
        </span>
      </div>
      <div className="p-4">
        <p className="text-xs font-medium text-brand-primary">{item.cityName[lang]}</p>
        <h3 className="mt-1 line-clamp-1 text-base font-semibold text-text-primary">{item.name[lang]}</h3>
        <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-text-secondary">{item.lead[lang]}</p>
      </div>
    </Link>
  );
}
