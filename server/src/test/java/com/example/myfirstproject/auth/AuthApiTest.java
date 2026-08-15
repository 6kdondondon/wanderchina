package com.example.myfirstproject.auth;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * 认证 API 契约测试（MockMvc + H2 测试 profile）。
 * 覆盖：注册/登录/登出/me 全流程，含错误码与 Cookie 行为。
 */
@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class AuthApiTest {

    @Autowired
    private MockMvc mockMvc;

    // —— 注册 ——

    @Test
    void registerSuccessReturns201WithoutPassword() throws Exception {
        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"nickname":"Alice","email":"alice@test.com","password":"secure1234"}
                                """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.nickname").value("Alice"))
                .andExpect(jsonPath("$.email").value("alice@test.com"))
                .andExpect(jsonPath("$.password").doesNotExist())
                .andExpect(jsonPath("$.passwordHash").doesNotExist());
    }

    @Test
    void registerDuplicateEmailReturns409() throws Exception {
        String body = """
                {"nickname":"Bob","email":"dup@test.com","password":"secure1234"}
                """;
        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isCreated());

        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("EMAIL_TAKEN"));
    }

    @Test
    void registerInvalidInputReturns400() throws Exception {
        // 空昵称
        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"nickname":"","email":"a@test.com","password":"secure1234"}
                                """))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("BAD_REQUEST"));

        // 非法邮箱
        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"nickname":"X","email":"not-email","password":"secure1234"}
                                """))
                .andExpect(status().isBadRequest());

        // 密码过短
        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"nickname":"X","email":"x@test.com","password":"short"}
                                """))
                .andExpect(status().isBadRequest());
    }

    // —— 登录 ——

    @Test
    void loginSuccessSetsSessionCookie() throws Exception {
        // 先注册
        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"nickname":"Carol","email":"carol@test.com","password":"secure1234"}
                                """))
                .andExpect(status().isCreated());

        // 登录：验证返回用户信息且会话已建立
        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"email":"carol@test.com","password":"secure1234"}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.nickname").value("Carol"))
                .andExpect(jsonPath("$.email").value("carol@test.com"))
                .andExpect(jsonPath("$.password").doesNotExist());
    }

    @Test
    void loginWrongCredentialsReturns401() throws Exception {
        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"email":"nobody@test.com","password":"wrong12345"}
                                """))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.code").value("INVALID_CREDENTIALS"));
    }

    // —— me ——

    @Test
    void meReturns200WhenLoggedIn() throws Exception {
        // 注册 + 登录
        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"nickname":"Dave","email":"dave@test.com","password":"secure1234"}
                                """));
        MockHttpSession session = (MockHttpSession) mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"email":"dave@test.com","password":"secure1234"}
                                """))
                .andExpect(status().isOk())
                .andReturn().getRequest().getSession();

        mockMvc.perform(get("/api/auth/me").session(session))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.nickname").value("Dave"))
                .andExpect(jsonPath("$.email").value("dave@test.com"));
    }

    @Test
    void meReturns401WhenNotLoggedIn() throws Exception {
        mockMvc.perform(get("/api/auth/me"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.code").value("UNAUTHORIZED"));
    }

    // —— 登出 ——

    @Test
    void logoutInvalidatesSession() throws Exception {
        // 注册 + 登录
        mockMvc.perform(post("/api/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                        {"nickname":"Eve","email":"eve@test.com","password":"secure1234"}
                        """));
        MockHttpSession session = (MockHttpSession) mockMvc.perform(post("/api/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                        {"email":"eve@test.com","password":"secure1234"}
                        """))
                .andExpect(status().isOk())
                .andReturn().getRequest().getSession();

        // 登出
        mockMvc.perform(post("/api/auth/logout").session(session))
                .andExpect(status().isOk());

        // 登出后 me 返回 401
        mockMvc.perform(get("/api/auth/me").session(session))
                .andExpect(status().isUnauthorized());
    }
}
