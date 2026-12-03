import { useId, type InputHTMLAttributes, type ReactNode } from "react";

/** 입력칸, 셀렉트, 텍스트영역이 함께 쓰는 모양 */
export const fieldClass =
  "w-full rounded-lg border-[1.5px] border-ink bg-memo px-3 py-3 text-base text-ink outline-none placeholder:text-ink-soft focus:ring-2 focus:ring-hl focus:ring-offset-0 aria-[invalid=true]:border-hl-pink";

export const labelClass = "text-sm font-bold text-ink";

export function FieldError({ id, children }: { id?: string; children: ReactNode }) {
  return (
    <p id={id} role="alert" className="text-sm text-ink">
      <span className="hl-under-pink">{children}</span>
    </p>
  );
}

export function TextField({
  label,
  hint,
  error,
  trailing,
  className = "",
  ...props
}: InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  hint?: string;
  error?: string | null;
  /** 입력칸 오른쪽 안에 들어가는 버튼 (예: 비밀번호 보기) */
  trailing?: ReactNode;
}) {
  const id = useId();
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  const describedBy = [hint ? hintId : null, error ? errorId : null].filter(Boolean).join(" ") || undefined;
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className={labelClass}>
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={`${fieldClass} ${trailing ? "pr-12" : ""} ${className}`}
          {...props}
        />
        {trailing && <div className="absolute inset-y-0 right-1 flex items-center">{trailing}</div>}
      </div>
      {hint && (
        <p id={hintId} className="text-xs text-ink-soft">
          {hint}
        </p>
      )}
      {error && <FieldError id={errorId}>{error}</FieldError>}
    </div>
  );
}
