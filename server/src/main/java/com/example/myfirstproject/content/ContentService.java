package com.example.myfirstproject.content;

import java.io.IOException;
import java.net.URI;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

import tools.jackson.databind.json.JsonMapper;
import org.springframework.core.io.Resource;
import org.springframework.core.io.support.PathMatchingResourcePatternResolver;

/**
 * 城市内容服务：启动时从 classpath 内容目录加载全部城市 JSON 文件并 fail-fast 校验，
 * 之后作为只读内存数据源对外提供查询。
 */
public class ContentService {

    /** 图片域名白名单（与前端 next/image remotePatterns 一致） */
    private static final String IMAGE_HOST = "images.unsplash.com";

    private static final int REQUIRED_ATTRACTIONS = 10;

    private final Map<String, City> citiesBySlug;
    private final List<City> cities;
    /** 帖子全文索引:slug/id → 全文 */
    private final Map<String, AttractionPostDetail> postDetails;
    /** 加载期收集的帖子全文(构造结束后拷贝为不可变) */
    private final Map<String, AttractionPostDetail> loadedPosts = new LinkedHashMap<>();

    public ContentService(String contentBasePath) {
        List<City> loaded = load(contentBasePath);
        this.cities = List.copyOf(loaded);
        Map<String, City> bySlug = new LinkedHashMap<>();
        for (City city : loaded) {
            bySlug.put(city.slug(), city);
        }
        this.citiesBySlug = Map.copyOf(bySlug);
        this.postDetails = Map.copyOf(loadedPosts);
    }

    /** 帖子全文查询(供帖子详情接口) */
    public Optional<AttractionPostDetail> postDetail(String slug, String attractionId) {
        return Optional.ofNullable(postDetails.get(slug + "/" + attractionId));
    }

    /** 全部城市（保持内容文件加载顺序） */
    public List<City> allCities() {
        return cities;
    }

    public Optional<City> findBySlug(String slug) {
        return Optional.ofNullable(citiesBySlug.get(slug));
    }

    /** 按 viewCount 降序返回前 limit 个热门城市 */
    public List<HotDestination> hotDestinations(int limit) {
        return cities.stream()
                .sorted(Comparator.comparingLong(City::viewCount).reversed())
                .limit(Math.max(limit, 0))
                .map(HotDestination::from)
                .toList();
    }

    /** 搜索结果上限：城市/景点/攻略条目 */
    private static final int MAX_CITY_RESULTS = 8;
    private static final int MAX_ATTRACTION_RESULTS = 20;
    private static final int MAX_GUIDE_RESULTS = 20;

    /**
     * 三级范围双语子串搜索（不区分大小写）：城市（名称/简介）、景点（名称/描述/分类）、
     * 攻略条目（行程天/交通/美食/实用信息）。名称/标签命中排在正文命中之前。
     */
    public SearchResult search(String query) {
        if (query == null || query.isBlank()) {
            return SearchResult.empty();
        }
        String q = query.trim().toLowerCase();

        List<HotDestination> cityHits = new ArrayList<>();
        List<HotDestination> cityBodyHits = new ArrayList<>();
        List<AttractionHit> attractionHits = new ArrayList<>();
        List<AttractionHit> attractionBodyHits = new ArrayList<>();
        List<GuideEntryHit> guideHits = new ArrayList<>();
        List<GuideEntryHit> guideBodyHits = new ArrayList<>();

        for (City city : cities) {
            boolean cityNameMatch = contains(city.cityName(), q);
            boolean cityDescMatch = contains(city.description(), q);
            if (cityNameMatch) {
                cityHits.add(HotDestination.from(city));
            } else if (cityDescMatch) {
                cityBodyHits.add(HotDestination.from(city));
            }

            for (Attraction attraction : city.attractions()) {
                boolean nameMatch = contains(attraction.name(), q);
                boolean bodyMatch = nameMatch
                        || contains(attraction.description(), q)
                        || attraction.category().toLowerCase().contains(q);
                if (bodyMatch) {
                    AttractionHit hit = AttractionHit.of(city, attraction);
                    if (nameMatch) {
                        attractionHits.add(hit);
                    } else {
                        attractionBodyHits.add(hit);
                    }
                }
            }

            collectGuideHits(city, q, guideHits, guideBodyHits);
        }

        return new SearchResult(
                trim(cityHits, cityBodyHits, MAX_CITY_RESULTS),
                trim(attractionHits, attractionBodyHits, MAX_ATTRACTION_RESULTS),
                trim(guideHits, guideBodyHits, MAX_GUIDE_RESULTS));
    }

