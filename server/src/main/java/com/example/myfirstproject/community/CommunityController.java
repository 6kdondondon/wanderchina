package com.example.myfirstproject.community;

import java.util.List;

import jakarta.servlet.http.HttpServletRequest;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.example.myfirstproject.auth.AuthController;
import com.example.myfirstproject.community.CommunityDtos.CommentResponse;
import com.example.myfirstproject.community.CommunityDtos.CreateCommentRequest;
import com.example.myfirstproject.community.CommunityDtos.CreatePostRequest;
import com.example.myfirstproject.community.CommunityDtos.PostDetailResponse;
import com.example.myfirstproject.community.CommunityDtos.PostSummaryResponse;
import com.example.myfirstproject.community.CommunityDtos.ReportRequest;

/**
 * 社区 API:发帖(先审后发)、列表、详情、评论、举报。
 * 发帖/评论/举报需登录;列表与详情公开。
 */
@RestController
@RequestMapping("/api/community")
public class CommunityController {

    private final CommunityService communityService;
    private final ImageUploadService imageUploadService;

    public CommunityController(CommunityService communityService, ImageUploadService imageUploadService) {
        this.communityService = communityService;
        this.imageUploadService = imageUploadService;
    }

    @PostMapping("/posts")
    @ResponseStatus(HttpStatus.CREATED)
    public PostSummaryResponse createPost(@RequestBody CreatePostRequest request, HttpServletRequest httpRequest) {
        Long userId = AuthController.getLoggedInUserId(httpRequest);
        return communityService.createPost(userId, request);
    }

    @GetMapping("/posts")
    public List<PostSummaryResponse> listPosts(@RequestParam(name = "city", required = false) String city,
            @RequestParam(name = "tag", required = false) String tag) {
        return communityService.listPosts(city, tag);
    }

    @GetMapping("/posts/{id}")
    public PostDetailResponse postDetail(@PathVariable Long id) {
        return communityService.postDetail(id);
    }

    @PostMapping("/posts/{id}/comments")
    @ResponseStatus(HttpStatus.CREATED)
    public CommentResponse addComment(@PathVariable Long id, @RequestBody CreateCommentRequest request,
            HttpServletRequest httpRequest) {
        Long userId = AuthController.getLoggedInUserId(httpRequest);
        return communityService.addComment(userId, id, request);
    }

    @PostMapping("/posts/{id}/report")
    public void report(@PathVariable Long id, @RequestBody ReportRequest request,
            HttpServletRequest httpRequest) {
        Long userId = AuthController.getLoggedInUserId(httpRequest);
        communityService.report(userId, id, request.reason());
    }

    /** 帖子插图上传:登录用户,≤2MB,jpg/png/webp;返回站内 URL */
    @PostMapping("/images")
    @ResponseStatus(HttpStatus.CREATED)
    public java.util.Map<String, String> uploadImage(
            @org.springframework.web.bind.annotation.RequestParam("file") org.springframework.web.multipart.MultipartFile file,
            HttpServletRequest httpRequest) {
        Long userId = AuthController.getLoggedInUserId(httpRequest);
        String url = imageUploadService.store(userId, file);
        return java.util.Map.of("url", url);
    }
}
