package com.example.myfirstproject.community;

/** 审核判定结果:approved 是否放行;reason 拒绝原因(本地预检为 code,AI 审核为具体原因) */
public record ModerationResult(boolean approved, String reason) {

    static ModerationResult approve() {
        return new ModerationResult(true, "");
    }

    static ModerationResult reject(String reason) {
        return new ModerationResult(false, reason);
    }
}
