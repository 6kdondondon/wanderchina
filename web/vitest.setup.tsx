import "@testing-library/jest-dom/vitest";
import { vi } from "vitest";

// jsdom 下 next/image 渲染为普通 img，避免测试环境报错
vi.mock("next/image", () => ({
  default: (props: React.ImgHTMLAttributes<HTMLImageElement> & { fill?: boolean }) => {
    const { fill, priority, placeholder, blurDataURL, ...rest } = props as Record<string, unknown>;
    // eslint-disable-next-line @next/next/no-img-element
    return <img {...(rest as React.ImgHTMLAttributes<HTMLImageElement>)} />;
  },
}));
