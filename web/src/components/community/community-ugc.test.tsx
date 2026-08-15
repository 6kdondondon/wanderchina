import { describe, expect, it, vi } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { PostForm, PostDetailView } from "./community-ugc";
import { AuthProvider } from "@/components/auth/auth-provider";

// Mock next/navigation for router push
const mockPush = vi.fn();
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: mockPush }),
}));

const CITY_CHIPS = ["beijing", "shanghai", "xian", "chengdu", "hangzhou", "guilin", "chongqing", "suzhou"];

const USER = { nickname: "Alice", email: "alice@test.com" };

/** 基础 fetch mock:登录态返回用户,其余按传入处理器 */
function mockLoggedInFetch(handler?: (url: string) => Promise<unknown>) {
  const fn = vi.fn(async (input: string | URL | Request) => {
    const url = typeof input === "string" ? input : input.toString();
    if (url === "/api/auth/me") {
      return { ok: true, status: 200, json: async () => USER } as Response;
    }
    if (handler) {
      return handler(url);
    }
    return { ok: true, status: 200, json: async () => ({}) } as Response;
  });
  return fn;
}

describe("PostForm", () => {
  it("renders title, topic chips, content and submit button", async () => {
    globalThis.fetch = mockLoggedInFetch() as unknown as typeof fetch;
    render(
      <AuthProvider>
        <PostForm cities={CITY_CHIPS} lang="zh" />
      </AuthProvider>
    );

    await waitFor(() => expect(screen.getByTestId("post-title-input")).toBeTruthy());
    expect(screen.getByTestId("post-content-input")).toBeTruthy();
    expect(screen.getByTestId("post-submit")).toBeTruthy();
    expect(screen.getAllByRole("button", { name: /北京|Beijing/ }).length).toBeGreaterThanOrEqual(1);
  });

  it("submits the post and navigates to the detail page", async () => {
    const fetchMock = mockLoggedInFetch(async (url) => {
      if (url === "/api/community/posts") {
        return { ok: true, status: 201, json: async () => ({ id: 42, title: "My trip" }) };
      }
      return { ok: true, status: 200, json: async () => ({}) };
    });
    globalThis.fetch = fetchMock as unknown as typeof fetch;

    render(
      <AuthProvider>
        <PostForm cities={CITY_CHIPS} lang="zh" />
      </AuthProvider>
    );

    await waitFor(() => expect(screen.getByTestId("post-title-input")).toBeTruthy());
    fireEvent.change(screen.getByTestId("post-title-input"), { target: { value: "My trip" } });
    fireEvent.change(screen.getByTestId("post-content-input"), { target: { value: "Great views!" } });
    fireEvent.click(screen.getByTestId("post-submit"));

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledWith(
        "/api/community/posts",
        expect.objectContaining({ method: "POST" })
      );
    });
  });

  it("shows the rejection reason when moderation rejects", async () => {
    const fetchMock = mockLoggedInFetch(async (url) => {
      if (url === "/api/community/posts") {
        return {
          ok: false,
          status: 422,
          json: async () => ({ code: "MODERATION_REJECTED", message: "广告内容" }),
        };
      }
      return { ok: true, status: 200, json: async () => ({}) };
    });
    globalThis.fetch = fetchMock as unknown as typeof fetch;

    render(
      <AuthProvider>
        <PostForm cities={CITY_CHIPS} lang="zh" />
      </AuthProvider>
    );

    await waitFor(() => expect(screen.getByTestId("post-title-input")).toBeTruthy());
    fireEvent.change(screen.getByTestId("post-title-input"), { target: { value: "t" } });
    fireEvent.change(screen.getByTestId("post-content-input"), { target: { value: "c" } });
    fireEvent.click(screen.getByTestId("post-submit"));

    await waitFor(() => expect(screen.getByTestId("post-rejection")).toBeTruthy());
    expect(screen.getByText(/广告内容/)).toBeTruthy();
  });

  it("renders preset tag chips and custom tag input", async () => {
    globalThis.fetch = mockLoggedInFetch() as unknown as typeof fetch;
    render(
      <AuthProvider>
        <PostForm cities={CITY_CHIPS} lang="zh" />
      </AuthProvider>
    );

    await waitFor(() => expect(screen.getByTestId("post-title-input")).toBeTruthy());
    expect(screen.getByTestId("post-tags-input")).toBeTruthy();
    expect(screen.getByTestId("preset-tag-美食")).toBeTruthy();
  });

  it("inserts an uploaded image as markdown into the content", async () => {
    const fetchMock = mockLoggedInFetch(async (url) => {
      if (url === "/api/community/images") {
        return { ok: true, status: 201, json: async () => ({ url: "/uploads/abc.png" }) };
      }
      return { ok: true, status: 200, json: async () => ({}) };
    });
    globalThis.fetch = fetchMock as unknown as typeof fetch;
    render(
      <AuthProvider>
        <PostForm cities={CITY_CHIPS} lang="zh" />
      </AuthProvider>
    );

    await waitFor(() => expect(screen.getByTestId("post-title-input")).toBeTruthy());
    const fileInput = screen.getByTestId("post-image-input");
    fireEvent.change(fileInput, {
      target: { files: [new File(["x"], "photo.png", { type: "image/png" })] },
    });

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledWith(
        "/api/community/images",
        expect.objectContaining({ method: "POST" })
      );
    });
    await waitFor(() => {
      expect((screen.getByTestId("post-content-input") as HTMLTextAreaElement).value).toContain(
        "![图片](/uploads/abc.png)"
      );
    });
  });
});

