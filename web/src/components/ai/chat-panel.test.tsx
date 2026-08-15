import { describe, expect, it, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { ChatPanel } from "./chat-panel";
import { LanguageProvider } from "@/lib/i18n/language";

/** 构造 SSE 响应流：逐块推送；块内换行按 SseEmitter 真实行为拆为多个 data: 行 */
function sseResponse(chunks: string[]) {
  const encoder = new TextEncoder();
  let i = 0;
  const stream = new ReadableStream({
    pull(controller) {
      if (i < chunks.length) {
        const payload = chunks[i++]
          .split("\n")
          .map((line) => `data:${line}`)
          .join("\n");
        controller.enqueue(encoder.encode(`${payload}\n\n`));
      } else {
        controller.close();
      }
    },
  });
  return new Response(stream, { status: 200, headers: { "Content-Type": "text/event-stream" } });
}

/** 构造 error 事件流 */
function sseErrorResponse() {
  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    pull(controller) {
      controller.enqueue(encoder.encode("event:error\ndata:interrupted\n\n"));
      controller.close();
    },
  });
  return new Response(stream, { status: 200 });
}

const CONTEXT = [
  {
    slug: "beijing",
    cityName: { zh: "北京", en: "Beijing" },
    coverImage: "https://images.unsplash.com/beijing.jpg",
    attractions: [
      {
        id: "forbidden-city",
        name: { zh: "故宫", en: "Forbidden City" },
        image: "https://images.unsplash.com/forbidden.jpg",
      },
    ],
  },
];

function setupFetch(chatResponse: Response | { ok: boolean; status: number; json: () => Promise<unknown> }) {
  return vi.fn(async (input: string | URL | Request) => {
    const url = typeof input === "string" ? input : input.toString();
    if (url === "/api/ai/context") {
      return { ok: true, status: 200, json: async () => CONTEXT } as Response;
    }
    if (url === "/api/ai/chat/clear") {
      return { ok: true, status: 200 } as Response;
    }
    if (url === "/api/ai/chat") {
      return chatResponse as Response;
    }
    return { ok: false, status: 500 } as Response;
  });
}

function renderPanel() {
  return render(
    <LanguageProvider initialLang="en">
      <ChatPanel />
    </LanguageProvider>
  );
}

