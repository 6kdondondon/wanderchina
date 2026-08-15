"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import ReactMarkdown from "react-markdown";
import remarkBreaks from "remark-breaks";
import type { Lang } from "@/lib/i18n/cookies";
import { dictionaries } from "@/lib/i18n/dictionaries";
import { cityName } from "@/lib/cities";
import { useAuth } from "@/components/auth/auth-provider";
import type { CommunityPostDetail } from "@/types/community";

/** 预设常用标签(与自定义输入并存,双语展示) */
const PRESET_TAGS = ["美食", "交通", "住宿", "避坑", "亲子", "徒步"];

interface PostFormProps {
  cities: string[];
  lang: Lang;
}

/** 发帖表单:标题 + 话题 chips + 预设/自定义标签 + 正文(可插图)+ 发布(同步 AI 审核) */
export function PostForm({ cities, lang }: PostFormProps) {
  const dict = dictionaries[lang];
  const router = useRouter();
  const { user } = useAuth();
  const [title, setTitle] = useState("");
  const [topic, setTopic] = useState<string | null>(null);
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState("");
  const [content, setContent] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [rejection, setRejection] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  function togglePresetTag(tag: string) {
    setTags((prev) => (prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]));
  }

  function commitCustomTags() {
    const custom = tagInput
      .split(/[,，]/)
      .map((t) => t.trim())
      .filter(Boolean);
    const merged = Array.from(new Set([...tags, ...custom])).slice(0, 3);
    setTags(merged);
    setTagInput("");
  }

  async function insertImage(file: File) {
    setUploading(true);
    setRejection(null);
    try {
      const form = new FormData();
      form.append("file", file);
      const res = await fetch("/api/community/images", {
        method: "POST",
        credentials: "include",
        body: form,
      });
      const data = await res.json();
      if (res.status === 201) {
        setContent((prev) => prev + (prev ? "\n\n" : "") + `![图片](${data.url})`);
      } else if (res.status === 401) {
        router.push("/login");
      } else {
        setRejection(data.message ?? dict.communityUgc.rejected);
      }
    } catch {
      setRejection(dict.communityUgc.busy);
    } finally {
      setUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  }

  async function submit() {
    setSubmitting(true);
    setRejection(null);
    try {
      const res = await fetch("/api/community/posts", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, content, cityTopic: topic, tags }),
      });
      const data = await res.json();
      if (res.status === 201) {
        router.push(`/community/${data.id}`);
      } else if (res.status === 401) {
        router.push("/login");
      } else {
        setRejection(data.message ?? dict.communityUgc.rejected);
      }
    } catch {
      setRejection(dict.communityUgc.busy);
    } finally {
      setSubmitting(false);
    }
  }

  if (!user) {
    return (
      <p className="py-10 text-center text-text-secondary">
        <Link href="/login" className="text-brand-primary hover:underline">
          {dict.communityUgc.loginToComment}
        </Link>
      </p>
    );
  }

  return (
    <div className="mx-auto max-w-2xl">
      <input
        data-testid="post-title-input"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        maxLength={120}
        placeholder={dict.communityUgc.titlePlaceholder}
        className="w-full rounded-xl border border-border bg-surface px-4 py-3 text-base text-text-primary placeholder:text-text-secondary focus:outline-none focus:ring-2 focus:ring-brand-primary"
      />
      <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label={dict.communityUgc.topicLabel}>
        {cities.map((slug) => (
          <button
            key={slug}
            type="button"
            onClick={() => setTopic(topic === slug ? null : slug)}
            className={`rounded-full px-3 py-1.5 text-sm font-medium transition-colors ${
              topic === slug
                ? "bg-brand-accent text-white"
                : "bg-brand-soft text-brand-primary hover:bg-brand-soft/70"
            }`}
          >
            {cityName(slug, lang)}
          </button>
        ))}
      </div>

      {/* 预设标签 + 自定义标签 */}
      <div className="mt-4">
        <p className="text-sm font-medium text-text-secondary">{dict.communityUgc.tagsLabel}</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {PRESET_TAGS.map((tag) => (
            <button
              key={tag}
              data-testid={`preset-tag-${tag}`}
              type="button"
              onClick={() => togglePresetTag(tag)}
              className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                tags.includes(tag)
                  ? "bg-brand-accent text-white"
                  : "bg-brand-soft text-brand-primary hover:bg-brand-soft/70"
              }`}
            >
              {tag}
            </button>
          ))}
        </div>
        <input
          data-testid="post-tags-input"
          value={tagInput}
          onChange={(e) => setTagInput(e.target.value)}
          onBlur={commitCustomTags}
          maxLength={80}
          placeholder={dict.communityUgc.tagPlaceholder}
          className="mt-2 w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-text-primary placeholder:text-text-secondary focus:outline-none focus:ring-2 focus:ring-brand-primary"
        />
        {tags.length > 0 && (
          <p className="mt-2 text-xs text-text-secondary">
            {dict.communityUgc.tagsLabel}: {tags.join("、")}
          </p>
        )}
      </div>

      <textarea
        data-testid="post-content-input"
        value={content}
        onChange={(e) => setContent(e.target.value)}
        maxLength={5000}
        rows={8}
        placeholder={dict.communityUgc.contentPlaceholder}
        className="mt-3 w-full resize-y rounded-xl border border-border bg-surface px-4 py-3 text-base text-text-primary placeholder:text-text-secondary focus:outline-none focus:ring-2 focus:ring-brand-primary"
      />

      <div className="mt-2 flex items-center gap-3">
        <input
          ref={fileInputRef}
          data-testid="post-image-input"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) insertImage(file);
          }}
        />
        <button
          type="button"
          disabled={uploading}
          onClick={() => fileInputRef.current?.click()}
          className="text-sm font-medium text-brand-primary hover:underline disabled:opacity-50"
        >
          {uploading ? dict.communityUgc.uploading : dict.communityUgc.insertImage}
        </button>
      </div>

      {rejection && (
        <p data-testid="post-rejection" className="mt-3 text-sm text-red-600">
          {dict.communityUgc.rejected}: {rejection}
        </p>
      )}
      <button
        data-testid="post-submit"
        type="button"
        disabled={submitting || !title.trim() || !content.trim()}
        onClick={submit}
        className="mt-4 rounded-full bg-brand-accent px-8 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-brand-accent/90 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {submitting ? dict.communityUgc.submitting : dict.communityUgc.submit}
      </button>
    </div>
  );
}

interface PostDetailViewProps {
  post: CommunityPostDetail;
  lang: Lang;
}

/** 含 CJK 字符即视为中文(与后端检测一致) */
function isChinese(text: string): boolean {
  return /[\u4e00-\u9fff\u3040-\u30ff]/.test(text);
}

/** 按语言选择展示内容:原文语言与当前语言一致用原文;否则用译文(无译文回退原文) */
function pickContent(original: string, translated: string | null | undefined, lang: Lang): string {
  const originalIsZh = isChinese(original);
  const matchesLang = (originalIsZh && lang === "zh") || (!originalIsZh && lang === "en");
  if (matchesLang) return original;
  return translated || original;
}

/** 帖子详情:标题/作者/时间 → 双语正文(可切换)→ 评论列表 → 评论框/登录提示 → 举报 */
export function PostDetailView({ post, lang }: PostDetailViewProps) {
  const dict = dictionaries[lang];
  const { user } = useAuth();
  const [comment, setComment] = useState("");
  const [comments, setComments] = useState(post.comments);
  const [submitting, setSubmitting] = useState(false);
  const [rejection, setRejection] = useState<string | null>(null);
  const [reported, setReported] = useState(false);
  /** 用户手动切换:null=按语言自动选择 */
  const [forceMode, setForceMode] = useState<"original" | "translation" | null>(null);

  const hasTranslation = Boolean(post.translatedTitle && post.translatedContent);
  const showOriginal = forceMode === "original" || (forceMode !== "translation" &&
      ((isChinese(post.title) && lang === "zh") || (!isChinese(post.title) && lang === "en")));
  const displayTitle = showOriginal ? post.title : (post.translatedTitle || post.title);
  const displayContent = showOriginal ? post.content : (post.translatedContent || post.content);

  const dateLabel = new Date(post.createdAt).toLocaleDateString(lang === "zh" ? "zh-CN" : "en-US");

  async function submitComment() {
    setSubmitting(true);
    setRejection(null);
    try {
      const res = await fetch(`/api/community/posts/${post.id}/comments`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: comment }),
      });
      const data = await res.json();
      if (res.status === 201) {
        setComments((prev) => [...prev, data]);
        setComment("");
      } else if (res.status === 401) {
        window.location.href = "/login";
      } else {
        setRejection(data.message ?? dict.communityUgc.rejected);
      }
    } catch {
      setRejection(dict.communityUgc.busy);
    } finally {
      setSubmitting(false);
    }
  }

  async function report() {
    try {
      await fetch(`/api/community/posts/${post.id}/report`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reason: "user report" }),
      });
      setReported(true);
    } catch {
      // 举报失败静默降级
    }
  }

  return (
    <article className="mx-auto max-w-3xl">
      <p className="text-sm text-text-secondary">
        {post.authorNickname} · {dateLabel}
        {post.cityTopic && ` · ${cityName(post.cityTopic, lang)}`}
      </p>
      <h1 className="mt-2 text-2xl font-bold text-text-primary lg:text-3xl">{displayTitle}</h1>
      {hasTranslation && (
        <button
          data-testid="translation-toggle"
          type="button"
          onClick={() => setForceMode(showOriginal ? "translation" : "original")}
          className="mt-2 text-sm font-medium text-brand-primary hover:underline"
        >
          {showOriginal ? dict.communityUgc.viewTranslation : dict.communityUgc.viewOriginal}
        </button>
      )}
      {post.tags.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-2">
          {post.tags.map((tag) => (
            <Link
              key={tag}
              href={`/community?tag=${encodeURIComponent(tag)}`}
              className="rounded-full bg-brand-soft px-3 py-1 text-xs font-medium text-brand-primary hover:bg-brand-soft/70"
            >
              {tag}
            </Link>
          ))}
        </div>
      )}
      <div className="md-chat mt-6">
        <ReactMarkdown remarkPlugins={[remarkBreaks]}>{displayContent}</ReactMarkdown>
      </div>

      <section aria-labelledby="comments-title" className="mt-10 border-t border-border pt-6">
        <h2 id="comments-title" className="text-lg font-semibold text-text-primary">
          {dict.communityUgc.commentsTitle} ({comments.length})
        </h2>
        <ul className="mt-4 space-y-4">
          {comments.map((item) => {
            const commentText = forceMode
              ? forceMode === "original"
                ? item.content
                : (item.translatedContent || item.content)
              : pickContent(item.content, item.translatedContent, lang);
            return (
              <li key={item.id} className="rounded-xl bg-surface p-4">
                <p className="text-xs text-text-secondary">
                  {item.authorNickname} · {new Date(item.createdAt).toLocaleDateString(lang === "zh" ? "zh-CN" : "en-US")}
                </p>
                <p className="mt-1 text-sm leading-relaxed text-text-primary">{commentText}</p>
              </li>
            );
          })}
        </ul>

        {user ? (
          <div className="mt-6">
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              maxLength={1000}
              rows={3}
              placeholder={dict.communityUgc.commentPlaceholder}
              className="w-full resize-y rounded-xl border border-border bg-surface px-4 py-3 text-sm text-text-primary placeholder:text-text-secondary focus:outline-none focus:ring-2 focus:ring-brand-primary"
            />
            {rejection && <p className="mt-2 text-sm text-red-600">{rejection}</p>}
            <button
              type="button"
              disabled={submitting || !comment.trim()}
              onClick={submitComment}
              className="mt-3 rounded-full bg-brand-accent px-6 py-2 text-sm font-semibold text-white transition-colors hover:bg-brand-accent/90 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {submitting ? dict.communityUgc.submitting : dict.communityUgc.commentSubmit}
            </button>
          </div>
        ) : (
          <p className="mt-6 text-sm text-text-secondary">
            <Link href="/login" className="text-brand-primary hover:underline">
              {dict.communityUgc.loginToComment}
            </Link>
          </p>
        )}
      </section>

      <footer className="mt-8 flex justify-end">
        {reported ? (
          <span className="text-sm text-text-secondary">{dict.communityUgc.reportDone}</span>
        ) : (
          <button type="button" onClick={report} className="text-sm text-text-secondary hover:text-red-600">
            {dict.communityUgc.report}
          </button>
        )}
      </footer>
    </article>
  );
}
