package com.example.myfirstproject.auth;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpSession;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.example.myfirstproject.user.User;

/** 认证 API：注册/登录/登出/当前用户 */
@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private static final String SESSION_USER_ID = "userId";

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    public UserResponse register(@RequestBody RegisterRequest request) {
        return authService.register(request.nickname(), request.email(), request.password());
    }

    @PostMapping("/login")
    public UserResponse login(@RequestBody LoginRequest request, HttpServletRequest httpRequest) {
        UserResponse user = authService.login(request.email(), request.password());
        User fullUser = authService.findUserByEmail(request.email());
        HttpSession session = httpRequest.getSession(true);
        session.setAttribute(SESSION_USER_ID, fullUser.getId());
        return user;
    }

    @PostMapping("/logout")
    public void logout(HttpServletRequest httpRequest) {
        HttpSession session = httpRequest.getSession(false);
        if (session != null) {
            session.invalidate();
        }
    }

    @GetMapping("/me")
    public UserResponse me(HttpServletRequest httpRequest) {
        Long userId = getLoggedInUserId(httpRequest);
        return authService.me(userId);
    }

    /** 从会话中获取当前用户 ID，未登录抛 UnauthorizedException */
    public static Long getLoggedInUserId(HttpServletRequest httpRequest) {
        HttpSession session = httpRequest.getSession(false);
        if (session == null || session.getAttribute(SESSION_USER_ID) == null) {
            throw new UnauthorizedException();
        }
        return (Long) session.getAttribute(SESSION_USER_ID);
    }
}