    private void collectGuideHits(City city, String q,
            List<GuideEntryHit> nameHits, List<GuideEntryHit> bodyHits) {
        Guide guide = city.guide();
        // 行程天：title 命中排前，note 仅正文命中排后
        for (PlanSet planSet : guide.itinerary()) {
            for (DayItem dayItem : planSet.days()) {
                boolean labelMatch = contains(dayItem.title(), q);
                boolean bodyMatch = labelMatch || contains(dayItem.note(), q);
                if (bodyMatch) {
                    GuideEntryHit hit = new GuideEntryHit(city.slug(), city.cityName(),
                            "itinerary", dayItem.title(), dayItem.note());
                    (labelMatch ? nameHits : bodyHits).add(hit);
                }
            }
        }
        collectSectionHits(city, "transport", guide.transport(), q, nameHits, bodyHits);
        collectSectionHits(city, "practical", guide.practical(), q, nameHits, bodyHits);
        // 美食 mustTry：name 命中排前，why 仅正文命中排后
        for (MustTry mustTry : guide.food().mustTry()) {
            boolean labelMatch = contains(mustTry.name(), q);
            boolean bodyMatch = labelMatch || contains(mustTry.why(), q);
            if (bodyMatch) {
                GuideEntryHit hit = new GuideEntryHit(city.slug(), city.cityName(),
                        "food", mustTry.name(), mustTry.why());
                (labelMatch ? nameHits : bodyHits).add(hit);
            }
        }
    }

    private void collectSectionHits(City city, String section, Section s, String q,
            List<GuideEntryHit> nameHits, List<GuideEntryHit> bodyHits) {
        for (GuideItem item : s.items()) {
            boolean labelMatch = contains(item.label(), q);
            boolean bodyMatch = labelMatch || contains(item.detail(), q);
            if (bodyMatch) {
                GuideEntryHit hit = new GuideEntryHit(city.slug(), city.cityName(),
                        section, item.label(), item.detail());
                (labelMatch ? nameHits : bodyHits).add(hit);
            }
        }
    }

    private static boolean contains(Localized value, String q) {
        return value.zh().toLowerCase().contains(q) || value.en().toLowerCase().contains(q);
    }

    /** 名称命中在前，正文命中在后，截断到上限 */
    private static <T> List<T> trim(List<T> nameHits, List<T> bodyHits, int max) {
        List<T> merged = new ArrayList<>(nameHits.size() + bodyHits.size());
        merged.addAll(nameHits);
        merged.addAll(bodyHits);
        return List.copyOf(merged.subList(0, Math.min(max, merged.size())));
    }

    private List<City> load(String contentBasePath) {
        Resource[] resources = scanResources(contentBasePath);
        if (resources.length == 0) {
            throw new IllegalStateException("内容目录无任何城市 JSON 文件: " + contentBasePath);
        }
        JsonMapper mapper = new JsonMapper();
        List<City> result = new ArrayList<>();
        for (Resource resource : resources) {
            String fileName = resource.getFilename();
            City city;
            try {
                city = mapper.readValue(resource.getInputStream(), City.class);
            } catch (Exception e) {
                // Jackson 3 解析异常为 RuntimeException 子类，IO 异常为 IOException，统一包装为 fail-fast 错误
                throw new IllegalStateException("内容文件解析失败: " + fileName + " —— " + e.getMessage(), e);
            }
            validate(city, fileName);
            result.add(loadPosts(city, contentBasePath));
        }
        return result;
    }

