package com.example.myfirstproject.auth;

public class InvalidCredentialsException extends RuntimeException {
    public InvalidCredentialsException() {
        super("凭据错误");
    }
}
