import type { CityName } from "@/types/destination";

/** 社区帖子摘要(后端契约:GET /api/community/posts 元素) */
export interface CommunityPostSummary {
  id: number;
  title: string;
  authorNickname: string;
  cityTopic: string | null;
  tags: string[];
  createdAt: string;
  excerpt: string;
}

/** 评论(后端契约) */
export interface CommunityComment {
  id: number;
  content: string;
  authorNickname: string;
  createdAt: string;
  /** 发布时自动生成的译文;翻译失败为空 */
  translatedContent?: string | null;
}

/** 帖子详情(后端契约:GET /api/community/posts/{id}) */
export interface CommunityPostDetail {
  id: number;
  title: string;
  content: string;
  authorNickname: string;
  cityTopic: string | null;
  tags: string[];
  createdAt: string;
  /** 发布时自动生成的译文;翻译失败为空 */
  translatedTitle?: string | null;
  translatedContent?: string | null;
  comments: CommunityComment[];
}

export type { CityName };
