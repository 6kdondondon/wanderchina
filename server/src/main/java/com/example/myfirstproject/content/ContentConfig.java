package com.example.myfirstproject.content;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

/** 内容服务装配：生产环境从 classpath 的 content/cities 目录加载 */
@Configuration
public class ContentConfig {

    @Bean
    public ContentService contentService() {
        return new ContentService("content/cities");
    }
}