    /** 为每个景点加载独立 Markdown 帖子文件并重建 Attraction(fail-fast:缺失/非法即拒启) */
    private City loadPosts(City city, String contentBasePath) {
        List<Attraction> withPosts = new ArrayList<>();
        for (Attraction attraction : city.attractions()) {
            String postPath = contentBasePath + "/" + city.slug() + "/posts/" + attraction.id() + ".md";
            Resource resource = new PathMatchingResourcePatternResolver().getResource("classpath:" + postPath);
            if (!resource.exists()) {
                throw new IllegalStateException("帖子文件缺失: " + postPath);
            }
            String text;
            try {
                text = new String(resource.getInputStream().readAllBytes(), StandardCharsets.UTF_8);
            } catch (IOException e) {
                throw new IllegalStateException("帖子文件读取失败: " + postPath, e);
            }
            AttractionPostDetail detail = PostParser.parse(text, postPath);
            validatePost(detail, postPath);
            loadedPosts.put(city.slug() + "/" + attraction.id(), detail);
            withPosts.add(new Attraction(attraction.id(), attraction.name(), attraction.category(),
                    attraction.description(), attraction.image(),
                    new AttractionPost(detail.lead(), detail.sources())));
        }
        return new City(city.id(), city.slug(), city.cityName(), city.coverImage(), city.description(),
                city.viewCount(), List.copyOf(withPosts), city.guide());
    }

    /** 帖子质量校验:来源非空、双语字段完整(与 attraction-posts spec 对齐) */
    private void validatePost(AttractionPostDetail post, String postPath) {
        if (post.sources().isEmpty()) {
            throw new IllegalStateException("帖子文件校验失败: " + postPath + " —— 来源(sources)不能为空");
        }
        if (post.body().zh().size() < 3 || post.body().en().size() < 3) {
            throw new IllegalStateException("帖子文件校验失败: " + postPath + " —— 正文段落不少于 3 段");
        }
    }

    private Resource[] scanResources(String contentBasePath) {
        try {
            return new PathMatchingResourcePatternResolver()
                    .getResources("classpath*:" + contentBasePath + "/*.json");
        } catch (IOException e) {
            throw new IllegalStateException("无法扫描内容目录: " + contentBasePath, e);
        }
    }

    private void validate(City city, String fileName) {
        requireText(city.id(), "id", fileName);
        requireText(city.slug(), "slug", fileName);
        requireLocalized(city.cityName(), "cityName", fileName);
        requireLocalized(city.description(), "description", fileName);
        requireImage(city.coverImage(), "coverImage", fileName);
        if (city.viewCount() < 0) {
            throw invalid(fileName, "viewCount 不能为负数");
        }
        if (city.attractions() == null || city.attractions().size() != REQUIRED_ATTRACTIONS) {
            throw invalid(fileName, "景点数量必须为 " + REQUIRED_ATTRACTIONS + "(实际 "
                    + (city.attractions() == null ? 0 : city.attractions().size()) + ")");
        }
        for (Attraction attraction : city.attractions()) {
            requireText(attraction.id(), "attraction.id", fileName);
            requireLocalized(attraction.name(), "attraction.name", fileName);
            requireText(attraction.category(), "attraction.category", fileName);
            requireLocalized(attraction.description(), "attraction.description", fileName);
            requireImage(attraction.image(), "attraction.image", fileName);
        }
        validateGuide(city, fileName);
    }

