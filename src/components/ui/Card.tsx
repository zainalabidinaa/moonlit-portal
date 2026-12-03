import { HTMLAttributes } from 'react';

export function Card({ children, className = '', ...rest }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={`surface-raised rounded-2xl ${className}`} {...rest}>
      {children}
    </div>
  );
}
