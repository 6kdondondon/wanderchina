import { describe, expect, it, vi, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { AIAssistantEntry } from "./ai-assistant-entry";
import { LanguageProvider } from "@/lib/i18n/language";

function setupFetch() {
  return vi.fn(async (input: string | URL | Request) => {
    const url = typeof input === "string" ? input : input.toString();
    if (url === "/api/ai/context") {
      return { ok: true, status: 200, json: async () => [] } as Response;
    }
    return { ok: true, status: 200 } as Response;
  });
}

function renderEntry() {
  return render(
    <LanguageProvider initialLang="zh">
      <AIAssistantEntry />
    </LanguageProvider>
  );
}

describe("AIAssistantEntry", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("opens chat panel with input on button click", async () => {
    globalThis.fetch = setupFetch() as unknown as typeof fetch;
    renderEntry();

    fireEvent.click(screen.getByTestId("ai-assistant-button"));

    expect(await screen.findByRole("dialog")).toBeTruthy();
    expect(screen.getByTestId("chat-input")).toBeTruthy();
  });

  it("closes panel via close button", async () => {
    globalThis.fetch = setupFetch() as unknown as typeof fetch;
    renderEntry();

    fireEvent.click(screen.getByTestId("ai-assistant-button"));
    const closeButton = await screen.findByLabelText("关闭");
    fireEvent.click(closeButton);

    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("closes panel on Escape", async () => {
    globalThis.fetch = setupFetch() as unknown as typeof fetch;
    renderEntry();

    fireEvent.click(screen.getByTestId("ai-assistant-button"));
    await screen.findByRole("dialog");

    fireEvent.keyDown(window, { key: "Escape" });

    expect(screen.queryByRole("dialog")).toBeNull();
  });
});
