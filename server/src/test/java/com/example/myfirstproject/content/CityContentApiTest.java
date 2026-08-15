package com.example.myfirstproject.content;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;

import java.util.ArrayList;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * 城市内容 REST 端点契约测试（MockMvc + 生产内容目录启动）。
 * 契约来源：city-content spec（hot 降序、limit 宽容处理、列表、详情、404 统一错误体）。
 */
@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class CityContentApiTest {

    @Autowired
    private MockMvc mockMvc;

    private final JsonMapper mapper = new JsonMapper();

    @Test
    void hotDestinationsReturnsSortedLimitedList() throws Exception {
        MvcResult result = mockMvc.perform(get("/api/destinations/hot").param("limit", "8"))
                .andExpect(status().isOk())
                .andReturn();

        JsonNode array = mapper.readTree(result.getResponse().getContentAsString());
        assertThat(array).isNotNull();
        assertThat(array.isArray()).isTrue();
        assertThat(array.size()).isEqualTo(8);

        long previous = Long.MAX_VALUE;
        for (JsonNode item : array) {
            assertThat(item.has("id")).isTrue();
            assertThat(item.has("slug")).isTrue();
            assertThat(item.get("cityName").get("zh").asText()).isNotBlank();
            assertThat(item.get("cityName").get("en").asText()).isNotBlank();
            assertThat(item.get("coverImage").asText()).startsWith("https://images.unsplash.com/");
            long viewCount = item.get("viewCount").asLong();
            assertThat(viewCount).isLessThanOrEqualTo(previous);
            previous = viewCount;
        }
    }

    @Test
    void hotDestinationsDefaultsToEightWhenLimitMissing() throws Exception {
        mockMvc.perform(get("/api/destinations/hot"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(8));
    }

    @Test
    void hotDestinationsReturnsAllWhenLimitExceedsTotal() throws Exception {
        mockMvc.perform(get("/api/destinations/hot").param("limit", "100"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(8));
    }

    @Test
    void hotDestinationsToleratesInvalidLimit() throws Exception {
        mockMvc.perform(get("/api/destinations/hot").param("limit", "abc"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(8));
    }

    @Test
    void citiesListReturnsAllEightCities() throws Exception {
        MvcResult result = mockMvc.perform(get("/api/cities"))
                .andExpect(status().isOk())
                .andReturn();

        JsonNode array = mapper.readTree(result.getResponse().getContentAsString());
        assertThat(array.size()).isEqualTo(8);
        for (JsonNode item : array) {
            assertThat(item.get("slug").asText()).isNotBlank();
            assertThat(item.get("cityName").get("zh").asText()).isNotBlank();
            assertThat(item.get("cityName").get("en").asText()).isNotBlank();
            assertThat(item.get("coverImage").asText()).startsWith("https://images.unsplash.com/");
            assertThat(item.get("description").get("zh").asText()).isNotBlank();
            assertThat(item.get("description").get("en").asText()).isNotBlank();
            assertThat(item.get("viewCount").asLong()).isGreaterThanOrEqualTo(0);
        }
    }

    @Test
    void cityDetailReturnsMetadataWithAttractions() throws Exception {
        MvcResult result = mockMvc.perform(get("/api/cities/beijing"))
                .andExpect(status().isOk())
                .andReturn();

        JsonNode city = mapper.readTree(result.getResponse().getContentAsString());
        assertThat(city.get("slug").asText()).isEqualTo("beijing");
        assertThat(city.get("cityName").get("zh").asText()).isEqualTo("北京");
        assertThat(city.get("cityName").get("en").asText()).isEqualTo("Beijing");
        assertThat(city.get("description").get("en").asText()).isNotBlank();

        JsonNode attractions = city.get("attractions");
        assertThat(attractions.size()).isEqualTo(10);
        for (JsonNode attraction : attractions) {
            assertThat(attraction.get("id").asText()).isNotBlank();
            assertThat(attraction.get("name").get("zh").asText()).isNotBlank();
            assertThat(attraction.get("name").get("en").asText()).isNotBlank();
            assertThat(attraction.get("category").asText()).isNotBlank();
            assertThat(attraction.get("description").get("zh").asText()).isNotBlank();
            assertThat(attraction.get("description").get("en").asText()).isNotBlank();
            assertThat(attraction.get("image").asText()).startsWith("https://images.unsplash.com/");
            // 帖子摘要:双语导语 + 来源(全文经帖子详情接口获取)
            assertThat(attraction.get("post").get("lead").get("zh").asText()).isNotBlank();
            assertThat(attraction.get("post").get("lead").get("en").asText()).isNotBlank();
            assertThat(attraction.get("post").get("sources").size()).isGreaterThanOrEqualTo(1);
        }

        // guide 攻略结构（guide-content-deepening 新增契约）
        JsonNode guide = city.get("guide");
        assertThat(guide).isNotNull();
        assertThat(guide.get("itinerary").isArray()).isTrue();
        List<Integer> durations = new ArrayList<>();
        for (JsonNode planSet : guide.get("itinerary")) {
            durations.add(planSet.get("durationDays").asInt());
            for (JsonNode day : planSet.get("days")) {
                assertThat(day.get("title").get("zh").asText()).isNotBlank();
                assertThat(day.get("title").get("en").asText()).isNotBlank();
                assertThat(day.get("highlights").size()).isGreaterThanOrEqualTo(1);
                assertThat(day.get("note").get("zh").asText()).isNotBlank();
                assertThat(day.get("note").get("en").asText()).isNotBlank();
            }
        }
        assertThat(durations).contains(1, 3);
        for (String section : new String[] { "transport", "practical" }) {
            JsonNode s = guide.get(section);
            assertThat(s).isNotNull();
            assertThat(s.get("title").get("zh").asText()).isNotBlank();
            assertThat(s.get("title").get("en").asText()).isNotBlank();
            assertThat(s.get("items").size()).isGreaterThanOrEqualTo(1);
            for (JsonNode item : s.get("items")) {
                assertThat(item.get("label").get("zh").asText()).isNotBlank();
                assertThat(item.get("label").get("en").asText()).isNotBlank();
                assertThat(item.get("detail").get("zh").asText()).isNotBlank();
                assertThat(item.get("detail").get("en").asText()).isNotBlank();
            }
        }
        JsonNode food = guide.get("food");
        assertThat(food).isNotNull();
        assertThat(food.get("title").get("zh").asText()).isNotBlank();
        assertThat(food.get("title").get("en").asText()).isNotBlank();
        assertThat(food.get("intro").get("zh").asText()).isNotBlank();
        assertThat(food.get("intro").get("en").asText()).isNotBlank();
        assertThat(food.get("mustTry").size()).isGreaterThanOrEqualTo(1);
        for (JsonNode mustTry : food.get("mustTry")) {
            assertThat(mustTry.get("name").get("zh").asText()).isNotBlank();
            assertThat(mustTry.get("name").get("en").asText()).isNotBlank();
            assertThat(mustTry.get("why").get("zh").asText()).isNotBlank();
            assertThat(mustTry.get("why").get("en").asText()).isNotBlank();
        }
    }

    @Test
    void cityDetailUnknownSlugReturns404WithErrorBody() throws Exception {
        mockMvc.perform(get("/api/cities/atlantis"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.code").value("CITY_NOT_FOUND"))
                .andExpect(jsonPath("$.message").isNotEmpty());
    }

    @Test
    void errorBodyDoesNotLeakStackTraces() throws Exception {
        MvcResult result = mockMvc.perform(get("/api/cities/atlantis"))
                .andExpect(status().isNotFound())
                .andReturn();

        String body = result.getResponse().getContentAsString();
        assertThat(body).doesNotContain("Exception", "stackTrace", "at com.example");
    }

    // —— 搜索契约（city-search 新增） ——

    @Test
    void searchReturnsThreeGroups() throws Exception {
        MvcResult result = mockMvc.perform(get("/api/search").param("q", "duck"))
                .andExpect(status().isOk())
                .andReturn();

        JsonNode body = mapper.readTree(result.getResponse().getContentAsString());
        assertThat(body.has("cities")).isTrue();
        assertThat(body.has("attractions")).isTrue();
        assertThat(body.has("guideEntries")).isTrue();
        // 北京烤鸭命中 food 板块
        assertThat(body.get("guideEntries").size()).isGreaterThanOrEqualTo(1);
        JsonNode entry = body.get("guideEntries").get(0);
        assertThat(entry.get("section").asText()).isEqualTo("food");
        assertThat(entry.get("citySlug").asText()).isEqualTo("beijing");
    }

    @Test
    void searchAttractionHitsCarryCityContext() throws Exception {
        MvcResult result = mockMvc.perform(get("/api/search").param("q", "terracotta"))
                .andExpect(status().isOk())
                .andReturn();

        JsonNode body = mapper.readTree(result.getResponse().getContentAsString());
        assertThat(body.get("attractions").size()).isGreaterThanOrEqualTo(1);
        JsonNode hit = body.get("attractions").get(0);
        assertThat(hit.get("citySlug").asText()).isEqualTo("xian");
        assertThat(hit.get("id").asText()).isNotBlank();
        assertThat(hit.get("cityName").get("en").asText()).isEqualTo("Xi'an");
    }

    @Test
    void searchReturnsEmptyGroupsForBlankQuery() throws Exception {
        mockMvc.perform(get("/api/search"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.cities.length()").value(0))
                .andExpect(jsonPath("$.attractions.length()").value(0))
                .andExpect(jsonPath("$.guideEntries.length()").value(0));
    }

    @Test
    void searchEnforcesResultLimits() throws Exception {
        MvcResult result = mockMvc.perform(get("/api/search").param("q", "a"))
                .andExpect(status().isOk())
                .andReturn();

        JsonNode body = mapper.readTree(result.getResponse().getContentAsString());
        assertThat(body.get("cities").size()).isLessThanOrEqualTo(8);
        assertThat(body.get("attractions").size()).isLessThanOrEqualTo(20);
        assertThat(body.get("guideEntries").size()).isLessThanOrEqualTo(20);
    }
}
