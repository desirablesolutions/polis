import * as React from "react";
import { Check, Copy } from "lucide-react";
import { cn } from "../services/utils";
import { Button, type ButtonProps } from "./button";

export interface CopyButtonProps extends Omit<ButtonProps, "onCopy"> {
  text?: string;
  /** Alias for text (other builders). */
  value?: string;
  label?: string;
  copiedLabel?: string;
  onCopy?: () => void;
}

/** Cult UI Copy Button pattern: clipboard write with check-flip feedback. */
export function CopyButton({
  text,
  value,
  children,
  label = "Copy",
  copiedLabel = "Copied",
  onCopy,
  className,
  ...props
}: CopyButtonProps) {
  const [copied, setCopied] = React.useState(false);
  React.useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(timer);
  }, [copied]);

  return (
    <Button
      aria-live="polite"
      className={cn(copied && "border-teal-300/60 text-teal-300", className)}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text ?? value ?? "");
          setCopied(true);
          onCopy?.();
        } catch {
          setCopied(false);
        }
      }}
      {...props}
    >
      {copied ? <Check aria-hidden /> : <Copy aria-hidden />}
      {copied ? copiedLabel : (children ?? label)}
    </Button>
  );
}
