package com.example.myfirstproject.community;

/** 帖子不存在或已隐藏:404 与 POST_NOT_FOUND */
public class PostNotFoundException extends RuntimeException {

    public PostNotFoundException(Long id) {
        super("帖子不存在或已隐藏: " + id);
    }
}
