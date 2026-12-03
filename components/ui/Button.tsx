import type { ButtonHTMLAttributes } from "react";

type Variant = "primary" | "secondary" | "quiet";

const base =
  "inline-flex items-center justify-center gap-1.5 font-bold transition-[box-shadow,transform] duration-100 disabled:cursor-not-allowed disabled:opacity-50";

const variants: Record<Variant, string> = {
  primary:
    "rounded-lg border-[1.5px] border-ink bg-memo px-4 py-3 text-base text-ink shadow-sticker active:translate-x-[2px] active:translate-y-[2px] active:shadow-sticker-pressed disabled:active:translate-x-0 disabled:active:translate-y-0 disabled:active:shadow-sticker",
  secondary: "rounded-lg border-[1.5px] border-ink bg-memo px-4 py-3 text-base text-ink active:bg-paper",
  quiet: "px-1 py-1 text-sm text-ink underline decoration-[1.5px] underline-offset-4 active:text-ink-soft",
};

export function buttonClass(variant: Variant = "primary", extra = ""): string {
  return `${base} ${variants[variant]} ${extra}`.trim();
}

export function Button({
  variant = "primary",
  className = "",
  type = "button",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }) {
  return <button type={type} className={buttonClass(variant, className)} {...props} />;
}
