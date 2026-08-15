import { describe, expect, it, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { Lightbox } from "./lightbox";

describe("Lightbox", () => {
  const defaultProps = {
    image: "https://images.unsplash.com/photo-1?w=1600&q=85",
    alt: "Forbidden City",
    lang: "en" as const,
    onClose: vi.fn(),
  };

  it("renders the large image immediately when opened", () => {
    render(<Lightbox {...defaultProps} />);

    const img = screen.getByRole("img", { name: "Forbidden City" });
    expect(img).toBeInTheDocument();
    expect(img).toHaveAttribute("src", defaultProps.image);
  });

  it("calls onClose when clicking the backdrop", () => {
    const onClose = vi.fn();
    render(<Lightbox {...defaultProps} onClose={onClose} />);

    fireEvent.click(screen.getByTestId("lightbox-backdrop"));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("calls onClose when clicking the close button", () => {
    const onClose = vi.fn();
    render(<Lightbox {...defaultProps} onClose={onClose} />);

    fireEvent.click(screen.getByRole("button", { name: "Close" }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("shows a localized fallback when the image fails to load", () => {
    render(<Lightbox {...defaultProps} />);

    fireEvent.error(screen.getByRole("img", { name: "Forbidden City" }));
    expect(screen.getByText("Image failed to load")).toBeInTheDocument();
  });

  it("shows the localized fallback in Chinese when lang is zh", () => {
    render(<Lightbox {...defaultProps} lang="zh" />);

    fireEvent.error(screen.getByRole("img", { name: "Forbidden City" }));
    expect(screen.getByText("图片加载失败")).toBeInTheDocument();
  });
});
