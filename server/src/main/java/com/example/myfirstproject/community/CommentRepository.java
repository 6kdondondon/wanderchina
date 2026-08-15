package com.example.myfirstproject.community;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

/** 评论仓储:按帖子正序(楼层顺序) */
public interface CommentRepository extends JpaRepository<Comment, Long> {

    List<Comment> findByPostOrderByCreatedAtAsc(CommunityPost post);
}
