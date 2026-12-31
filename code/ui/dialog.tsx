import * as React from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import { cn } from "../services/utils";

/**
 * Radix Dialog (v0.5.0 mobile-safe).
 * Legacy API: <Dialog open onClose label>children</Dialog>; compositional
 * pieces exported for new code. Content is capped to calc(100vw - 24px) ×
 * calc(100dvh - 24px) with internal scroll; on ≤640px `.polis-dialog`
 * (global.css) anchors it as a bottom sheet inside the safe area.
 * Close button is a 40px target.
 */
export const DialogRoot = DialogPrimitive.Root;
export const DialogTrigger = DialogPrimitive.Trigger;
export const DialogClose = DialogPrimitive.Close;
export const DialogTitle = ({
  className,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Title>) => (
  <DialogPrimitive.Title className={cn("text-base font-bold", className)} {...props} />
);
export const DialogDescription = ({
  className,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Description>) => (
  <DialogPrimitive.Description
    className={cn("text-sm text-[var(--polis-muted)]", className)}
    {...props}
  />
);
export const DialogContent = React.forwardRef<
  React.ComponentRef<typeof DialogPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Content>
>(({ className, children, ...props }, ref) => (
  <DialogPrimitive.Portal>
    <DialogPrimitive.Overlay className="fixed inset-0 z-[90] bg-black/60 backdrop-blur-sm" />
    <DialogPrimitive.Content
      ref={ref}
      className={cn(
        "polis-dialog bevel-dialog fixed left-1/2 top-[10dvh] z-[91] max-h-[calc(100dvh-24px)] w-[min(620px,calc(100vw-24px))] -translate-x-1/2 overflow-y-auto overscroll-contain rounded-2xl border border-[var(--polis-border)] bg-[var(--polis-glass-strong)] p-5 text-[var(--polis-text)] shadow-2xl backdrop-blur-xl focus:outline-none",
        className,
      )}
      {...props}
    >
      {children}
      <DialogPrimitive.Close
        aria-label="Close dialog"
        className="absolute end-2 top-2 grid size-10 place-items-center rounded-full text-[var(--polis-muted)] transition hover:bg-[var(--polis-surface-2)] hover:text-[var(--polis-text)]"
      >
        <X className="size-4" />
      </DialogPrimitive.Close>
    </DialogPrimitive.Content>
  </DialogPrimitive.Portal>
));
DialogContent.displayName = "DialogContent";

export interface DialogProps {
  open: boolean;
  onClose: () => void;
  label: string;
  children: React.ReactNode;
  className?: string;
}

export function Dialog({ open, onClose, label, children, className }: DialogProps) {
  return (
    <DialogRoot open={open} onOpenChange={(next) => !next && onClose()}>
      <DialogContent aria-label={label} className={className}>
        <DialogTitle className="sr-only">{label}</DialogTitle>
        {children}
      </DialogContent>
    </DialogRoot>
  );
}

/** Sheet is a Dialog variant anchored as a panel (same legacy API). */
export function Sheet(props: DialogProps) {
  return (
    <Dialog
      {...props}
      className={cn("sm:w-[min(560px,calc(100vw-24px))]", props.className)}
    />
  );
}
