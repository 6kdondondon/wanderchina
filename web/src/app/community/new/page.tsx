import type { Metadata } from "next";
import { cookies } from "next/headers";
import { LANG_COOKIE, inferLang, type Lang } from "@/lib/i18n/cookies";
import { dictionaries } from "@/lib/i18n/dictionaries";
import { MVP_CITIES } from "@/lib/cities";
import { PageContainer } from "@/components/layout/page-container";
import { PostForm } from "@/components/community/community-ugc";

export const metadata: Metadata = {
  title: "Write a Story — WanderChina",
};

async function readInitialLang(): Promise<Lang> {
  const cookieStore = await cookies();
  const cookieLang = cookieStore.get(LANG_COOKIE)?.value;
  if (cookieLang === "zh" || cookieLang === "en") return cookieLang;
  return inferLang(null);
}

/** 发帖页:标题 + 话题 + 正文 + 发布(先审后发,被拒展示原因) */
export default async function NewPostPage() {
  const lang = await readInitialLang();
  const dict = dictionaries[lang];
  const cities = MVP_CITIES.map((city) => city.slug);

  return (
    <PageContainer className="py-8 lg:py-12">
      <h1 className="text-2xl font-bold text-text-primary lg:text-3xl">{dict.communityUgc.title}</h1>
      <div className="mt-8">
        <PostForm cities={cities} lang={lang} />
      </div>
    </PageContainer>
  );
}
