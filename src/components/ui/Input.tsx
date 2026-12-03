import { InputHTMLAttributes, forwardRef } from 'react';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, className = '', id, ...rest }, ref) => (
    <div className="flex flex-col gap-1.5">
      {label && <label htmlFor={id} className="text-[13.5px] font-medium text-muted">{label}</label>}
      <input
        id={id}
        ref={ref}
        className={`h-[46px] w-full rounded-xl border bg-white/[.025] px-3.5 text-[15px] text-text shadow-[inset_0_1px_0_rgba(255,255,255,.03)] outline-none transition-[border-color,box-shadow,background] placeholder:text-faint focus:bg-white/[.04] focus:shadow-[0_0_0_4px_rgba(143,179,255,.12)]
          ${error ? 'border-red-400 focus:border-red-500' : 'border-white/[.08] hover:border-white/[.14] focus:border-accent/70'} ${className}`}
        {...rest}
      />
      {error && <p className="text-xs text-red-400">{error}</p>}
    </div>
  )
);
Input.displayName = 'Input';
