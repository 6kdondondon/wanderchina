package com.example.myfirstproject.security;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * CSRF Origin 校验过滤器契约测试。
 * 契约来源:security-hardening spec(跨站写请求 403、同源放行、只读方法不受影响)。
 */
@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class CsrfOriginFilterTest {

    @Autowired
    private MockMvc mockMvc;

    private static final String EVIL_ORIGIN = "http://evil.example";
    private static final String ALLOWED_ORIGIN = "http://localhost:3000";

    @Test
    void crossOriginWriteRequestReturns403() throws Exception {
        mockMvc.perform(post("/api/auth/login")
                        .header("Origin", EVIL_ORIGIN)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"a@b.c\",\"password\":\"password123\"}"))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.code").value("FORBIDDEN"));
    }

    @Test
    void crossOriginRefererWriteRequestReturns403() throws Exception {
        mockMvc.perform(post("/api/auth/login")
                        .header("Referer", "http://evil.example/page")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"a@b.c\",\"password\":\"password123\"}"))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.code").value("FORBIDDEN"));
    }

    @Test
    void sameOriginWriteRequestPassesCsrfCheck() throws Exception {
        // 通过 CSRF 校验后由认证逻辑返回 401(凭据错误),证明过滤器未拦截
        mockMvc.perform(post("/api/auth/login")
                        .header("Origin", ALLOWED_ORIGIN)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"a@b.c\",\"password\":\"password123\"}"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.code").value("INVALID_CREDENTIALS"));
    }

    @Test
    void writeRequestWithoutOriginOrRefererPasses() throws Exception {
        // 非浏览器客户端(无 Origin/Referer)不拦截,由业务逻辑返回 401
        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"a@b.c\",\"password\":\"password123\"}"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.code").value("INVALID_CREDENTIALS"));
    }

    @Test
    void getRequestWithAnyOriginPasses() throws Exception {
        mockMvc.perform(get("/api/cities").header("Origin", EVIL_ORIGIN))
                .andExpect(status().isOk());
    }
}
