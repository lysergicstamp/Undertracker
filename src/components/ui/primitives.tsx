import * as React from "react";
import { cn } from "@/lib/utils";

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost" | "danger" | "outline";
  size?: "sm" | "md" | "lg";
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", size = "md", ...props }, ref) => {
    const variants: Record<NonNullable<ButtonProps["variant"]>, string> = {
      primary:
        "bg-[#8B1E2D] text-[#F2F2F2] hover:bg-[#B52A3A] border border-[#B52A3A]/50 shadow-[0_0_24px_-6px_rgba(181,42,58,0.45)]",
      secondary:
        "bg-[#191919] text-[#F2F2F2] hover:bg-[#242426] border border-white/10",
      outline:
        "bg-transparent text-[#F2F2F2] hover:bg-white/5 border border-white/15 hover:border-white/30",
      ghost:
        "bg-transparent text-[#A1A1A1] hover:text-[#F2F2F2] hover:bg-white/5 border border-transparent",
      danger:
        "bg-red-950/70 text-red-200 hover:bg-red-900/80 border border-red-700/40",
    };

    const sizes: Record<NonNullable<ButtonProps["size"]>, string> = {
      sm: "h-8 px-3 text-xs rounded-lg gap-1.5",
      md: "h-10 px-4 text-sm rounded-xl gap-2",
      lg: "h-11 px-6 text-sm rounded-xl gap-2",
    };

    return (
      <button
        ref={ref}
        className={cn(
          "inline-flex items-center justify-center font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B52A3A] focus-visible:ring-offset-2 focus-visible:ring-offset-[#090909] disabled:opacity-50 disabled:pointer-events-none cursor-pointer",
          variants[variant],
          sizes[size],
          className
        )}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export function Badge({
  children,
  className,
  variant = "default",
}: {
  children: React.ReactNode;
  className?: string;
  variant?: "default" | "accent" | "muted" | "demo";
}) {
  const styles = {
    default: "bg-white/[0.06] text-[#F2F2F2] border-white/10",
    accent: "bg-[#8B1E2D]/30 text-[#F5C2C7] border-[#B52A3A]/45",
    muted: "bg-[#191919] text-[#A1A1A1] border-white/10",
    demo: "bg-amber-500/10 text-amber-200/90 border-amber-400/25",
  };
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-medium tracking-wide",
        styles[variant],
        className
      )}
    >
      {children}
    </span>
  );
}

export const Input = React.forwardRef<
  HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement>
>(({ className, ...props }, ref) => (
  <input
    ref={ref}
    className={cn(
      "w-full rounded-xl border border-white/10 bg-[#121212] px-3.5 py-2.5 text-sm text-[#F2F2F2] placeholder:text-[#707076] transition-colors focus:border-[#B52A3A] focus:outline-none focus:ring-1 focus:ring-[#B52A3A] disabled:opacity-50",
      className
    )}
    {...props}
  />
));
Input.displayName = "Input";

export const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.TextareaHTMLAttributes<HTMLTextAreaElement>
>(({ className, ...props }, ref) => (
  <textarea
    ref={ref}
    className={cn(
      "w-full rounded-xl border border-white/10 bg-[#121212] px-3.5 py-2.5 text-sm text-[#F2F2F2] placeholder:text-[#707076] transition-colors focus:border-[#B52A3A] focus:outline-none focus:ring-1 focus:ring-[#B52A3A] disabled:opacity-50",
      className
    )}
    {...props}
  />
));
Textarea.displayName = "Textarea";

export const Select = React.forwardRef<
  HTMLSelectElement,
  React.SelectHTMLAttributes<HTMLSelectElement>
>(({ className, children, ...props }, ref) => (
  <select
    ref={ref}
    className={cn(
      "w-full rounded-xl border border-white/10 bg-[#121212] px-3.5 py-2.5 text-sm text-[#F2F2F2] transition-colors focus:border-[#B52A3A] focus:outline-none focus:ring-1 focus:ring-[#B52A3A] disabled:opacity-50",
      className
    )}
    {...props}
  >
    {children}
  </select>
));
Select.displayName = "Select";
