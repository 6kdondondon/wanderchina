package com.example.myfirstproject.content;

import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/** 城市内容查询 API：热门城市 / 城市列表 / 城市详情（只读） */
@RestController
@RequestMapping("/api")
public class CityContentController {

    /** limit 缺省值（与前端默认 8 一致） */
    private static final int DEFAULT_LIMIT = 8;

    private final ContentService contentService;

    public CityContentController(ContentService contentService) {
        this.contentService = contentService;
    }

    /** GET /api/destinations/hot?limit=8：按 viewCount 降序返回热门城市 */
    @GetMapping("/destinations/hot")
    public List<HotDestination> hotDestinations(@RequestParam(name = "limit", required = false) String limit) {
        return contentService.hotDestinations(parseLimit(limit));
    }

    /** GET /api/cities：全部城市摘要列表 */
    @GetMapping("/cities")
    public List<CitySummary> cities() {
        return contentService.allCities().stream().map(CitySummary::from).toList();
    }

    /** GET /api/cities/{slug}：城市详情(含景点数组与帖子摘要) */
    @GetMapping("/cities/{slug}")
    public City cityDetail(@PathVariable String slug) {
        return contentService.findBySlug(slug)
                .orElseThrow(() -> new CityNotFoundException(slug));
    }

    /** GET /api/cities/{slug}/attractions/{id}：单景点帖子全文(未知城市/景点 404) */
    @GetMapping("/cities/{slug}/attractions/{id}")
    public AttractionPostDetail postDetail(@PathVariable String slug, @PathVariable String id) {
        if (contentService.findBySlug(slug).isEmpty()) {
            throw new CityNotFoundException(slug);
        }
        return contentService.postDetail(slug, id)
                .orElseThrow(() -> new CityNotFoundException(slug));
    }

    /** GET /api/search?q=：三级范围双语子串搜索；q 缺失/空白宽容返回空结果 */
    @GetMapping("/search")
    public SearchResult search(@RequestParam(name = "q", required = false) String q) {
        return contentService.search(q);
    }

    /** limit 宽容处理：缺省 / 非法（非正整数）→ 默认 8；超出总数由 service 截断 */
    private int parseLimit(String raw) {
        if (raw == null || raw.isBlank()) {
            return DEFAULT_LIMIT;
        }
        try {
            int value = Integer.parseInt(raw.trim());
            return value > 0 ? value : DEFAULT_LIMIT;
        } catch (NumberFormatException e) {
            return DEFAULT_LIMIT;
        }
    }
}
