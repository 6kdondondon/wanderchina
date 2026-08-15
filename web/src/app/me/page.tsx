"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { useLanguage } from "@/lib/i18n/language";
import { dictionaries } from "@/lib/i18n/dictionaries";
import { useAuth } from "@/components/auth/auth-provider";

interface CityFavorite {
  slug: string;
  cityName: { zh: string; en: string };
  coverImage: string;
}

interface AttractionFavorite {
  id: string;
  name: { zh: string; en: string };
  image: string;
  citySlug: string;
  cityName: { zh: string; en: string };
}

interface FavoritesData {
  cities: CityFavorite[];
  attractions: AttractionFavorite[];
}

export default function ProfilePage() {
  const { lang } = useLanguage();
  const dict = dictionaries[lang];
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [favorites, setFavorites] = useState<FavoritesData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.push("/login");
      return;
    }
    fetch("/api/favorites", { credentials: "include" })
      .then((res) => {
        if (res.status === 401) {
          router.push("/login");
          return null;
        }
        return res.json();
      })
      .then((data) => {
        if (data) setFavorites(data);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [user, authLoading, router]);

  if (authLoading || !user) {
    return (
      <main className="mx-auto max-w-4xl px-4 py-12">
        <p className="text-center text-text-secondary">{dict.auth.loginRequired}</p>
      </main>
    );
  }

  if (loading) {
    return (
      <main className="mx-auto max-w-4xl px-4 py-12">
        <h1 className="mb-6 text-2xl font-bold text-text-primary">{dict.auth.profile}</h1>
        <p className="text-text-secondary">Loading…</p>
      </main>
    );
  }

  const isEmpty = favorites && favorites.cities.length === 0 && favorites.attractions.length === 0;

  return (
    <main className="mx-auto max-w-4xl px-4 py-12">
      <h1 className="mb-2 text-2xl font-bold text-text-primary">{dict.auth.profile}</h1>
      <p className="mb-8 text-sm text-text-secondary">
        {user.nickname} · {user.email}
      </p>

      {isEmpty && (
        <p className="py-8 text-center text-text-secondary">{dict.auth.noFavorites}</p>
      )}

      {favorites && favorites.cities.length > 0 && (
        <section className="mb-10">
          <h2 className="mb-4 text-lg font-semibold text-text-primary">
            {dict.auth.favoriteCities}
          </h2>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-6">
            {favorites.cities.map((city) => (
              <Link
                key={city.slug}
                href={`/guides/${city.slug}`}
                className="group block overflow-hidden rounded-2xl bg-surface shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
              >
                <div className="relative aspect-[4/3] w-full bg-brand-soft">
                  <Image
                    src={city.coverImage}
                    alt={city.cityName[lang]}
                    fill
                    sizes="(max-width: 640px) 50vw, 25vw"
                    className="object-cover"
                  />
                </div>
                <div className="p-3">
                  <p className="text-sm font-medium text-text-primary">{city.cityName[lang]}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {favorites && favorites.attractions.length > 0 && (
        <section>
          <h2 className="mb-4 text-lg font-semibold text-text-primary">
            {dict.auth.favoriteAttractions}
          </h2>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-6">
            {favorites.attractions.map((att) => (
              <Link
                key={`${att.citySlug}-${att.id}`}
                href={`/guides/${att.citySlug}#attraction-${att.id}`}
                className="group block overflow-hidden rounded-2xl bg-surface shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
              >
                <div className="relative aspect-[4/3] w-full bg-brand-soft">
                  <Image
                    src={att.image}
                    alt={att.name[lang]}
                    fill
                    sizes="(max-width: 640px) 50vw, 25vw"
                    className="object-cover"
                  />
                </div>
                <div className="p-3">
                  <p className="text-sm font-medium text-text-primary">{att.name[lang]}</p>
                  <p className="text-xs text-text-secondary">{att.cityName[lang]}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
