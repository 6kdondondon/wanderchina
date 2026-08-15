package com.example.myfirstproject.community;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

import org.springframework.stereotype.Component;

/**
 * 社区操作小时级限流:发帖/评论/举报分别计数,按「用户:动作:小时窗口」隔离。
 * 内存实现,服务重启清零;单实例部署下够用(阶段 5 换 Redis)。
 */
@Component
public class CommunityRateLimiter {

    /** 窗口起始时间戳(该小时) */
    private record Window(long start, int count) {
    }

    private final Map<String, Window> windows = new ConcurrentHashMap<>();

    /** 尝试获取一次配额;true=放行,false=当前小时内已超限 */
    public boolean tryAcquire(String subject, String action, int hourlyLimit) {
        long hour = Instant.now().truncatedTo(ChronoUnit.HOURS).toEpochMilli();
        String key = subject + ":" + action;
        Window window = windows.compute(key, (k, old) -> {
            if (old == null || old.start() != hour) {
                return new Window(hour, 1);
            }
            return new Window(hour, old.count() + 1);
        });
        return window.count() <= hourlyLimit;
    }

    /** 清空全部计数(测试隔离用) */
    public void reset() {
        windows.clear();
    }
}
