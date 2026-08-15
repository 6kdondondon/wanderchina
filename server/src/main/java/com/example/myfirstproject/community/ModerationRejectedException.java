package com.example.myfirstproject.community;

/** 审核拒绝(本地预检或 AI 审核):422 与 MODERATION_REJECTED */
public class ModerationRejectedException extends RuntimeException {

    public ModerationRejectedException(String reason) {
        super(reason);
    }
}
