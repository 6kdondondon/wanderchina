"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export const HERO_SEARCH_MAX_LENGTH = 100;

interface HeroSearchProps {
  placeholder: string;
  ariaLabel: string;
  buttonLabel: string;
}

/** Hero 搜索框：trim 空值拦截、maxLength 100、encodeURIComponent 跳转 /search?q= */
export function HeroSearch({ placeholder, ariaLabel, buttonLabel }: HeroSearchProps) {
  const router = useRouter();
  const [keyword, setKeyword] = useState("");

  function submit() {
    const trimmed = keyword.trim();
    if (!trimmed) return; // 空/纯空白拦截，不跳转
    router.push(`/search?q=${encodeURIComponent(trimmed)}`);
  }

  return (
    <form
      className="flex w-full max-w-xl items-center gap-2 rounded-full border border-border bg-surface/95 p-1.5 shadow-sm backdrop-blur"
      role="search"
      onSubmit={(e) => {
        e.preventDefault();
        submit();
      }}
    >
      <Input
        type="search"
        data-testid="hero-search-input"
        value={keyword}
        onChange={(e) => setKeyword(e.target.value)}
        maxLength={HERO_SEARCH_MAX_LENGTH}
        placeholder={placeholder}
        aria-label={ariaLabel}
        className="h-10 flex-1 border-0 bg-transparent text-base shadow-none focus-visible:ring-0"
      />
      <Button
        type="submit"
        data-testid="hero-search-button"
        aria-label={buttonLabel}
        className="h-10 rounded-full bg-brand-accent px-5 text-white hover:bg-brand-accent-strong"
      >
        <Search aria-hidden="true" className="size-4" />
        <span className="hidden sm:inline">{buttonLabel}</span>
      </Button>
    </form>
  );
}
