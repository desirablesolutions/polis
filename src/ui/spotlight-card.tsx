import * as React from "react";
import { cn } from "../services/utils";
import { Card } from "./card";

/** Cult UI spotlight / border-beam pattern: pointer-tracked rose-gold glow. */
export function SpotlightCard({
  children,
  className,
  ...props
}: React.HTMLAttributes<HTMLElement>) {
  const ref = React.useRef<HTMLElement>(null);
  return (
    <Card
      ref={ref}
      className={cn("spotlight group relative overflow-hidden", className)}
      onMouseMove={(event) => {
        const el = event.currentTarget;
        const rect = el.getBoundingClientRect();
        el.style.setProperty(
          "--mx",
          `${((event.clientX - rect.left) / rect.width) * 100}%`,
        );
        el.style.setProperty(
          "--my",
          `${((event.clientY - rect.top) / rect.height) * 100}%`,
        );
        props.onMouseMove?.(event);
      }}
      {...props}
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        style={{
          background:
            "radial-gradient(320px circle at var(--mx,50%) var(--my,50%), color-mix(in srgb, var(--polis-rose,var(--rose)) 20%, transparent), transparent 65%)",
        }}
      />
      <div className="relative">{children}</div>
    </Card>
  );
}
