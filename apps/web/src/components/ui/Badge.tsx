import { ReactNode } from "react";

export function Badge({
  children,
  tone = "neutral",
}: {
  children: ReactNode;
  tone?: "neutral" | "accent" | "accent-2";
}) {
  const tones = {
    neutral: "bg-text/10 text-text-dim",
    accent: "bg-accent text-white",
    "accent-2": "bg-accent-2 text-text",
  };
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide ${tones[tone]}`}>
      {children}
    </span>
  );
}