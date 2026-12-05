import { Check, Copy } from "lucide-react";
import { Button, type ButtonProps } from "./button";
import { Tooltip, TooltipContent, TooltipTrigger } from "./tooltip";
import { useCopy } from "@/hooks/use-copy";
import { cn } from "@/lib/utils";

interface CopyButtonProps extends Omit<ButtonProps, "onClick"> {
  value: string;
  label?: string;
  iconOnly?: boolean;
  toastMessage?: string;
}

export function CopyButton({
  value,
  label = "Copy",
  iconOnly = false,
  toastMessage = "Link copied to clipboard",
  variant = "secondary",
  size = iconOnly ? "icon-sm" : "sm",
  className,
  ...props
}: CopyButtonProps) {
  const { copied, copy } = useCopy(1500);

  const button = (
    <Button
      type="button"
      variant={variant}
      size={size}
      onClick={() => copy(value, toastMessage)}
      aria-label={copied ? "Copied" : label}
      className={cn(
        copied && "border-[#bbf7d0] bg-[var(--success-soft)] text-[var(--success)] hover:bg-[var(--success-soft)]",
        className
      )}
      {...props}
    >
      {copied ? (
        <Check className="h-3.5 w-3.5 transition-transform duration-150 ease-out" aria-hidden="true" />
      ) : (
        <Copy className="h-3.5 w-3.5 transition-transform duration-150 ease-out" aria-hidden="true" />
      )}
      {!iconOnly && <span>{copied ? "Copied" : label}</span>}
    </Button>
  );

  if (iconOnly) {
    return (
      <Tooltip>
        <TooltipTrigger asChild>{button}</TooltipTrigger>
        <TooltipContent>{copied ? "Copied" : "Copy short link"}</TooltipContent>
      </Tooltip>
    );
  }

  return button;
}
