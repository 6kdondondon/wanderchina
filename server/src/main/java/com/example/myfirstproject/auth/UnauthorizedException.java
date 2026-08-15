package com.example.myfirstproject.auth;

public class UnauthorizedException extends RuntimeException {
    public UnauthorizedException() {
        super("未登录");
    }
}
