"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export const SEARCH_MAX_LENGTH = 100;

interface SearchBoxProps {
  initialKeyword: string;
  placeholder: string;
  ariaLabel: string;
  buttonLabel: string;
}

/**
 * 可复用搜索框（Hero 与搜索页同款契约）：
 * 预填、trim 空值拦截、maxLength 100、router.replace 更新 /search?q=
 */
export function SearchBox({ initialKeyword, placeholder, ariaLabel, buttonLabel }: SearchBoxProps) {
  const router = useRouter();
  const [keyword, setKeyword] = useState(initialKeyword);

  function submit() {
    const trimmed = keyword.trim();
    if (!trimmed) return;
    router.replace(`/search?q=${encodeURIComponent(trimmed)}`);
  }

  return (
    <form
      role="search"
      className="flex w-full max-w-2xl items-center gap-2 rounded-full border border-border bg-surface p-1.5 shadow-sm"
      onSubmit={(e) => {
        e.preventDefault();
        submit();
      }}
    >
      <Input
        type="search"
        data-testid="search-box-input"
        value={keyword}
        onChange={(e) => setKeyword(e.target.value)}
        maxLength={SEARCH_MAX_LENGTH}
        placeholder={placeholder}
        aria-label={ariaLabel}
        className="h-10 flex-1 border-0 bg-transparent shadow-none focus-visible:ring-0"
      />
      <Button
        type="submit"
        data-testid="search-box-button"
        aria-label={buttonLabel}
        className="h-10 rounded-full bg-brand-accent px-5 text-white hover:bg-brand-accent-strong"
      >
        <Search aria-hidden="true" className="size-4" />
        <span className="hidden sm:inline">{buttonLabel}</span>
      </Button>
    </form>
  );
}
