import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";

interface LogoProps {
  to?: string;
  className?: string;
  imgClassName?: string;
}

export function Logo({ to = "/", className, imgClassName }: LogoProps) {
  const image = (
    <img
      src="/quitly-logo.svg"
      alt="Quitly"
      className={cn("h-7 w-auto object-contain select-none", imgClassName)}
    />
  );

  if (!to) {
    return <span className={cn("inline-flex items-center", className)}>{image}</span>;
  }

  return (
    <Link
      to={to}
      aria-label="Quitly home"
      className={cn(
        "inline-flex w-fit shrink-0 items-center rounded-[8px] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent)]",
        className
      )}
    >
      {image}
    </Link>
  );
}
