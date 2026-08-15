package com.example.myfirstproject.security;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.web.servlet.FilterRegistrationBean;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.Ordered;

/** 安全装配:CSRF Origin 校验过滤器注册(最高优先级,先于业务处理) */
@Configuration
public class SecurityConfig {

    @Bean
    public FilterRegistrationBean<CsrfOriginFilter> csrfOriginFilter(
            @Value("${app.allowed-origins:http://localhost:3000,http://localhost:8080}") String allowedOrigins) {
        FilterRegistrationBean<CsrfOriginFilter> registration =
                new FilterRegistrationBean<>(new CsrfOriginFilter(allowedOrigins));
        registration.setOrder(Ordered.HIGHEST_PRECEDENCE);
        return registration;
    }
}
