import { describe, expect, it } from "vitest";
import { buildSitemapEntries, cityJsonLd, postJsonLd, siteJsonLd } from "./seo";
import type { CityDetail, AttractionPostDetail } from "@/types/city";

const SLUGS = ["beijing", "shanghai", "xian", "chengdu", "hangzhou", "guilin", "chongqing", "suzhou"];
const ATTRACTIONS: Record<string, string[]> = Object.fromEntries(
  SLUGS.map((slug) => [slug, Array.from({ length: 10 }, (_, i) => `${slug}-${String(i + 1).padStart(2, "0")}`)]),
);

describe("buildSitemapEntries", () => {
  it("includes static pages, 8 city pages and 80 post pages, each with lastModified", () => {
    const entries = buildSitemapEntries(SLUGS, ATTRACTIONS, "https://wanderchina.example");

    const urls = entries.map((e) => e.url);
    expect(urls).toContain("https://wanderchina.example/");
    expect(urls).toContain("https://wanderchina.example/guides");
    expect(urls).toContain("https://wanderchina.example/search");
    expect(urls).toContain("https://wanderchina.example/ai");
    expect(urls).toContain("https://wanderchina.example/community");
    for (const slug of SLUGS) {
      expect(urls).toContain(`https://wanderchina.example/guides/${slug}`);
    }
    for (const slug of SLUGS) {
      for (const id of ATTRACTIONS[slug]) {
        expect(urls).toContain(`https://wanderchina.example/guides/${slug}/${id}`);
      }
    }
    expect(entries.length).toBe(5 + 8 + 80);
    for (const entry of entries) {
      expect(entry.lastModified).toBeInstanceOf(Date);
    }
  });
});

const cityFixture: CityDetail = {
  id: "dest-001",
  slug: "beijing",
  cityName: { zh: "北京", en: "Beijing" },
  coverImage: "https://images.unsplash.com/photo-1?w=1600&q=85",
  description: { zh: "古都。", en: "An ancient capital." },
  viewCount: 128400,
  attractions: [
    {
      id: "beijing-01",
      name: { zh: "故宫", en: "Forbidden City" },
      category: "heritage",
      description: { zh: "皇宫。", en: "The imperial palace." },
      image: "https://images.unsplash.com/photo-2?w=1600&q=85",
      post: { lead: { zh: "导语。", en: "Lead." }, sources: ["https://example.com/"] },
    },
  ],
  guide: {
    itinerary: [],
    transport: { title: { zh: "交通", en: "Transport" }, items: [] },
    food: { title: { zh: "美食", en: "Food" }, intro: { zh: "吃。", en: "Eat." }, mustTry: [] },
    practical: { title: { zh: "实用", en: "Practical" }, items: [] },
  },
};

const postFixture: AttractionPostDetail = {
  lead: { zh: "导语。", en: "Lead." },
  body: { zh: ["一。", "二。", "三。"], en: ["One.", "Two.", "Three."] },
  practical: { zh: "实用。", en: "Practical." },
  sources: ["https://example.com/"],
};

describe("cityJsonLd", () => {
  it("marks the city as TouristDestination with bilingual names", () => {
    const ld = cityJsonLd(cityFixture, "en");
    expect(ld["@type"]).toBe("TouristDestination");
    expect(ld.name).toBe("Beijing");
    expect(ld.alternateName).toContain("北京");
    expect(ld["@type"]).toBeTruthy();
  });

  it("includes attractions as TouristAttraction list", () => {
    const ld = cityJsonLd(cityFixture, "en");
    const includes = ld.includesAttraction as Array<Record<string, unknown>>;
    expect(Array.isArray(includes)).toBe(true);
    const attraction = includes[0];
    expect(attraction["@type"]).toBe("TouristAttraction");
    expect(attraction.name).toBe("Forbidden City");
    expect(String(attraction.url)).toContain("/guides/beijing/beijing-01");
  });
});

describe("postJsonLd", () => {
  it("marks the post as Article with bilingual title and city", () => {
    const ld = postJsonLd(
      { zh: "故宫", en: "Forbidden City" },
      { zh: "北京", en: "Beijing" },
      postFixture,
      "beijing",
      "beijing-01",
      "en",
    );
    expect(ld["@type"]).toBe("Article");
    expect(ld.headline).toBe("Forbidden City");
    expect(ld.alternateName).toContain("故宫");
    expect(ld.about).toContain("Beijing");
    expect(ld.url).toContain("/guides/beijing/beijing-01");
  });
});

describe("siteJsonLd", () => {
  it("marks the site as WebSite with bilingual description", () => {
    const ld = siteJsonLd("en");
    expect(ld["@type"]).toBe("WebSite");
    expect(ld.name).toBeTruthy();
    expect(ld.description).toBeTruthy();
  });
});
