package com.example.myfirstproject.favorite;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * 收藏 API 契约测试（MockMvc + H2 测试 profile）。
 * 覆盖：城市/景点收藏与取消、幂等、404、未登录 401、列表分组元数据。
 */
@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class FavoritesApiTest {

    @Autowired
    private MockMvc mockMvc;

    private final JsonMapper mapper = new JsonMapper();

    // —— 辅助：注册 + 登录获取会话 ——

    private MockHttpSession loginSession(String nickname, String email) throws Exception {
        mockMvc.perform(post("/api/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                        {"nickname":"%s","email":"%s","password":"secure1234"}
                        """.formatted(nickname, email)));
        return (MockHttpSession) mockMvc.perform(post("/api/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                        {"email":"%s","password":"secure1234"}
                        """.formatted(email)))
                .andExpect(status().isOk())
                .andReturn().getRequest().getSession();
    }

    private static org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder post(String url) {
        return org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post(url);
    }

    // —— 未登录 401 ——

    @Test
    void favoriteCityWithoutLoginReturns401() throws Exception {
        mockMvc.perform(put("/api/favorites/cities/beijing"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.code").value("UNAUTHORIZED"));
    }

    @Test
    void favoritesListWithoutLoginReturns401() throws Exception {
        mockMvc.perform(get("/api/favorites"))
                .andExpect(status().isUnauthorized());
    }

    // —— 城市收藏 ——

    @Test
    void favoriteCityReturns201() throws Exception {
        MockHttpSession session = loginSession("FavCity", "favcity@test.com");

        mockMvc.perform(put("/api/favorites/cities/beijing").session(session))
                .andExpect(status().isCreated());
    }

    @Test
    void favoriteCityIdempotent() throws Exception {
        MockHttpSession session = loginSession("FavCity2", "favcity2@test.com");

        mockMvc.perform(put("/api/favorites/cities/beijing").session(session))
                .andExpect(status().isCreated());
        // 重复收藏不报错
        mockMvc.perform(put("/api/favorites/cities/beijing").session(session))
                .andExpect(status().isCreated());
    }

    @Test
    void unfavoriteCityReturns204() throws Exception {
        MockHttpSession session = loginSession("FavCity3", "favcity3@test.com");

        mockMvc.perform(put("/api/favorites/cities/beijing").session(session));
        mockMvc.perform(delete("/api/favorites/cities/beijing").session(session))
                .andExpect(status().isNoContent());
    }

    @Test
    void unfavoriteCityNotFavoritedReturns204() throws Exception {
        MockHttpSession session = loginSession("FavCity4", "favcity4@test.com");

        // 未收藏时删除也不报错
        mockMvc.perform(delete("/api/favorites/cities/beijing").session(session))
                .andExpect(status().isNoContent());
    }

    @Test
    void favoriteUnknownCityReturns404() throws Exception {
        MockHttpSession session = loginSession("FavCity5", "favcity5@test.com");

        mockMvc.perform(put("/api/favorites/cities/atlantis").session(session))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.code").value("CITY_NOT_FOUND"));
    }

    // —— 景点收藏 ——

    @Test
    void favoriteAttractionReturns201() throws Exception {
        MockHttpSession session = loginSession("FavAtt", "favatt@test.com");

        mockMvc.perform(put("/api/favorites/attractions/beijing/beijing-01").session(session))
                .andExpect(status().isCreated());
    }

    @Test
    void favoriteUnknownAttractionReturns404() throws Exception {
        MockHttpSession session = loginSession("FavAtt2", "favatt2@test.com");

        mockMvc.perform(put("/api/favorites/attractions/beijing/nonexistent").session(session))
                .andExpect(status().isNotFound());
    }

    @Test
    void favoriteAttractionUnknownCityReturns404() throws Exception {
        MockHttpSession session = loginSession("FavAtt3", "favatt3@test.com");

        mockMvc.perform(put("/api/favorites/attractions/atlantis/beijing-01").session(session))
                .andExpect(status().isNotFound());
    }

    // —— 收藏列表 ——

    @Test
    void favoritesListReturnsGroupedMetadata() throws Exception {
        MockHttpSession session = loginSession("FavList", "favlist@test.com");

        // 收藏一个城市和一个景点
        mockMvc.perform(put("/api/favorites/cities/shanghai").session(session))
                .andExpect(status().isCreated());
        mockMvc.perform(put("/api/favorites/attractions/beijing/beijing-01").session(session))
                .andExpect(status().isCreated());

        MvcResult result = mockMvc.perform(get("/api/favorites").session(session))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.cities").isArray())
                .andExpect(jsonPath("$.attractions").isArray())
                .andReturn();

        JsonNode body = mapper.readTree(result.getResponse().getContentAsString());
        // 城市收藏含 slug、双语名、coverImage
        JsonNode cities = body.get("cities");
        assertThat(cities.size()).isEqualTo(1);
        assertThat(cities.get(0).get("slug").asText()).isEqualTo("shanghai");
        assertThat(cities.get(0).get("cityName").get("zh").asText()).isNotBlank();
        assertThat(cities.get(0).get("coverImage").asText()).startsWith("https://");

        // 景点收藏含 id、双语名、image、citySlug
        JsonNode attractions = body.get("attractions");
        assertThat(attractions.size()).isEqualTo(1);
        assertThat(attractions.get(0).get("id").asText()).isEqualTo("beijing-01");
        assertThat(attractions.get(0).get("citySlug").asText()).isEqualTo("beijing");
        assertThat(attractions.get(0).get("name").get("zh").asText()).isNotBlank();
    }

    @Test
    void emptyFavoritesReturnsEmptyArrays() throws Exception {
        MockHttpSession session = loginSession("FavEmpty", "favempty@test.com");

        mockMvc.perform(get("/api/favorites").session(session))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.cities.length()").value(0))
                .andExpect(jsonPath("$.attractions.length()").value(0));
    }
}
