"use client";
import { useFadeUp } from "../../hooks/use-animations";

interface FadeUpProps {
  children: React.ReactNode;
  delay?: number;
  className?: string;
  style?: React.CSSProperties;
}

export function FadeUp({ children, delay = 0, className = "", style = {} }: FadeUpProps) {
  const ref = useFadeUp(delay);
  return (
    <div ref={ref} className={className} style={style}>
      {children}
    </div>
  );
}