describe("ChatPanel", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("streams answer chunks into the message list", async () => {
    const fetchMock = setupFetch(sseResponse(["Hello", ", ", "world"]));
    globalThis.fetch = fetchMock as unknown as typeof fetch;

    renderPanel();

    const input = await screen.findByTestId("chat-input");
    fireEvent.change(input, { target: { value: "Best spots in Beijing?" } });
    fireEvent.click(screen.getByTestId("chat-send"));

    await waitFor(() => {
      expect(screen.getByText(/Hello, world/)).toBeTruthy();
    });
  });

  it("sends message and language in POST body", async () => {
    const fetchMock = setupFetch(sseResponse(["ok"]));
    globalThis.fetch = fetchMock as unknown as typeof fetch;

    renderPanel();

    const input = await screen.findByTestId("chat-input");
    fireEvent.change(input, { target: { value: "hi" } });
    fireEvent.click(screen.getByTestId("chat-send"));

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledWith(
        "/api/ai/chat",
        expect.objectContaining({
          method: "POST",
          body: JSON.stringify({ message: "hi", lang: "en" }),
        })
      );
    });
  });

  it("switches answer language from the panel", async () => {
    const fetchMock = setupFetch(sseResponse(["ok"]));
    globalThis.fetch = fetchMock as unknown as typeof fetch;

    renderPanel();

    const input = await screen.findByTestId("chat-input");

    // 面板内切换到中文
    fireEvent.click(screen.getByTestId("chat-lang-zh"));

    fireEvent.change(input, { target: { value: "hi" } });
    fireEvent.click(screen.getByTestId("chat-send"));

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledWith(
        "/api/ai/chat",
        expect.objectContaining({
          method: "POST",
          body: JSON.stringify({ message: "hi", lang: "zh" }),
        })
      );
    });
  });

  it("renders structured markdown with proper list separation", async () => {
    // 模拟真实 SSE：chunk 内换行被拆成多个 data 行，且 LLM 输出缺空行（CommonMark 需空行才识别列表）
    const fetchMock = setupFetch(
      sseResponse([
        "Top picks:\n- **Forbidden City（故宫）**\n- **Hutongs（胡同）**\n- **Summer Palace（颐和园）**",
      ])
    );
    globalThis.fetch = fetchMock as unknown as typeof fetch;

    renderPanel();

    const input = await screen.findByTestId("chat-input");
    fireEvent.change(input, { target: { value: "hi" } });
    fireEvent.click(screen.getByTestId("chat-send"));

    await waitFor(() => {
      expect(screen.getAllByRole("listitem").length).toBe(3);
    });
    expect(screen.getByText(/Forbidden City（故宫）/)).toBeTruthy();
    expect(screen.getByText(/Hutongs（胡同）/)).toBeTruthy();
  });

  it("does not crash when clearing while the stream is still running", async () => {
    // 挂起的流：数据永不到达，用户中途清空 → 旧流被中止，不应崩溃也不应回写数据
    const stream = new ReadableStream<Uint8Array>({
      pull() {
        // 保持打开，不输出
      },
    });
    const fetchMock = setupFetch(new Response(stream, { status: 200 }));
    globalThis.fetch = fetchMock as unknown as typeof fetch;

    renderPanel();

    const input = await screen.findByTestId("chat-input");
    fireEvent.change(input, { target: { value: "hi" } });
    fireEvent.click(screen.getByTestId("chat-send"));

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledWith("/api/ai/chat", expect.anything());
    });

    // 流进行中清空
    fireEvent.click(screen.getByTestId("chat-clear"));

    await waitFor(() => {
      expect(screen.queryByText(/hi/)).toBeNull();
    });
    // 无错误提示（主动中止不算失败）
    expect(screen.queryByTestId("chat-error")).toBeNull();
  });

  it("clears conversation locally and on the server", async () => {
    const fetchMock = setupFetch(sseResponse(["gone soon"]));
    globalThis.fetch = fetchMock as unknown as typeof fetch;

    renderPanel();

    const input = await screen.findByTestId("chat-input");
    fireEvent.change(input, { target: { value: "hi" } });
    fireEvent.click(screen.getByTestId("chat-send"));
    await waitFor(() => expect(screen.getByText(/gone soon/)).toBeTruthy());

    fireEvent.click(screen.getByTestId("chat-clear"));

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledWith("/api/ai/chat/clear", expect.anything());
    });
    expect(screen.queryByText(/gone soon/)).toBeNull();
  });

  it("shows error and retries when the stream fails", async () => {
    const fetchMock = setupFetch(sseErrorResponse());
    globalThis.fetch = fetchMock as unknown as typeof fetch;

    renderPanel();

    const input = await screen.findByTestId("chat-input");
    fireEvent.change(input, { target: { value: "hi" } });
    fireEvent.click(screen.getByTestId("chat-send"));

    await waitFor(() => expect(screen.getByTestId("chat-error")).toBeTruthy());

    const chatCallsBeforeRetry = fetchMock.mock.calls.filter(
      (c) => c[0] === "/api/ai/chat"
    ).length;

    fireEvent.click(screen.getByTestId("chat-retry"));

    await waitFor(() => {
      const chatCallsAfterRetry = fetchMock.mock.calls.filter(
        (c) => c[0] === "/api/ai/chat"
      ).length;
      expect(chatCallsAfterRetry).toBe(chatCallsBeforeRetry + 1);
    });
  });

  it("renders guide cards when the answer matches a city or attraction", async () => {
    const fetchMock = setupFetch(sseResponse(["I recommend Beijing and the Forbidden City."]));
    globalThis.fetch = fetchMock as unknown as typeof fetch;

    renderPanel();

    const input = await screen.findByTestId("chat-input");
    fireEvent.change(input, { target: { value: "What to visit?" } });
    fireEvent.click(screen.getByTestId("chat-send"));

    await waitFor(() => {
      expect(screen.getByRole("link", { name: /Beijing/ })).toBeTruthy();
    });
    expect(screen.getByRole("link", { name: /Forbidden City/ })).toBeTruthy();
  });

  it("renders no guide cards when nothing matches", async () => {
    const fetchMock = setupFetch(sseResponse(["Nice weather today."]));
    globalThis.fetch = fetchMock as unknown as typeof fetch;

    renderPanel();

    const input = await screen.findByTestId("chat-input");
    fireEvent.change(input, { target: { value: "hello" } });
    fireEvent.click(screen.getByTestId("chat-send"));

    await waitFor(() => expect(screen.getByText(/Nice weather today/)).toBeTruthy());

    expect(screen.queryByRole("link")).toBeNull();
  });
});
