import Link from 'next/link';
import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ComponentProps } from 'react';
import { cn } from '@/lib/cn';
import { Icon } from './Icon';

export type ButtonVariant = 'solid' | 'outline' | 'gold' | 'light' | 'lightSolid';
export interface ButtonStyle {
  variant?: ButtonVariant;
  size?: 'md' | 'sm';
  block?: boolean;
  className?: string;
}

/* Pill button with an ink "fill" that rises on hover (the ::before layer). */
const base =
  'group/btn relative isolate inline-flex items-center justify-center gap-2.5 rounded-full border text-center text-xs leading-snug font-semibold uppercase tracking-label text-balance xs:whitespace-nowrap overflow-hidden ' +
  'transition-[color,border-color,background-color] duration-500 ease-silk ' +
  "before:absolute before:inset-0 before:-z-10 before:rounded-[inherit] before:translate-y-[101%] before:transition-transform before:duration-[550ms] before:ease-silk before:content-[''] " +
  'hover:before:translate-y-0 focus-visible:before:translate-y-0 ' +
  'disabled:pointer-events-none disabled:opacity-45 aria-disabled:pointer-events-none aria-disabled:opacity-45';

const variants: Record<ButtonVariant, string> = {
  solid: 'bg-forest border-forest text-on-dark before:bg-forest-deep hover:border-forest-deep',
  outline: 'border-ink/60 text-ink before:bg-forest hover:border-forest hover:text-on-dark focus-visible:text-on-dark',
  gold: 'bg-gold-ink border-gold-ink text-white before:bg-wood-deep hover:border-wood-deep',
  light: 'border-on-dark/60 text-on-dark before:bg-on-dark hover:border-on-dark hover:text-forest focus-visible:text-forest',
  lightSolid: 'bg-on-dark border-on-dark text-forest before:bg-gold-soft hover:border-gold-soft hover:text-forest-deep',
};

export const buttonClass = ({ variant = 'outline', size = 'md', block, className }: ButtonStyle = {}) =>
  cn(base, variants[variant], size === 'sm' ? 'min-h-10 px-4.5 py-2' : 'min-h-12 px-6.5 py-3', block && 'w-full', className);

/** Trailing arrow that nudges forward on hover. */
export const Arrow = ({ size = 16 }: { size?: number }) => (
  <Icon name="arrow" width={size} height={size} className="transition-transform duration-500 ease-silk group-hover/btn:translate-x-1" />
);

export function Button({ variant, size, block, className, type = 'button', ...rest }: ButtonStyle & ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button type={type} className={buttonClass({ variant, size, block, className })} {...rest} />;
}

export function ButtonLink({ variant, size, block, className, ...rest }: ButtonStyle & ComponentProps<typeof Link>) {
  return <Link className={buttonClass({ variant, size, block, className })} {...rest} />;
}

/** Button-styled external/plain anchor (checkout, WhatsApp, tel:, mailto:). */
export function ButtonA({ variant, size, block, className, ...rest }: ButtonStyle & AnchorHTMLAttributes<HTMLAnchorElement>) {
  return <a className={buttonClass({ variant, size, block, className })} {...rest} />;
}

/** Underlined uppercase text link; the underline retracts on hover. */
export const textLinkClass = (className?: string) =>
  cn(
    'inline-flex items-center gap-2 pb-1 text-xs font-semibold uppercase tracking-label',
    'bg-[linear-gradient(currentColor,currentColor)] bg-no-repeat [background-position:0_100%] [background-size:100%_1px]',
    'transition-[background-size] duration-500 ease-silk hover:[background-position:100%_100%] hover:[background-size:0_1px]',
    className,
  );

export function TextLink({ className, children, ...rest }: ComponentProps<typeof Link>) {
  return (
    <Link className={textLinkClass(className)} {...rest}>
      {children}
    </Link>
  );
}

/** Round icon button (callers may reposition or hide it; cn() resolves conflicts). */
export const iconButtonClass = (className?: string) =>
  cn('relative inline-grid size-11 flex-none place-items-center rounded-full transition-colors duration-300 hover:bg-ink/6 [&>svg]:size-[21px]', className);
