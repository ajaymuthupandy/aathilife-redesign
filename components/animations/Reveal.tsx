'use client';
import { useRef, type ElementType, type ReactNode, type ComponentPropsWithoutRef } from 'react';
import { useReveals } from './hooks';

type Props<T extends ElementType> = { as?: T; children: ReactNode; deps?: unknown[] } & Omit<ComponentPropsWithoutRef<T>, 'as' | 'children'>;

/**
 * Motion boundary for server-rendered markup: wires every data-reveal*,
 * data-stagger and data-parallax element inside it (see animations/hooks.ts).
 */
export function Reveal<T extends ElementType = 'div'>({ as, children, deps = [], ...rest }: Props<T>) {
  const ref = useRef<HTMLElement>(null);
  useReveals(ref, deps);
  const Tag = (as || 'div') as ElementType;
  return (
    <Tag ref={ref} {...rest}>
      {children}
    </Tag>
  );
}
