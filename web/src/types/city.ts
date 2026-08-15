import type { CityName } from "./destination";

/** 景点帖子摘要(详情接口携带):双语导语 + 来源列表 */
export interface AttractionPost {
  lead: CityName;
  sources: string[];
}

/** 景点帖子全文(帖子详情接口):导语、正文段落、实用信息、来源 */
export interface AttractionPostDetail {
  lead: CityName;
  body: { zh: string[]; en: string[] };
  practical: CityName;
  sources: string[];
}

/** 景点(后端契约:GET /api/cities/{slug} 的 attractions 元素) */
export interface Attraction {
  id: string;
  name: CityName;
  category: string;
  description: CityName;
  image: string;
  post: AttractionPost;
}

/** 城市列表摘要(后端契约:GET /api/cities 的响应元素) */
export interface CitySummary {
  slug: string;
  cityName: CityName;
  coverImage: string;
  description: CityName;
  viewCount: number;
}

/** 城市详情(后端契约:GET /api/cities/{slug} 响应体) */
export interface CityDetail {
  id: string;
  slug: string;
  cityName: CityName;
  coverImage: string;
  description: CityName;
  viewCount: number;
  attractions: Attraction[];
  guide: Guide;
}

/** 攻略行程单日条目：主题、景点引用（命中该城景点 zh/en 名）、提示 */
export interface DayItem {
  day: number;
  title: CityName;
  highlights: string[];
  note: CityName;
}

/** 一套行程：durationDays 取值 1 或 3 */
export interface PlanSet {
  durationDays: number;
  days: DayItem[];
}

/** 攻略板块条目（交通/实用信息）：标签 + 详情 */
export interface GuideItem {
  label: CityName;
  detail: CityName;
}

/** 攻略板块（交通/实用信息）：标题 + 条目列表 */
export interface GuideSection {
  title: CityName;
  items: GuideItem[];
}

/** 必吃条目：名称 + 推荐理由 */
export interface MustTry {
  name: CityName;
  why: CityName;
}

/** 美食板块：标题 + 引言 + 必吃清单 */
export interface FoodSection {
  title: CityName;
  intro: CityName;
  mustTry: MustTry[];
}

/** 城市攻略：四板块（行程/交通/美食/实用信息），全部双语 */
export interface Guide {
  itinerary: PlanSet[];
  transport: GuideSection;
  food: FoodSection;
  practical: GuideSection;
}
