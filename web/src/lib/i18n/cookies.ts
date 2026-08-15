/** i18n 服务端安全工具（可在 Server Component 与 Client Component 中导入） */

export type Lang = "zh" | "en";
export const LANG_COOKIE = "lang";
export const LANG_COOKIE_MAX_AGE = 365 * 24 * 60 * 60; // 365 天

/** 无 Cookie 时按 Accept-Language 推断：含 zh* 判定 zh，否则 en；均无则回退 en（海外市场优先） */
export function inferLang(acceptLanguage: string | null | undefined): Lang {
  if (!acceptLanguage) return "en";
  return acceptLanguage.toLowerCase().includes("zh") ? "zh" : "en";
}
