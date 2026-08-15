import type { Metadata } from "next";
import { cookies } from "next/headers";
import { LANG_COOKIE, inferLang, type Lang } from "@/lib/i18n/cookies";
import { dictionaries } from "@/lib/i18n/dictionaries";
import { fetchSearch } from "@/lib/data/search";
import type { SearchResponse } from "@/types/search";
import { SearchBox } from "@/components/search/search-box";
import { SearchResults } from "@/components/search/search-results";
import { GuideUnavailable } from "@/components/guides/guide-unavailable";
import { PageContainer } from "@/components/layout/page-container";

export const metadata: Metadata = {
  title: "Search — WanderChina",
};

function decodeKeyword(raw: string | undefined): string {
  if (!raw) return "";
  try {
    return decodeURIComponent(raw);
  } catch {
    return raw;
  }
}

async function readInitialLang(): Promise<Lang> {
  const cookieStore = await cookies();
  const cookieLang = cookieStore.get(LANG_COOKIE)?.value;
  if (cookieLang === "zh" || cookieLang === "en") return cookieLang;
  return inferLang(null);
}

/**
 * 搜索结果页(服务端组件):读取 q → 服务端 fetch 搜索 → 渲染三组结果卡。
 * 再次搜索由 SearchBox 客户端组件 router.replace 触发,服务端随 URL 重新渲染结果。
 */
export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;
  const lang = await readInitialLang();
  const dict = dictionaries[lang];
  const keyword = decodeKeyword(q);

  let result: SearchResponse | null = null;
  let failed = false;
  if (keyword) {
    try {
      result = await fetchSearch(keyword);
    } catch {
      failed = true;
    }
  }

  return (
    <PageContainer className="py-12">
      <div className="mx-auto flex max-w-4xl flex-col gap-8">
        <div className="mx-auto w-full max-w-2xl">
          <SearchBox
            initialKeyword={keyword}
            placeholder={dict.hero.searchPlaceholder}
            ariaLabel={dict.hero.searchAriaLabel}
            buttonLabel={dict.hero.searchButtonLabel}
          />
        </div>
        {keyword ? (
          <>
            <h1 className="text-center text-xl font-bold text-text-primary lg:text-2xl">
              {dict.search.resultTitle(keyword)}
            </h1>
            {failed ? (
              <div className="flex justify-center">
                <GuideUnavailable lang={lang} />
              </div>
            ) : (
              result && <SearchResults result={result} keyword={keyword} lang={lang} />
            )}
          </>
        ) : (
          <p className="text-center text-sm text-text-secondary">{dict.search.emptyGuide}</p>
        )}
      </div>
    </PageContainer>
  );
}
