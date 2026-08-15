import type { LucideIcon } from "lucide-react";
import {
  Landmark,
  Building2,
  Castle,
  PawPrint,
  Waves,
  Mountain,
  MapPinned,
  Trees,
} from "lucide-react";
import type { Lang } from "@/lib/i18n/cookies";
import { dictionaries } from "@/lib/i18n/dictionaries";

export type CitySlug =
  | "beijing"
  | "shanghai"
  | "xian"
  | "chengdu"
  | "hangzhou"
  | "guilin"
  | "chongqing"
  | "suzhou";

export interface CityEntry {
  slug: CitySlug;
  icon: LucideIcon;
}

/** 8 个 MVP 城市（定稿清单，顺序固定） */
export const MVP_CITIES: CityEntry[] = [
  { slug: "beijing", icon: Landmark },
  { slug: "shanghai", icon: Building2 },
  { slug: "xian", icon: Castle },
  { slug: "chengdu", icon: PawPrint },
  { slug: "hangzhou", icon: Waves },
  { slug: "guilin", icon: Mountain },
  { slug: "chongqing", icon: MapPinned },
  { slug: "suzhou", icon: Trees },
];

export function cityName(slug: string, lang: Lang): string {
  const names = dictionaries[lang].cities as Record<string, string>;
  return names[slug] ?? slug;
}

export function cityGuidePath(slug: string): string {
  return `/guides/${slug}`;
}
