import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from 'react';
import { cn } from '@/lib/cn';

export const controlClass = (className?: string) =>
  cn(
    'w-full min-h-[50px] rounded-sm border border-line-strong bg-white/60 px-4 py-3 text-base text-ink placeholder:text-muted-2',
    'transition-[border-color,background-color] duration-300 focus:border-forest focus:bg-white focus:outline-none',
    'aria-invalid:border-danger aria-invalid:bg-white',
    className,
  );

const selectBg =
  "appearance-none pr-11 bg-[url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8' fill='none' stroke='%231a221c' stroke-width='1.5'%3E%3Cpath d='M1 1.5l5 5 5-5'/%3E%3C/svg%3E\")] bg-no-repeat [background-position:right_16px_center]";

export const selectClass = (className?: string) => controlClass(cn(selectBg, className));

/** Compact pill select used in listing toolbars. */
export const pillSelectClass = (className?: string) =>
  cn(selectBg, 'min-h-10 w-auto rounded-full border border-line-strong bg-transparent py-1.5 pl-3.5 text-sm text-ink focus:border-forest focus:outline-none', className);

export function Field({ label, htmlFor, error, hint, className, children }: { label: string; htmlFor: string; error?: string | null; hint?: ReactNode; className?: string; children: ReactNode }) {
  return (
    <div className={cn('flex flex-col gap-2', className)}>
      <label htmlFor={htmlFor} className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-2">
        {label}
      </label>
      {children}
      {error ? (
        <p id={`${htmlFor}-error`} className="text-sm font-medium text-danger">
          {error}
        </p>
      ) : hint ? (
        <p className="text-sm text-muted">{hint}</p>
      ) : null}
    </div>
  );
}

export const Input = ({ className, ...rest }: InputHTMLAttributes<HTMLInputElement>) => <input className={controlClass(className)} {...rest} />;
export const Textarea = ({ className, ...rest }: TextareaHTMLAttributes<HTMLTextAreaElement>) => <textarea className={controlClass(cn('min-h-[140px] resize-y', className))} {...rest} />;
export const Select = ({ className, ...rest }: SelectHTMLAttributes<HTMLSelectElement>) => <select className={selectClass(className)} {...rest} />;
