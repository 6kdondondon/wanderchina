import { dictionaries } from "@/lib/i18n/dictionaries";
import type { Lang } from "@/lib/i18n/cookies";

/** 攻略内容降级提示（服务端/客户端共用）：后端不可用时双语「内容暂不可用」 */
export function GuideUnavailable({ lang }: { lang: Lang }) {
  const dict = dictionaries[lang];

  return (
    <div className="text-center">
      <p className="text-lg font-semibold text-text-primary">{dict.guides.notAvailableTitle}</p>
      <p className="mt-3 text-sm text-text-secondary">{dict.guides.notAvailableHint}</p>
    </div>
  );
}
