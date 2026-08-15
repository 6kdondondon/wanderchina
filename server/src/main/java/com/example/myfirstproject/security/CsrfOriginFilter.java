package com.example.myfirstproject.security;

import java.io.IOException;
import java.net.URI;
import java.util.Locale;
import java.util.Set;
import java.util.stream.Collectors;
import java.util.stream.Stream;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import org.springframework.web.filter.OncePerRequestFilter;

/**
 * CSRF 防护(轻量 Origin/Referer 校验):
 * 非安全方法(GET/HEAD/OPTIONS 之外)携带 Origin 头时必须精确匹配白名单;
 * 无 Origin 时 Referer 的 host 必须匹配白名单 host;两者皆无视为非浏览器客户端放行。
 * 拒绝返回 403 + 统一错误体 {code: FORBIDDEN}。
 */
public class CsrfOriginFilter extends OncePerRequestFilter {

    private static final Set<String> SAFE_METHODS = Set.of("GET", "HEAD", "OPTIONS");

    private final Set<String> allowedOrigins;
    private final Set<String> allowedHosts;

    public CsrfOriginFilter(String allowedOriginsCsv) {
        this.allowedOrigins = parseOrigins(allowedOriginsCsv).collect(Collectors.toUnmodifiableSet());
        this.allowedHosts = parseOrigins(allowedOriginsCsv)
                .map(CsrfOriginFilter::hostOf)
                .filter(host -> host != null)
                .collect(Collectors.toUnmodifiableSet());
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response,
            FilterChain filterChain) throws ServletException, IOException {
        if (SAFE_METHODS.contains(request.getMethod())) {
            filterChain.doFilter(request, response);
            return;
        }
        String origin = request.getHeader("Origin");
        if (origin != null) {
            if (!allowedOrigins.contains(normalize(origin))) {
                reject(response);
                return;
            }
            filterChain.doFilter(request, response);
            return;
        }
        String referer = request.getHeader("Referer");
        if (referer != null) {
            String host = hostOf(referer);
            if (host == null || !allowedHosts.contains(host)) {
                reject(response);
                return;
            }
        }
        filterChain.doFilter(request, response);
    }

    /** 拒绝:403 + 统一错误体,不暴露内部信息 */
    private void reject(HttpServletResponse response) throws IOException {
        response.setStatus(HttpServletResponse.SC_FORBIDDEN);
        response.setContentType("application/json");
        response.setCharacterEncoding("UTF-8");
        response.getWriter().write("{\"code\":\"FORBIDDEN\",\"message\":\"跨站请求被拒绝\"}");
    }

    /** 白名单解析:逗号分隔的 origin 列表,逐项 trim + 小写化 + 去尾部斜杠 */
    private static Stream<String> parseOrigins(String csv) {
        return Stream.of(csv.split(","))
                .map(String::trim)
                .filter(s -> !s.isEmpty())
                .map(CsrfOriginFilter::normalize);
    }

    private static String normalize(String origin) {
        String lower = origin.toLowerCase(Locale.ROOT);
        return lower.endsWith("/") ? lower.substring(0, lower.length() - 1) : lower;
    }

    /** 提取 URI 的 host;非法 URI 返回 null */
    private static String hostOf(String url) {
        try {
            String host = URI.create(url).getHost();
            return host == null ? null : host.toLowerCase(Locale.ROOT);
        } catch (IllegalArgumentException e) {
            return null;
        }
    }
}