    /** guide 四板块完整性：双语非空、行程 durationDays 取值 1|3、每天 highlights 非空且命中该城景点名 */
    private void validateGuide(City city, String fileName) {
        Guide guide = city.guide();
        if (guide == null) {
            throw invalid(fileName, "guide 不能为空");
        }
        if (guide.itinerary() == null || guide.itinerary().isEmpty()) {
            throw invalid(fileName, "guide.itinerary 不能为空");
        }
        boolean hasOneDay = false;
        boolean hasThreeDay = false;
        for (PlanSet planSet : guide.itinerary()) {
            if (planSet.durationDays() == 1) {
                hasOneDay = true;
            } else if (planSet.durationDays() == 3) {
                hasThreeDay = true;
            } else {
                throw invalid(fileName, "行程 durationDays 必须为 1 或 3（实际 " + planSet.durationDays() + "）");
            }
            if (planSet.days() == null || planSet.days().isEmpty()) {
                throw invalid(fileName, "行程天数条目不能为空");
            }
            for (DayItem dayItem : planSet.days()) {
                requireLocalized(dayItem.title(), "guide.itinerary.title", fileName);
                requireLocalized(dayItem.note(), "guide.itinerary.note", fileName);
                if (dayItem.highlights() == null || dayItem.highlights().isEmpty()) {
                    throw invalid(fileName, "行程 highlights 不能为空");
                }
                for (String highlight : dayItem.highlights()) {
                    if (!matchesAttraction(city, highlight)) {
                        throw invalid(fileName, "行程 highlights 未命中景点: " + highlight);
                    }
                }
            }
        }
        if (!hasOneDay || !hasThreeDay) {
            throw invalid(fileName, "guide.itinerary 必须同时包含 1 日与 3 日行程");
        }
        requireSection(guide.transport(), "guide.transport", fileName);
        validateFood(guide.food(), fileName);
        requireSection(guide.practical(), "guide.practical", fileName);
    }

    private void requireSection(Section section, String field, String fileName) {
        if (section == null) {
            throw invalid(fileName, field + " 不能为空");
        }
        requireLocalized(section.title(), field + ".title", fileName);
        if (section.items() == null || section.items().isEmpty()) {
            throw invalid(fileName, field + ".items 不能为空");
        }
        for (GuideItem item : section.items()) {
            requireLocalized(item.label(), field + ".items.label", fileName);
            requireLocalized(item.detail(), field + ".items.detail", fileName);
        }
    }

    private void validateFood(FoodSection food, String fileName) {
        if (food == null) {
            throw invalid(fileName, "guide.food 不能为空");
        }
        requireLocalized(food.title(), "guide.food.title", fileName);
        requireLocalized(food.intro(), "guide.food.intro", fileName);
        if (food.mustTry() == null || food.mustTry().isEmpty()) {
            throw invalid(fileName, "guide.food.mustTry 不能为空");
        }
        for (MustTry mustTry : food.mustTry()) {
            requireLocalized(mustTry.name(), "guide.food.mustTry.name", fileName);
            requireLocalized(mustTry.why(), "guide.food.mustTry.why", fileName);
        }
    }

    private boolean matchesAttraction(City city, String highlight) {
        return city.attractions().stream()
                .anyMatch(a -> a.name().zh().equals(highlight) || a.name().en().equals(highlight));
    }

    private void requireLocalized(Localized value, String field, String fileName) {
        if (value == null || isBlank(value.zh()) || isBlank(value.en())) {
            throw invalid(fileName, field + " 的 zh/en 必须同时非空");
        }
    }

    private void requireText(String value, String field, String fileName) {
        if (isBlank(value)) {
            throw invalid(fileName, field + " 不能为空");
        }
    }

    private void requireImage(String url, String field, String fileName) {
        requireText(url, field, fileName);
        try {
            URI uri = URI.create(url);
            if (!"https".equalsIgnoreCase(uri.getScheme()) || !IMAGE_HOST.equalsIgnoreCase(uri.getHost())) {
                throw invalid(fileName, field + " 必须为 https 且域名在白名单内（" + IMAGE_HOST + "）");
            }
        } catch (IllegalArgumentException e) {
            throw invalid(fileName, field + " 不是合法 URL: " + e.getMessage());
        }
    }

    private IllegalStateException invalid(String fileName, String reason) {
        return new IllegalStateException("内容文件校验失败: " + fileName + " —— " + reason);
    }

    private boolean isBlank(String value) {
        return value == null || value.isBlank();
    }
}
