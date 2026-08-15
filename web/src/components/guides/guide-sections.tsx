import { dictionaries } from "@/lib/i18n/dictionaries";
import type { Lang } from "@/lib/i18n/cookies";
import type { Guide } from "@/types/city";

/**
 * 攻略四板块区块（服务端组件）：按「行程 → 交通 → 美食 → 实用信息」固定顺序渲染，
 * 板块标题与正文按当前语言显示，无需额外数据请求。
 */
export function GuideSections({ guide, lang }: { guide: Guide; lang: Lang }) {
  const dict = dictionaries[lang];

  return (
    <div className="space-y-10 lg:space-y-14">
      {/* 行程建议 */}
      <section id="guide-itinerary" aria-labelledby="itinerary-title">
        <h2 id="itinerary-title" className="mb-6 text-2xl font-bold text-text-primary lg:text-3xl">
          {dict.guides.itineraryTitle}
        </h2>
        <div className="space-y-6">
          {guide.itinerary.map((planSet) => (
            <div key={planSet.durationDays}>
              <h3 className="mb-4 text-lg font-semibold text-brand-primary">
                {planSet.durationDays === 1 ? dict.guides.oneDayPlan : dict.guides.threeDayPlan}
              </h3>
              <ol className="space-y-4">
                {planSet.days.map((day) => (
                  <li
                    key={day.day}
                    className="rounded-2xl border border-border bg-surface p-5 shadow-sm"
                  >
                    <h4 className="text-base font-semibold text-text-primary">
                      {dict.guides.dayLabel(day.day)} · {day.title[lang]}
                    </h4>
                    <p className="mt-2 text-sm leading-relaxed text-text-secondary">{day.note[lang]}</p>
                    <ul className="mt-3 flex flex-wrap gap-2" aria-label="highlights">
                      {day.highlights.map((highlight) => (
                        <li
                          key={highlight}
                          className="rounded-full bg-brand-soft px-3 py-1 text-xs font-medium text-brand-primary"
                        >
                          {highlight}
                        </li>
                      ))}
                    </ul>
                  </li>
                ))}
              </ol>
            </div>
          ))}
        </div>
      </section>

      {/* 交通指南 */}
      <section id="guide-transport" aria-labelledby="transport-title">
        <h2 id="transport-title" className="mb-6 text-2xl font-bold text-text-primary lg:text-3xl">
          {dict.guides.transportTitle}
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {guide.transport.items.map((item) => (
            <div key={item.label.en} className="rounded-2xl border border-border bg-surface p-5 shadow-sm">
              <h3 className="text-base font-semibold text-text-primary">{item.label[lang]}</h3>
              <p className="mt-2 text-sm leading-relaxed text-text-secondary">{item.detail[lang]}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 美食清单 */}
      <section id="guide-food" aria-labelledby="food-title">
        <h2 id="food-title" className="mb-6 text-2xl font-bold text-text-primary lg:text-3xl">
          {dict.guides.foodTitle}
        </h2>
        <p className="mb-6 max-w-3xl text-sm leading-relaxed text-text-secondary">
          {guide.food.intro[lang]}
        </p>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {guide.food.mustTry.map((item) => (
            <div key={item.name.en} className="rounded-2xl border border-border bg-surface p-5 shadow-sm">
              <h3 className="text-base font-semibold text-text-primary">{item.name[lang]}</h3>
              <p className="mt-2 text-sm leading-relaxed text-text-secondary">{item.why[lang]}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 实用信息 */}
      <section id="guide-practical" aria-labelledby="practical-title">
        <h2 id="practical-title" className="mb-6 text-2xl font-bold text-text-primary lg:text-3xl">
          {dict.guides.practicalTitle}
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {guide.practical.items.map((item) => (
            <div key={item.label.en} className="rounded-2xl border border-border bg-surface p-5 shadow-sm">
              <h3 className="text-base font-semibold text-text-primary">{item.label[lang]}</h3>
              <p className="mt-2 text-sm leading-relaxed text-text-secondary">{item.detail[lang]}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
