import { afterEach, describe, expect, it, vi } from "vitest";
import { fetchCityDetail, fetchCityList, fetchAttractionPost } from "./city";
import { fetchHotDestinations } from "./destinations";
import { fetchSearch } from "./search";

/** lib/data 数据源契约测试:URL 构造、成功解析、非 2xx 抛错 */
describe("lib/data 数据源", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  function mockFetchResponse(body: unknown, ok = true, status = 200) {
    const fetchMock = vi.fn().mockResolvedValue({
      ok,
      status,
      json: async () => body,
    });
    vi.stubGlobal("fetch", fetchMock);
    return fetchMock;
  }

  it("fetchCityDetail 请求城市详情并返回数据", async () => {
    const city = { slug: "beijing", cityName: { zh: "北京", en: "Beijing" } };
    const fetchMock = mockFetchResponse(city);
    const result = await fetchCityDetail("beijing");
    expect(result).toEqual(city);
    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringContaining("/api/cities/beijing"),
      expect.any(Object),
    );
  });

  it("fetchCityDetail 非 2xx 时抛错", async () => {
    mockFetchResponse({}, false, 500);
    await expect(fetchCityDetail("beijing")).rejects.toThrow("城市详情接口请求失败: 500");
  });

  it("fetchCityList 请求城市列表并返回数据", async () => {
    const list = [{ slug: "beijing" }];
    const fetchMock = mockFetchResponse(list);
    const result = await fetchCityList();
    expect(result).toEqual(list);
    expect(fetchMock).toHaveBeenCalledWith(expect.stringContaining("/api/cities"), expect.any(Object));
  });

  it("fetchCityList 非 2xx 时抛错", async () => {
    mockFetchResponse({}, false, 503);
    await expect(fetchCityList()).rejects.toThrow("城市列表接口请求失败: 503");
  });

  it("fetchAttractionPost 请求帖子全文并返回数据", async () => {
    const post = { lead: { zh: "导语", en: "Lead" } };
    const fetchMock = mockFetchResponse(post);
    const result = await fetchAttractionPost("beijing", "beijing-01");
    expect(result).toEqual(post);
    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringContaining("/api/cities/beijing/attractions/beijing-01"),
      expect.any(Object),
    );
  });

  it("fetchAttractionPost 非 2xx 时抛错", async () => {
    mockFetchResponse({}, false, 404);
    await expect(fetchAttractionPost("beijing", "beijing-01")).rejects.toThrow(
      "帖子详情接口请求失败: 404",
    );
  });

  it("fetchHotDestinations 使用相对路径代理并返回数据", async () => {
    const data = [{ id: "d1", slug: "beijing", cityName: { zh: "北京", en: "Beijing" } }];
    const fetchMock = mockFetchResponse(data);
    const result = await fetchHotDestinations(8);
    expect(result).toEqual(data);
    expect(fetchMock).toHaveBeenCalledWith("/api/destinations/hot?limit=8", expect.any(Object));
  });

  it("fetchHotDestinations 非 2xx 时抛错", async () => {
    mockFetchResponse({}, false, 500);
    await expect(fetchHotDestinations()).rejects.toThrow("热门城市接口请求失败: 500");
  });

  it("fetchSearch 编码关键词并返回分组结果", async () => {
    const data = { cities: [], attractions: [], guideEntries: [] };
    const fetchMock = mockFetchResponse(data);
    const result = await fetchSearch("北京");
    expect(result).toEqual(data);
    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringContaining("/api/search?q="),
      expect.any(Object),
    );
  });

  it("fetchSearch 非 2xx 时抛错", async () => {
    mockFetchResponse({}, false, 500);
    await expect(fetchSearch("x")).rejects.toThrow("搜索接口请求失败: 500");
  });
});
