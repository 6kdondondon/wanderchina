"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useLanguage } from "@/lib/i18n/language";
import { dictionaries } from "@/lib/i18n/dictionaries";
import { useAuth } from "@/components/auth/auth-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function RegisterPage() {
  const { lang } = useLanguage();
  const dict = dictionaries[lang];
  const router = useRouter();
  const { refresh } = useAuth();

  const [nickname, setNickname] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  function validate(): string | null {
    if (!nickname.trim()) return dict.auth.emptyNickname;
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return dict.auth.invalidEmail;
    if (password.length < 8) return dict.auth.shortPassword;
    return null;
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");

    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }

    setSubmitting(true);

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ nickname: nickname.trim(), email, password }),
      });

      if (!res.ok) {
        const data = await res.json();
        if (data.code === "EMAIL_TAKEN") {
          setError(dict.auth.emailTaken);
        } else if (data.code === "BAD_REQUEST") {
          setError(data.message);
        } else {
          setError(dict.auth.registerFailed);
        }
        return;
      }

      // 注册成功，自动登录
      const loginRes = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ email, password }),
      });

      if (loginRes.ok) {
        await refresh();
        router.push("/");
      } else {
        router.push("/login");
      }
    } catch {
      setError(dict.auth.registerFailed);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="mx-auto flex w-full max-w-md flex-col gap-6 px-4 py-12">
      <h1 className="text-2xl font-bold text-text-primary">{dict.auth.registerTitle}</h1>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div className="flex flex-col gap-1">
          <label htmlFor="nickname" className="text-sm text-text-secondary">
            {dict.auth.nickname}
          </label>
          <Input
            id="nickname"
            type="text"
            value={nickname}
            onChange={(e) => setNickname(e.target.value)}
            required
          />
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="email" className="text-sm text-text-secondary">
            {dict.auth.email}
          </label>
          <Input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="password" className="text-sm text-text-secondary">
            {dict.auth.password}
          </label>
          <Input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            minLength={8}
          />
        </div>

        {error && <p className="text-sm text-red-600">{error}</p>}

        <Button type="submit" disabled={submitting}>
          {dict.auth.register}
        </Button>
      </form>

      <p className="text-sm text-text-secondary">
        {dict.auth.hasAccount}{" "}
        <Link href="/login" className="text-brand-primary hover:underline">
          {dict.auth.login}
        </Link>
      </p>
    </main>
  );
}
