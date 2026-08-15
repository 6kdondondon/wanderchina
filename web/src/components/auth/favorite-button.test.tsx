import { describe, expect, it, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { FavoriteButton } from "./favorite-button";
import { AuthProvider } from "@/components/auth/auth-provider";

// Mock next/navigation for router push
const mockPush = vi.fn();
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: mockPush }),
}));

function setupFetchMock(user: { nickname: string; email: string } | null) {
  return vi.fn(async (input: string | URL | Request) => {
    const url = typeof input === "string" ? input : input.toString();
    if (url === "/api/auth/me") {
      return {
        ok: !!user,
        status: user ? 200 : 401,
        json: async () => user,
      } as Response;
    }
    // Default: return success for favorite operations
    return { ok: true, status: 201 } as Response;
  });
}

describe("FavoriteButton", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("shows filled heart when already favorited and calls DELETE on click", async () => {
    const user = { nickname: "Test", email: "test@test.com" };
    const fetchMock = setupFetchMock(user);
    fetchMock.mockImplementation(async (input: string | URL | Request) => {
      const url = typeof input === "string" ? input : input.toString();
      if (url === "/api/auth/me") {
        return { ok: true, status: 200, json: async () => user } as Response;
      }
      if (url.includes("/api/favorites/")) {
        return { ok: true, status: 204 } as Response;
      }
      return { ok: false, status: 500 } as Response;
    });
    globalThis.fetch = fetchMock as unknown as typeof fetch;

    render(
      <AuthProvider>
        <FavoriteButton type="city" slug="beijing" initialFavorited={true} />
      </AuthProvider>
    );

    await waitFor(() => {
      expect(screen.getByRole("button")).toBeTruthy();
    });

    fireEvent.click(screen.getByRole("button"));

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledWith(
        "/api/favorites/cities/beijing",
        expect.objectContaining({ method: "DELETE" })
      );
    });
  });

  it("shows empty heart when not favorited and calls PUT on click", async () => {
    const user = { nickname: "Test", email: "test@test.com" };
    const fetchMock = setupFetchMock(user);
    globalThis.fetch = fetchMock as unknown as typeof fetch;

    render(
      <AuthProvider>
        <FavoriteButton type="city" slug="shanghai" initialFavorited={false} />
      </AuthProvider>
    );

    await waitFor(() => {
      expect(screen.getByRole("button")).toBeTruthy();
    });

    fireEvent.click(screen.getByRole("button"));

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledWith(
        "/api/favorites/cities/shanghai",
        expect.objectContaining({ method: "PUT" })
      );
    });
  });

  it("redirects to /login when 401 response", async () => {
    const user = { nickname: "Test", email: "test@test.com" };
    const fetchMock = vi.fn(async (input: string | URL | Request) => {
      const url = typeof input === "string" ? input : input.toString();
      if (url === "/api/auth/me") {
        return { ok: true, status: 200, json: async () => user } as Response;
      }
      return { ok: false, status: 401, json: async () => ({ code: "UNAUTHORIZED" }) } as Response;
    });
    globalThis.fetch = fetchMock as unknown as typeof fetch;

    render(
      <AuthProvider>
        <FavoriteButton type="city" slug="beijing" initialFavorited={false} />
      </AuthProvider>
    );

    await waitFor(() => {
      expect(screen.getByRole("button")).toBeTruthy();
    });

    fireEvent.click(screen.getByRole("button"));

    await waitFor(() => {
      expect(mockPush).toHaveBeenCalledWith("/login");
    });
  });
});
