package com.example.myfirstproject.content;

/** 统一错误响应体 { code, message }，不暴露堆栈与内部实现细节 */
public record ApiError(String code, String message) {

    public static ApiError of(ErrorCode code, String message) {
        return new ApiError(code.name(), message);
    }
}
