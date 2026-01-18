import React from 'react';
import { cn } from '../../utils/cn';

export const Input = React.forwardRef(({ className, type, label, error, ...props }, ref) => {
  return (
    <div className="w-full">
      {label && <label className="text-sm font-medium text-[var(--color-text-secondary)] mb-1.5 block">{label}</label>}
      <input
        type={type}
        className={cn(
          'flex h-10 w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 text-sm ring-offset-white file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-gray-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)] focus-visible:ring-offset-0 disabled:cursor-not-allowed disabled:opacity-50 transition-all duration-200',
          error && 'border-[var(--color-error)] focus-visible:ring-[var(--color-error)]',
          className
        )}
        ref={ref}
        {...props}
      />
      {error && <p className="text-xs text-[var(--color-error)] mt-1">{error}</p>}
    </div>
  );
});

Input.displayName = 'Input';
