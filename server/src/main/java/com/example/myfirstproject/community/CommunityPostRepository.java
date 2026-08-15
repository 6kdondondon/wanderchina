package com.example.myfirstproject.community;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

/** 社区帖子仓储:时间倒序、状态过滤、话题筛选 */
public interface CommunityPostRepository extends JpaRepository<CommunityPost, Long> {

    List<CommunityPost> findByStatusOrderByCreatedAtDesc(CommunityPost.Status status);

    List<CommunityPost> findByStatusAndCityTopicOrderByCreatedAtDesc(CommunityPost.Status status, String cityTopic);

    /** 标签精确匹配(tags 字段以逗号包裹存储,查询用 ",tag," 避免部分匹配) */
    List<CommunityPost> findByStatusAndTagsContainingOrderByCreatedAtDesc(CommunityPost.Status status, String tag);
}
