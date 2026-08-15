package com.example.myfirstproject.auth;

/** 注册请求体 */
public record RegisterRequest(String nickname, String email, String password) {
}
