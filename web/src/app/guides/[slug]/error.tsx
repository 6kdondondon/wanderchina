"use client";

import { useLanguage } from "@/lib/i18n/language";
import { PageContainer } from "@/components/layout/page-container";
import { GuideUnavailable } from "@/components/guides/guide-unavailable";

/** 攻略页 error 边界兜底：渲染错误时展示双语提示，不白屏 */
export default function GuideSlugError() {
  const { lang } = useLanguage();

  return (
    <PageContainer className="flex flex-1 items-center justify-center py-20">
      <GuideUnavailable lang={lang} />
    </PageContainer>
  );
}
