import * as React from "react";
import { IconChevronDown } from "@tabler/icons-react";
import { cn } from "@/lib/utils";

interface AccordionContextValue {
  openItems: string[];
  toggleItem: (value: string) => void;
}

const AccordionContext = React.createContext<AccordionContextValue | null>(null);
const AccordionItemContext = React.createContext<{ value: string; isOpen: boolean } | null>(null);

interface AccordionProps extends React.HTMLAttributes<HTMLDivElement> {
  type?: "single" | "multiple";
  defaultValue?: string | string[];
  collapsible?: boolean;
}

export function Accordion({
  type = "single",
  defaultValue,
  collapsible = true,
  className,
  children,
  ...props
}: AccordionProps) {
  const [openItems, setOpenItems] = React.useState<string[]>(() => {
    if (Array.isArray(defaultValue)) return defaultValue;
    if (typeof defaultValue === "string" && defaultValue) return [defaultValue];
    return [];
  });

  const toggleItem = React.useCallback(
    (value: string) => {
      setOpenItems((prev) => {
        const isOpen = prev.includes(value);
        if (type === "single") {
          if (isOpen) return collapsible ? [] : prev;
          return [value];
        }
        return isOpen ? prev.filter((item) => item !== value) : [...prev, value];
      });
    },
    [type, collapsible]
  );

  return (
    <AccordionContext.Provider value={{ openItems, toggleItem }}>
      <div
        className={cn("divide-y divide-[var(--border)] border-y border-[var(--border)]", className)}
        {...props}
      >
        {children}
      </div>
    </AccordionContext.Provider>
  );
}

interface AccordionItemProps extends React.HTMLAttributes<HTMLDivElement> {
  value: string;
}

export const AccordionItem = React.forwardRef<HTMLDivElement, AccordionItemProps>(
  ({ value, className, children, ...props }, ref) => {
    const ctx = React.useContext(AccordionContext);
    if (!ctx) throw new Error("AccordionItem must be used inside <Accordion />.");
    const isOpen = ctx.openItems.includes(value);

    return (
      <AccordionItemContext.Provider value={{ value, isOpen }}>
        <div
          ref={ref}
          data-state={isOpen ? "open" : "closed"}
          className={cn("py-0", className)}
          {...props}
        >
          {children}
        </div>
      </AccordionItemContext.Provider>
    );
  }
);
AccordionItem.displayName = "AccordionItem";

export const AccordionTrigger = React.forwardRef<
  HTMLButtonElement,
  React.ButtonHTMLAttributes<HTMLButtonElement>
>(({ className, children, onClick, ...props }, ref) => {
  const rootCtx = React.useContext(AccordionContext);
  const itemCtx = React.useContext(AccordionItemContext);
  if (!rootCtx || !itemCtx) {
    throw new Error("AccordionTrigger must be used inside <AccordionItem />.");
  }

  return (
    <button
      ref={ref}
      type="button"
      aria-expanded={itemCtx.isOpen}
      data-state={itemCtx.isOpen ? "open" : "closed"}
      onClick={(e) => {
        rootCtx.toggleItem(itemCtx.value);
        onClick?.(e);
      }}
      className={cn(
        "flex w-full cursor-pointer items-center justify-between gap-4 py-4 text-left text-[15px] font-medium text-[var(--text-primary)] transition-colors hover:text-[var(--text-secondary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]",
        className
      )}
      {...props}
    >
      <span className="min-w-0 flex-1">{children}</span>
      <IconChevronDown
        className={cn(
          "h-4 w-4 shrink-0 text-[var(--text-muted)] transition-transform duration-200 ease-out",
          itemCtx.isOpen && "rotate-180 text-[var(--text-primary)]"
        )}
        stroke={1.75}
        aria-hidden="true"
      />
    </button>
  );
});
AccordionTrigger.displayName = "AccordionTrigger";

export const AccordionContent = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, children, ...props }, ref) => {
  const itemCtx = React.useContext(AccordionItemContext);
  if (!itemCtx) {
    throw new Error("AccordionContent must be used inside <AccordionItem />.");
  }

  if (!itemCtx.isOpen) return null;

  return (
    <div
      ref={ref}
      className={cn("pb-5 pr-8 text-[14px] leading-relaxed text-[var(--text-secondary)]", className)}
      {...props}
    >
      {children}
    </div>
  );
});
AccordionContent.displayName = "AccordionContent";
