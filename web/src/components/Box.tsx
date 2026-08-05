import type { ReactNode } from "react";

export function Box({ children }: { children: ReactNode }) {
  return <div className="box">{children}</div>;
}

export function BoxHead({
  children,
  variant,
}: {
  children: ReactNode;
  variant?: "green" | "red" | "active";
}) {
  return <div className={["box-head", variant].filter(Boolean).join(" ")}>{children}</div>;
}

export function BoxBody({ children }: { children: ReactNode }) {
  return <div className="box-body">{children}</div>;
}
