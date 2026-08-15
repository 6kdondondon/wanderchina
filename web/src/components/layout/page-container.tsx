import type { ReactNode } from "react";

/** 内容容器：max-w-6xl 居中，水平留白移动 px-4 / 桌面 px-8 */
export function PageContainer({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={`mx-auto w-full max-w-6xl px-4 lg:px-8 ${className}`}>{children}</div>
  );
}
