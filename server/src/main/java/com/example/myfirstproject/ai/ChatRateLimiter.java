package com.example.myfirstproject.ai;

import java.time.LocalDate;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

/**
 * 内存问答限流：按「主体类型:主体:日期」计数，自然日切换自动重置；服务重启清零。
 * 游客按 IP、登录用户按 userId 分别应用不同配额。
 */
public class ChatRateLimiter {

    private final Map<String, Integer> counts = new ConcurrentHashMap<>();
    private final int guestDaily;
    private final int userDaily;

    public ChatRateLimiter(int guestDaily, int userDaily) {
        this.guestDaily = guestDaily;
        this.userDaily = userDaily;
    }

    /** 尝试获取一次配额；true=放行，false=当日已超限 */
    public boolean tryAcquire(boolean loggedIn, String subject) {
        String key = (loggedIn ? "u:" : "ip:") + subject + ":" + LocalDate.now();
        int limit = loggedIn ? userDaily : guestDaily;
        int count = counts.merge(key, 1, Integer::sum);
        return count <= limit;
    }

    /** 清空全部计数（测试隔离用） */
    public void reset() {
        counts.clear();
    }
}
