package com.example.myfirstproject.content;

import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

/** ContentService 行为测试（纯单元测试，不依赖 Spring 上下文） */
class ContentServiceTest {

    @Test
    void loadsAllValidCityFiles() {
        ContentService service = new ContentService("content-ok/cities");

        assertThat(service.allCities()).hasSize(2);

        City beijing = service.findBySlug("beijing").orElseThrow();
        assertThat(beijing.cityName().en()).isEqualTo("Beijing");
        assertThat(beijing.attractions()).hasSize(10);
        // 每个景点携带帖子摘要(导语双语 + 来源非空);全文经 postDetail 查询
        for (Attraction attraction : beijing.attractions()) {
            assertThat(attraction.post()).isNotNull();
            assertThat(attraction.post().lead().zh()).isNotBlank();
            assertThat(attraction.post().lead().en()).isNotBlank();
            assertThat(attraction.post().sources()).isNotEmpty();
            AttractionPostDetail detail = service.postDetail("beijing", attraction.id()).orElseThrow();
            assertThat(detail.body().zh()).hasSizeGreaterThanOrEqualTo(3);
            assertThat(detail.body().en()).hasSizeGreaterThanOrEqualTo(3);
            assertThat(detail.practical().zh()).isNotBlank();
            assertThat(detail.practical().en()).isNotBlank();
        }
    }

    @Test
    void failsFastWhenNoContentFiles() {
        assertThatThrownBy(() -> new ContentService("content-empty/cities"))
                .isInstanceOf(IllegalStateException.class)
                .hasMessageContaining("无任何城市");
    }

    @Test
    void failsFastWhenAttractionCountNotTen() {
        assertThatThrownBy(() -> new ContentService("content-bad-count/cities"))
                .isInstanceOf(IllegalStateException.class)
                .hasMessageContaining("景点数量");
    }

    @Test
    void failsFastWithFileNameWhenPostMissing() {
        assertThatThrownBy(() -> new ContentService("content-bad-post/cities"))
                .isInstanceOf(IllegalStateException.class)
                .hasMessageContaining("beijing-10");
    }

    @Test
    void failsFastWhenPostSourcesEmpty() {
        assertThatThrownBy(() -> new ContentService("content-bad-source/cities"))
                .isInstanceOf(IllegalStateException.class)
                .hasMessageContaining("来源");
    }

    @Test
    void failsFastWithFileNameWhenJsonInvalid() {
        assertThatThrownBy(() -> new ContentService("content-bad/cities"))
                .isInstanceOf(IllegalStateException.class)
                .hasMessageContaining("bad.json");
    }

    @Test
    void failsFastWithReasonWhenValidationFails() {
        assertThatThrownBy(() -> new ContentService("content-invalid/cities"))
                .isInstanceOf(IllegalStateException.class)
                .hasMessageContaining("broken-city.json")
                .hasMessageContaining("景点数量");
    }

    @Test
    void hotDestinationsSortsByViewCountDescendingAndSlices() {
        ContentService service = new ContentService("content-ok/cities");

        var hot = service.hotDestinations(1);

        assertThat(hot).hasSize(1);
        assertThat(hot.get(0).slug()).isEqualTo("shanghai");
        assertThat(hot.get(0).cityName().en()).isEqualTo("Shanghai");
        assertThat(hot.get(0).coverImage()).startsWith("https://images.unsplash.com/");
    }

    // —— guide 完整性校验（guide-content-deepening 新增） ——

    @Test
    void loadsValidGuideSections() {
        ContentService service = new ContentService("content-ok/cities");

        City beijing = service.findBySlug("beijing").orElseThrow();
        assertThat(beijing.guide()).isNotNull();
        assertThat(beijing.guide().itinerary()).hasSize(2);
        assertThat(beijing.guide().itinerary())
                .extracting(PlanSet::durationDays)
                .containsExactly(1, 3);
        assertThat(beijing.guide().transport()).isNotNull();
        assertThat(beijing.guide().food()).isNotNull();
        assertThat(beijing.guide().practical()).isNotNull();
    }

    @Test
    void failsFastWhenGuideMissing() {
        assertThatThrownBy(() -> new ContentService("content-no-guide/cities"))
                .isInstanceOf(IllegalStateException.class)
                .hasMessageContaining("guide");
    }

    @Test
    void failsFastWhenGuideSectionMissing() {
        assertThatThrownBy(() -> new ContentService("content-bad-guide/cities"))
                .isInstanceOf(IllegalStateException.class)
                .hasMessageContaining("transport");
    }

    @Test
    void failsFastWhenPlanDaysInvalid() {
        assertThatThrownBy(() -> new ContentService("content-bad-plan/cities"))
                .isInstanceOf(IllegalStateException.class)
                .hasMessageContaining("durationDays");
    }

    @Test
    void failsFastWhenHighlightsEmpty() {
        assertThatThrownBy(() -> new ContentService("content-bad-highlight/cities"))
                .isInstanceOf(IllegalStateException.class)
                .hasMessageContaining("highlights");
    }

    @Test
    void failsFastWhenHighlightNotMatchingAttraction() {
        assertThatThrownBy(() -> new ContentService("content-bad-highlight-mismatch/cities"))
                .isInstanceOf(IllegalStateException.class)
                .hasMessageContaining("景点");
    }

    // —— 搜索（city-search 新增） ——

    @Test
    void searchFindsCitiesInBothLanguages() {
        ContentService service = new ContentService("content-ok/cities");

        assertThat(service.search("北京").cities())
                .extracting(HotDestination::slug)
                .contains("beijing");
        assertThat(service.search("shanghai").cities())
                .extracting(HotDestination::slug)
                .contains("shanghai");
    }

    @Test
    void searchIsCaseInsensitive() {
        ContentService service = new ContentService("content-ok/cities");

        assertThat(service.search("SHANGHAI").cities())
                .extracting(HotDestination::slug)
                .contains("shanghai");
    }

    @Test
    void searchFindsAttractionsWithCityContext() {
        ContentService service = new ContentService("content-ok/cities");

        var result = service.search("museum");
        assertThat(result.attractions()).isNotEmpty();
        AttractionHit hit = result.attractions().get(0);
        assertThat(hit.citySlug()).isEqualTo("shanghai");
        assertThat(hit.name().en()).contains("Museum");
    }

    @Test
    void searchFindsGuideEntriesWithSection() {
        ContentService service = new ContentService("content-ok/cities");

        var result = service.search("duck");
        assertThat(result.guideEntries()).isNotEmpty();
        GuideEntryHit hit = result.guideEntries().get(0);
        assertThat(hit.section()).isEqualTo("food");
        assertThat(hit.citySlug()).isEqualTo("beijing");
        assertThat(hit.label().en()).contains("Duck");
    }

    @Test
    void searchRanksNameMatchesBeforeBodyMatches() {
        ContentService service = new ContentService("content-ok/cities");

        // Yu Garden 名称命中；Summer Palace 仅描述命中（imperial garden）
        var result = service.search("garden");
        assertThat(result.attractions()).isNotEmpty();
        assertThat(result.attractions().get(0).name().en()).isEqualTo("Yu Garden");
    }

    @Test
    void searchReturnsEmptyForBlankQuery() {
        ContentService service = new ContentService("content-ok/cities");

        SearchResult blank = service.search("   ");
        assertThat(blank.cities()).isEmpty();
        assertThat(blank.attractions()).isEmpty();
        assertThat(blank.guideEntries()).isEmpty();
    }
}
