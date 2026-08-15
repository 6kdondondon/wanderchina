package com.example.myfirstproject.auth;

/** 用户信息响应体（不含密码） */
public record UserResponse(String nickname, String email) {
}
