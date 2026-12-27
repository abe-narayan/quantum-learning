import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils";

export type ButtonProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, "type" | "disabled" | "className" | "children"> & {
  /** `primary` is the solid one, at most one per screen. `secondary` is
   *  underlined text. */
  variant?: "primary" | "secondary";
  className?: string;
  children: ReactNode;
};

export function Button({ variant = "primary", className, children, ...rest }: ButtonProps) {
  return (
    <button type="button" className={cn(variant === "primary" ? "btn" : "btn-text", className)} {...rest}>
      {children}
    </button>
  );
}
