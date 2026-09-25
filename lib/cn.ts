import { extendTailwindMerge } from 'tailwind-merge';

/**
 * Conflict-aware class joining: when a component's base classes and the
 * caller's classes set the same property (e.g. `min-h-12` vs `min-h-[46px]`),
 * the caller's class wins regardless of stylesheet order. Taught the design
 * system's custom tokens from app/globals.css.
 */
const merge = extendTailwindMerge({
  extend: {
    theme: {
      text: ['2xs', 'md', 'h4', 'h3', 'h2', 'h1', 'display'],
      tracking: ['label', 'eyebrow'],
      radius: ['card', 'panel', 'arch'],
      shadow: ['soft', 'lift'],
      ease: ['silk', 'in-out-silk'],
      spacing: ['gutter', 'section', 'section-tight', 'header'],
      breakpoint: ['xs', 'nav'],
    },
  },
});

export function cn(...parts: (string | false | null | undefined)[]) {
  return merge(parts.filter(Boolean).join(' '));
}
