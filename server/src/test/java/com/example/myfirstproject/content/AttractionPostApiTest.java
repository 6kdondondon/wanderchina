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

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * 帖子详情 API 契约测试(MockMvc + 生产内容目录)。
 * 契约来源:attraction-posts spec(全文结构、404 统一错误体)。
 */
@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class AttractionPostApiTest {

    @Autowired
    private MockMvc mockMvc;

    private final JsonMapper mapper = new JsonMapper();

    @Test
    void postDetailReturnsFullPost() throws Exception {
        MvcResult result = mockMvc.perform(get("/api/cities/beijing/attractions/beijing-01"))
                .andExpect(status().isOk())
                .andReturn();

        JsonNode post = mapper.readTree(result.getResponse().getContentAsString());
        assertThat(post.get("lead").get("zh").asText()).isNotBlank();
        assertThat(post.get("lead").get("en").asText()).isNotBlank();
        // 正文段落数组 ≥3 段
        assertThat(post.get("body").get("zh").isArray()).isTrue();
        assertThat(post.get("body").get("zh").size()).isGreaterThanOrEqualTo(3);
        assertThat(post.get("body").get("en").size()).isGreaterThanOrEqualTo(3);
        // 实用信息双语非空
        assertThat(post.get("practical").get("zh").asText()).isNotBlank();
        assertThat(post.get("practical").get("en").asText()).isNotBlank();
        // 来源列表非空且为 http(s) URL
        assertThat(post.get("sources").size()).isGreaterThanOrEqualTo(1);
        assertThat(post.get("sources").get(0).asText()).startsWith("http");
    }

    @Test
    void postDetailUnknownCityReturns404() throws Exception {
        mockMvc.perform(get("/api/cities/atlantis/attractions/beijing-01"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.code").value("CITY_NOT_FOUND"));
    }

    @Test
    void postDetailUnknownAttractionReturns404() throws Exception {
        mockMvc.perform(get("/api/cities/beijing/attractions/nonexistent"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.code").value("CITY_NOT_FOUND"));
    }
}