const detailFixture = {
  id: 1,
  title: "Beijing in three days",
  content: "**Great** trip!",
  authorNickname: "Alice",
  cityTopic: "beijing",
  tags: ["美食"],
  createdAt: "2026-08-15T10:00:00Z",
  comments: [
    { id: 1, content: "Nice post!", authorNickname: "Bob", createdAt: "2026-08-15T11:00:00Z" },
  ],
};

describe("PostDetailView", () => {
  it("renders title, author, markdown body and comments", async () => {
    render(<PostDetailView post={detailFixture} lang="zh" />);

    expect(screen.getByRole("heading", { level: 1, name: "Beijing in three days" })).toBeTruthy();
    expect(screen.getByText(/Alice/)).toBeTruthy();
    expect(screen.getByText("Nice post!")).toBeTruthy();
  });

  it("shows a login prompt when commenting while logged out", async () => {
    render(<PostDetailView post={detailFixture} lang="zh" />);
    expect(screen.getByText(/登录/)).toBeTruthy();
  });

  it("renders images in the post content", async () => {
    render(
      <PostDetailView
        post={{ ...detailFixture, content: "![photo](/uploads/abc.png)\n\nGreat trip!" }}
        lang="zh"
      />
    );
    expect(screen.getByRole("img")).toBeTruthy();
  });

  it("shows translation when post is in the other language", async () => {
    render(
      <PostDetailView
        post={{
          ...detailFixture,
          content: "The Forbidden City is stunning.",
          translatedTitle: "北京三日游",
          translatedContent: "故宫非常壮观。",
        }}
        lang="zh"
      />
    );
    // 页面语言 zh,原文 en → 默认展示译文
    expect(screen.getByText("故宫非常壮观。")).toBeTruthy();
    expect(screen.getByTestId("translation-toggle")).toBeTruthy();
  });

  it("toggles back to original content", async () => {
    const post = {
      ...detailFixture,
      content: "The Forbidden City is stunning.",
      translatedTitle: "北京三日游",
      translatedContent: "故宫非常壮观。",
    };
    render(<PostDetailView post={post} lang="zh" />);

    fireEvent.click(screen.getByTestId("translation-toggle"));
    expect(screen.getByText("The Forbidden City is stunning.")).toBeTruthy();
  });

  it("shows original only when no translation exists", async () => {
    render(
      <PostDetailView
        post={{ ...detailFixture, content: "The Forbidden City is stunning." }}
        lang="zh"
      />
    );
    expect(screen.getByText("The Forbidden City is stunning.")).toBeTruthy();
    expect(screen.queryByTestId("translation-toggle")).toBeNull();
  });

  it("shows translated comment per current language", async () => {
    render(
      <PostDetailView
        post={{
          ...detailFixture,
          comments: [
            {
              id: 2,
              content: "Amazing view!",
              authorNickname: "Carol",
              createdAt: "2026-08-15T12:00:00Z",
              translatedContent: "景色很棒!",
            },
          ],
        }}
        lang="zh"
      />
    );
    expect(screen.getByText("景色很棒!")).toBeTruthy();
  });
});
