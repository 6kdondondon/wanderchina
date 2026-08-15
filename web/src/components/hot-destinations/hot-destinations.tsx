"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useLanguage } from "@/lib/i18n/language";
import { dictionaries } from "@/lib/i18n/dictionaries";
import { fetchHotDestinations } from "@/lib/data/destinations";
import { formatViewCount, type HotDestination } from "@/types/destination";
import { DestinationCard } from "./destination-card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

type LoadState =
  | { status: "loading" }
  | { status: "success"; data: HotDestination[] }
  | { status: "error" }
  | { status: "hidden" };

/**
 * 热门城市卡（客户端状态机）：
 * loading → 骨架屏；success 非空 → 卡片；success 空 → 隐藏区域；
 * error → 重试按钮；重试再失败 → 隐藏区域。
 */
export function HotDestinations() {
  const { lang } = useLanguage();
  const dict = dictionaries[lang];
  const [state, setState] = useState<LoadState>({ status: "loading" });
  /** 首次加载失败后才展示重试;重试再次失败直接隐藏(避免 loading 状态丢失失败标记) */
  const failedOnceRef = useRef(false);

  const load = useCallback(async () => {
    setState({ status: "loading" });
    try {
      const data = await fetchHotDestinations(8);
      setState(data.length > 0 ? { status: "success", data } : { status: "hidden" });
    } catch {
      if (failedOnceRef.current) {
        setState({ status: "hidden" });
      } else {
        failedOnceRef.current = true;
        setState({ status: "error" });
      }
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  if (state.status === "hidden") return null;

  if (state.status === "loading") {
    return (
      <section aria-label={dict.hotDestinations.title} className="py-12">
        <Skeleton className="mb-6 h-8 w-48" />
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-6">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="space-y-3">
              <Skeleton className="aspect-[4/3] w-full rounded-2xl" />
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-3 w-1/2" />
            </div>
          ))}
        </div>
      </section>
    );
  }

  if (state.status === "error") {
    return (
      <section aria-label={dict.hotDestinations.title} className="py-12 text-center">
        <p className="mb-4 text-sm text-text-secondary">{dict.hotDestinations.loadFailed}</p>
        <Button variant="outline" onClick={() => void load()}>
          {dict.hotDestinations.retry}
        </Button>
      </section>
    );
  }

  return (
    <section aria-labelledby="hot-destinations-title" className="py-12">
      <h2
        id="hot-destinations-title"
        className="mb-6 text-2xl font-bold text-text-primary lg:text-3xl"
      >
        {dict.hotDestinations.title}
      </h2>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-6">
        {state.data.map((dest, index) => (
          <DestinationCard
            key={dest.id}
            slug={dest.slug}
            rank={index + 1}
            cityName={dest.cityName[lang]}
            coverImage={dest.coverImage}
            coverAlt={`${dest.cityName[lang]}${dict.hotDestinations.coverAltSuffix}`}
            viewCountLabel={`${formatViewCount(dest.viewCount, lang)} ${dict.hotDestinations.viewCountSuffix}`}
          />
        ))}
      </div>
    </section>
  );
}
