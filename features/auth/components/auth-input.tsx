import { forwardRef, InputHTMLAttributes, ReactNode } from 'react';

interface AuthInputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  icon?: ReactNode;
  rightSlot?: ReactNode;
  endAdornment?: ReactNode;
  error?: string;
}

export const AuthInput = forwardRef<HTMLInputElement, AuthInputProps>(function AuthInput(
  { label, icon, rightSlot, endAdornment, error, className, ...props },
  ref,
) {
  return (
    <label className="mb-4 block last:mb-0">
      <span className="mb-1.5 flex items-center justify-between text-sm font-medium text-landing-ink">
        {label}
        {rightSlot}
      </span>
      <span className="flex items-center gap-2 rounded-xl bg-landing-bg-alt px-3.5 py-2.5 focus-within:ring-2 focus-within:ring-landing-accent/40">
        {icon && <span className="text-landing-ink-soft">{icon}</span>}
        <input
          ref={ref}
          className={`w-full bg-transparent text-sm text-landing-ink placeholder:text-landing-ink-soft/60 focus:outline-none ${className ?? ''}`}
          {...props}
        />
        {endAdornment}
      </span>
      {error && <span className="mt-1.5 block text-[11px] text-red-500">{error}</span>}
    </label>
  );
});
