package com.example.myfirstproject.auth;

public class EmailTakenException extends RuntimeException {
    public EmailTakenException() {
        super("邮箱已被注册");
    }
}
