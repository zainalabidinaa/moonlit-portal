import { ButtonHTMLAttributes } from 'react';
import { ThinkingOrb } from 'thinking-orbs';

type Variant = 'primary' | 'accent' | 'secondary' | 'ghost' | 'danger';
type Size = 'sm' | 'md' | 'lg';

/** Class names live in index.css (.btn-*), so links styled as buttons can share them. */
const variantClasses: Record<Variant, string> = {
  primary: 'btn-primary',
  accent: 'btn-accent',
  secondary: 'btn-tint',
  ghost: 'btn-glass',
  danger: 'btn-danger',
};

const sizeClasses: Record<Size, string> = {
  sm: 'btn-sm',
  md: '',
  lg: 'btn-lg',
};

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  loading?: boolean;
}

export function Button({ variant = 'primary', size = 'md', loading, children, className = '', disabled, ...rest }: ButtonProps) {
  return (
    <button
      className={`btn ${variantClasses[variant]} ${sizeClasses[size]} ${className}`}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...rest}
    >
      {loading && <ThinkingOrb state="working" size={20} theme={variant === 'primary' || variant === 'accent' ? 'light' : 'dark'} aria-hidden="true" />}
      {children}
    </button>
  );
}
