package com.example.myfirstproject.content;

import com.example.myfirstproject.ai.AiTimeoutException;
import com.example.myfirstproject.ai.AiUnavailableException;
import com.example.myfirstproject.ai.RateLimitedException;
import com.example.myfirstproject.auth.EmailTakenException;
import com.example.myfirstproject.auth.InvalidCredentialsException;
import com.example.myfirstproject.auth.UnauthorizedException;
import com.example.myfirstproject.community.ModerationRejectedException;
import com.example.myfirstproject.community.PostNotFoundException;
import com.example.myfirstproject.favorite.AttractionNotFoundException;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.servlet.NoHandlerFoundException;

/** 统一错误处理：404 / 5xx 同构为 { code, message } 错误体，不暴露内部信息 */
@RestControllerAdvice
public class GlobalExceptionHandler {

    private static final Logger log = LoggerFactory.getLogger(GlobalExceptionHandler.class);

    @ExceptionHandler(CityNotFoundException.class)
    public ResponseEntity<ApiError> handleCityNotFound(CityNotFoundException e) {
        return ResponseEntity.status(HttpStatus.NOT_FOUND)
                .body(ApiError.of(ErrorCode.CITY_NOT_FOUND, "城市未收录: " + e.slug()));
    }

    @ExceptionHandler(AttractionNotFoundException.class)
    public ResponseEntity<ApiError> handleAttractionNotFound(AttractionNotFoundException e) {
        return ResponseEntity.status(HttpStatus.NOT_FOUND)
                .body(ApiError.of(ErrorCode.NOT_FOUND, e.getMessage()));
    }

    /** 未匹配路由（throw-exception-if-no-handler-found 抛 NoHandlerFoundException，含其子类） */
    @ExceptionHandler(NoHandlerFoundException.class)
    public ResponseEntity<ApiError> handleNoHandler(NoHandlerFoundException e) {
        return ResponseEntity.status(HttpStatus.NOT_FOUND)
                .body(ApiError.of(ErrorCode.NOT_FOUND, "资源不存在"));
    }

    @ExceptionHandler(EmailTakenException.class)
    public ResponseEntity<ApiError> handleEmailTaken(EmailTakenException e) {
        return ResponseEntity.status(HttpStatus.CONFLICT)
                .body(ApiError.of(ErrorCode.EMAIL_TAKEN, e.getMessage()));
    }

    @ExceptionHandler(InvalidCredentialsException.class)
    public ResponseEntity<ApiError> handleInvalidCredentials(InvalidCredentialsException e) {
        return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                .body(ApiError.of(ErrorCode.INVALID_CREDENTIALS, e.getMessage()));
    }

    @ExceptionHandler(UnauthorizedException.class)
    public ResponseEntity<ApiError> handleUnauthorized(UnauthorizedException e) {
        return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                .body(ApiError.of(ErrorCode.UNAUTHORIZED, e.getMessage()));
    }

    @ExceptionHandler(IllegalArgumentException.class)
    public ResponseEntity<ApiError> handleBadRequest(IllegalArgumentException e) {
        return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                .body(ApiError.of(ErrorCode.BAD_REQUEST, e.getMessage()));
    }

    @ExceptionHandler(RateLimitedException.class)
    @ResponseStatus(HttpStatus.TOO_MANY_REQUESTS)
    public ApiError handleRateLimited(RateLimitedException e) {
        return ApiError.of(ErrorCode.RATE_LIMITED, e.getMessage());
    }

    @ExceptionHandler(AiUnavailableException.class)
    @ResponseStatus(HttpStatus.SERVICE_UNAVAILABLE)
    public ApiError handleAiUnavailable(AiUnavailableException e) {
        return ApiError.of(ErrorCode.AI_UNAVAILABLE, "AI 服务暂不可用");
    }

    @ExceptionHandler(AiTimeoutException.class)
    @ResponseStatus(HttpStatus.GATEWAY_TIMEOUT)
    public ApiError handleAiTimeout(AiTimeoutException e) {
        return ApiError.of(ErrorCode.AI_TIMEOUT, "AI 响应超时");
    }

    @ExceptionHandler(ModerationRejectedException.class)
    public ResponseEntity<ApiError> handleModerationRejected(ModerationRejectedException e) {
        return ResponseEntity.status(HttpStatus.UNPROCESSABLE_ENTITY)
                .body(ApiError.of(ErrorCode.MODERATION_REJECTED, e.getMessage()));
    }

    @ExceptionHandler(PostNotFoundException.class)
    public ResponseEntity<ApiError> handlePostNotFound(PostNotFoundException e) {
        return ResponseEntity.status(HttpStatus.NOT_FOUND)
                .body(ApiError.of(ErrorCode.POST_NOT_FOUND, e.getMessage()));
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<ApiError> handleGeneric(Exception e) {
        log.error("未处理异常", e);
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(ApiError.of(ErrorCode.INTERNAL_ERROR, "服务器内部错误"));
    }
}
