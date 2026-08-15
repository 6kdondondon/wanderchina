import type { Metadata } from "next";
import { cookies } from "next/headers";
import { LANG_COOKIE, inferLang, type Lang } from "@/lib/i18n/cookies";
import { dictionaries } from "@/lib/i18n/dictionaries";
import { API_BASE_URL } from "@/lib/data/city";
import { PageContainer } from "@/components/layout/page-container";
import { PostDetailView } from "@/components/community/community-ugc";
import { GuideUnavailable } from "@/components/guides/guide-unavailable";
import type { CommunityPostDetail } from "@/types/community";

async function readInitialLang(): Promise<Lang> {
  const cookieStore = await cookies();
  const cookieLang = cookieStore.get(LANG_COOKIE)?.value;
  if (cookieLang === "zh" || cookieLang === "en") return cookieLang;
  return inferLang(null);
}

async function fetchPost(id: string): Promise<CommunityPostDetail | null> {
  try {
    const res = await fetch(`${API_BASE_URL}/api/community/posts/${encodeURIComponent(id)}`, {
      cache: "no-store",
    });
    if (!res.ok) return null;
    return (await res.json()) as CommunityPostDetail;
  } catch {
    return null;
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const post = await fetchPost(id);
  return { title: post ? `${post.title} — WanderChina` : "Community — WanderChina" };
}

/** 帖子详情页:正文 + 评论 + 举报(公开;评论需登录) */
export default async function CommunityPostPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const lang = await readInitialLang();
  const post = await fetchPost(id);

  if (!post) {
    return (
      <PageContainer className="flex flex-1 items-center justify-center py-20">
        <GuideUnavailable lang={lang} />
      </PageContainer>
    );
  }

  return (
    <PageContainer className="py-8 lg:py-12">
      <PostDetailView post={post} lang={lang} />
    </PageContainer>
  );
}
