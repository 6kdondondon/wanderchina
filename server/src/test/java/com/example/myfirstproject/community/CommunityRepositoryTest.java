package com.example.myfirstproject.community;

import java.time.Instant;
import java.util.List;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.transaction.annotation.Transactional;

import com.example.myfirstproject.user.User;
import com.example.myfirstproject.user.UserRepository;

import static org.assertj.core.api.Assertions.assertThat;

/**
 * 社区仓储契约测试(H2 测试 profile)。
 * 契约来源:community-ugc spec(列表时间倒序、status 过滤、city 筛选;评论按帖子正序)。
 */
@SpringBootTest
@ActiveProfiles("test")
@Transactional
class CommunityRepositoryTest {

    @Autowired
    private CommunityPostRepository postRepository;

    @Autowired
    private CommentRepository commentRepository;

    @Autowired
    private UserRepository userRepository;

    private User author() {
        return userRepository.save(new User("author", "author@test.com", "hash"));
    }

    @Test
    void postsSortedByCreatedAtDescAndFilteredByStatus() {
        User author = author();
        CommunityPost older = postRepository.save(
                new CommunityPost(author, "Older", "content", "beijing", Instant.now().minusSeconds(60)));
        CommunityPost newer = postRepository.save(
                new CommunityPost(author, "Newer", "content", "beijing", Instant.now()));
        CommunityPost hidden = postRepository.save(
                new CommunityPost(author, "Hidden", "content", null, Instant.now().plusSeconds(10)));
        hidden.hide("spam");

        List<CommunityPost> published = postRepository.findByStatusOrderByCreatedAtDesc(CommunityPost.Status.PUBLISHED);

        assertThat(published).containsExactly(newer, older);
        assertThat(published).doesNotContain(hidden);
    }

    @Test
    void postsFilteredByCityTopic() {
        User author = author();
        postRepository.save(new CommunityPost(author, "Beijing post", "c", "beijing", Instant.now()));
        postRepository.save(new CommunityPost(author, "Shanghai post", "c", "shanghai", Instant.now()));

        List<CommunityPost> beijing = postRepository
                .findByStatusAndCityTopicOrderByCreatedAtDesc(CommunityPost.Status.PUBLISHED, "beijing");

        assertThat(beijing).hasSize(1);
        assertThat(beijing.get(0).getTitle()).isEqualTo("Beijing post");
    }

    @Test
    void commentsSortedAscendingByPost() {
        User author = author();
        CommunityPost post = postRepository.save(
                new CommunityPost(author, "Title", "content", null, Instant.now()));
        Comment first = commentRepository.save(new Comment(post, author, "first", Instant.now().minusSeconds(10)));
        Comment second = commentRepository.save(new Comment(post, author, "second", Instant.now()));

        List<Comment> comments = commentRepository.findByPostOrderByCreatedAtAsc(post);

        assertThat(comments).containsExactly(first, second);
    }
}
