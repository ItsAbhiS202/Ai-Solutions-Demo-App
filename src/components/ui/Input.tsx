import React from 'react';
import { cn } from '@/utils/cn';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  hint?: string;
  error?: string;
  leftIcon?: React.ReactNode;
  rightSlot?: React.ReactNode;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, hint, error, leftIcon, rightSlot, id, ...props }, ref) => {
    const generatedId = React.useId();
    const inputId = id ?? generatedId;
    return (
      <div className="flex flex-col gap-1.5 w-full">
        {label && (
          <label htmlFor={inputId} className="text-xs font-semibold text-heading tracking-wide">
            {label}
          </label>
        )}
        <div className="relative flex items-center">
          {leftIcon && (
            <span className="pointer-events-none absolute left-3 text-muted flex items-center">
              {leftIcon}
            </span>
          )}
          <input
            ref={ref}
            id={inputId}
            className={cn(
              'h-10 w-full rounded-xl border bg-elevated px-3.5 text-sm text-heading placeholder:text-muted',
              'transition-colors duration-150 focus:outline-none focus:border-accent-500 focus:ring-3 focus:ring-[var(--accent-ring)]',
              error ? 'border-danger-solid' : 'border-border-default hover:border-border-strong',
              leftIcon && 'pl-9',
              rightSlot && 'pr-10',
              className
            )}
            {...props}
          />
          {rightSlot && <span className="absolute right-2.5 flex items-center">{rightSlot}</span>}
        </div>
        {error ? (
          <p className="text-xs text-danger-text">{error}</p>
        ) : (
          hint && <p className="text-xs text-muted">{hint}</p>
        )}
      </div>
    );
  }
);
Input.displayName = 'Input';

export interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  hint?: string;
  error?: string;
}

export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  ({ className, label, hint, error, id, children, ...props }, ref) => {
    const generatedId = React.useId();
    const selectId = id ?? generatedId;
    return (
      <div className="flex flex-col gap-1.5 w-full">
        {label && (
          <label htmlFor={selectId} className="text-xs font-semibold text-heading tracking-wide">
            {label}
          </label>
        )}
        <select
          ref={ref}
          id={selectId}
          className={cn(
            'h-10 w-full rounded-xl border bg-elevated px-3 text-sm text-heading',
            'transition-colors duration-150 focus:outline-none focus:border-accent-500 focus:ring-3 focus:ring-[var(--accent-ring)]',
            error ? 'border-danger-solid' : 'border-border-default hover:border-border-strong',
            className
          )}
          {...props}
        >
          {children}
        </select>
        {error ? (
          <p className="text-xs text-danger-text">{error}</p>
        ) : (
          hint && <p className="text-xs text-muted">{hint}</p>
        )}
      </div>
    );
  }
);
Select.displayName = 'Select';

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  hint?: string;
  error?: string;
}

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, label, hint, error, id, ...props }, ref) => {
    const generatedId = React.useId();
    const textareaId = id ?? generatedId;
    return (
      <div className="flex flex-col gap-1.5 w-full">
        {label && (
          <label htmlFor={textareaId} className="text-xs font-semibold text-heading tracking-wide">
            {label}
          </label>
        )}
        <textarea
          ref={ref}
          id={textareaId}
          className={cn(
            'min-h-[88px] w-full rounded-xl border bg-elevated px-3.5 py-2.5 text-sm text-heading placeholder:text-muted resize-y',
            'transition-colors duration-150 focus:outline-none focus:border-accent-500 focus:ring-3 focus:ring-[var(--accent-ring)]',
            error ? 'border-danger-solid' : 'border-border-default hover:border-border-strong',
            className
          )}
          {...props}
        />
        {error ? (
          <p className="text-xs text-danger-text">{error}</p>
        ) : (
          hint && <p className="text-xs text-muted">{hint}</p>
        )}
      </div>
    );
  }
);
Textarea.displayName = 'Textarea';
