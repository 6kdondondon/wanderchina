package com.example.myfirstproject.auth;

public class UnauthorizedException extends RuntimeException {
    public UnauthorizedException() {
        super("\u672a\u767b\u5f55");
    }

    public UnauthorizedException(String message) {
        super(message);
    }
}
