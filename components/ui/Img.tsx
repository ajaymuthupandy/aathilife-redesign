import Image from 'next/image';
import { cn } from '@/lib/cn';

interface Props {
  src?: string | null;
  alt: string;
  /** intrinsic size (reserves layout space); omit with `fill` */
  w?: number;
  h?: number;
  /** cover the positioned parent */
  fill?: boolean;
  sizes?: string;
  /** above-the-fold image: eager + high fetch priority */
  priority?: boolean;
  className?: string;
  /** e.g. data-parallax for the motion system */
  [data: `data-${string}`]: string | undefined;
}

const isRemote = (src: string) => /^https?:|^\/\//.test(src);

/**
 * Responsive image. Product photography (Shopify CDN) is resized by the CDN
 * through the custom loader; local AathiLife assets are already optimised WebP
 * and are served as-is. Shows a quiet placeholder if an original is missing.
 */
export function Img({ src, alt, w, h, fill, sizes = '100vw', priority, className, ...data }: Props) {
  if (!src) {
    return (
      <span
        role="img"
        aria-label={alt || 'Image unavailable'}
        className={cn('absolute inset-0 grid place-items-center bg-[linear-gradient(145deg,var(--color-paper-2),var(--color-stone))] font-display text-lg text-muted italic', className)}
      >
        AathiLife
      </span>
    );
  }
  const remote = isRemote(src);
  const common = {
    src: src.startsWith('//') ? `https:${src}` : src,
    alt,
    sizes,
    className: cn(fill && 'object-cover', className),
    unoptimized: !remote,
    ...data,
    ...(priority ? { loading: 'eager' as const, fetchPriority: 'high' as const } : {}),
  };
  if (fill || !w || !h) return <Image {...common} alt={alt} fill />;
  return <Image {...common} alt={alt} width={w} height={h} />;
}
