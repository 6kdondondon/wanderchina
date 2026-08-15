package com.example.myfirstproject.community;

import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

/** 静态资源映射:/uploads/** 映射到本地上传目录(单机部署;阶段 5 换 OSS) */
@Configuration
public class UploadWebConfig implements WebMvcConfigurer {

    private final ImageUploadService imageUploadService;

    public UploadWebConfig(ImageUploadService imageUploadService) {
        this.imageUploadService = imageUploadService;
    }

    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        String location = imageUploadService.uploadDir().toUri().toString();
        registry.addResourceHandler("/uploads/**")
                .addResourceLocations(location);
    }
}
