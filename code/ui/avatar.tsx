import * as React from "react";
import * as AvatarPrimitive from "@radix-ui/react-avatar";
import { cn } from "../services/utils";

export interface AvatarProps {
  /** Legacy: monogram label. */
  label?: string;
  name?: string;
  src?: string;
  alt?: string;
  fallback?: string;
  size?: number;
  className?: string;
}

/** Radix Avatar with plum monogram fallback. Legacy label/size API preserved. */
export function Avatar({
  label,
  name,
  src,
  alt,
  fallback,
  size = 44,
  className,
}: AvatarProps) {
  const text = (name ?? label ?? "?").trim();
  const initials =
    fallback ??
    text
      .split(/\s+/)
      .map((w) => w[0])
      .slice(0, 2)
      .join("")
      .toUpperCase();
  return (
    <AvatarPrimitive.Root
      className={cn(
        "avatar relative inline-flex shrink-0 select-none items-center justify-center overflow-hidden rounded-full border border-[var(--polis-accent,var(--gold))]/45 bg-gradient-to-br from-[var(--polis-plum,var(--plum))] to-[#34102e] font-extrabold text-[var(--polis-blush,var(--blush))]",
        className,
      )}
      style={{ width: size, height: size, fontSize: Math.max(11, size * 0.36) }}
      aria-label={alt ?? text}
    >
      {src ? (
        <AvatarPrimitive.Image
          src={src}
          alt={alt ?? text}
          className="size-full object-cover"
        />
      ) : null}
      <AvatarPrimitive.Fallback delayMs={src ? 300 : 0}>
        {initials}
      </AvatarPrimitive.Fallback>
    </AvatarPrimitive.Root>
  );
}

export function AvatarGroup({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex -space-x-2 [&>*]:ring-2 [&>*]:ring-[var(--polis-bg,var(--bg))]",
        className,
      )}
    >
      {children}
    </div>
  );
}
