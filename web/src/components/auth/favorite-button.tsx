"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Heart } from "lucide-react";
import { useAuth } from "@/components/auth/auth-provider";

interface FavoriteButtonProps {
  type: "city" | "attraction";
  /** 城市 slug（type=city 时为当前城市，type=attraction 时为景点所属城市） */
  slug: string;
  /** 景点 ID（仅 type=attraction 时有效） */
  attractionId?: string;
  /** 初始收藏状态 */
  initialFavorited: boolean;
}

/** 收藏按钮：心形实/空心态切换，乐观更新 + 失败回滚 */
export function FavoriteButton({ type, slug, attractionId, initialFavorited }: FavoriteButtonProps) {
  const [favorited, setFavorited] = useState(initialFavorited);
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();
  const router = useRouter();

  function buildUrl(): string {
    if (type === "city") {
      return `/api/favorites/cities/${slug}`;
    }
    return `/api/favorites/attractions/${slug}/${attractionId}`;
  }

  async function handleClick() {
    if (!user) {
      router.push("/login");
      return;
    }
    if (loading) return;

    const url = buildUrl();
    const isFavoriting = !favorited;
    // 乐观更新
    setFavorited(isFavoriting);
    setLoading(true);

    try {
      const res = await fetch(url, {
        method: isFavoriting ? "PUT" : "DELETE",
        credentials: "include",
      });

      if (res.status === 401) {
        router.push("/login");
        setFavorited(!isFavoriting); // 回滚
        return;
      }

      if (!res.ok && res.status !== 204) {
        // 失败回滚
        setFavorited(!isFavoriting);
      }
    } catch {
      setFavorited(!isFavoriting);
    } finally {
      setLoading(false);
    }
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={loading}
      className="flex items-center gap-1 rounded-full bg-surface/80 p-2 text-sm backdrop-blur transition hover:bg-surface"
      aria-label={favorited ? "取消收藏" : "收藏"}
    >
      <Heart
        className={`size-5 ${favorited ? "fill-red-500 text-red-500" : "text-text-secondary"}`}
        aria-hidden="true"
      />
    </button>
  );
}
