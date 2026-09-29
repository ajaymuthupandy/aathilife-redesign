import Image from 'next/image';
import { cn } from '@/lib/cn';
import { LOCAL_RESIZABLE } from '@/lib/local-image';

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
/** Shopify photos and local photos with pre-built widths go through the loader; other local files (logos) are served as-is. */
const resizable = (src: string) => isRemote(src) || LOCAL_RESIZABLE.test(src);

/**
 * Responsive image. Product photography (Shopify CDN) is resized by the CDN
 * through the custom loader; local AathiLife photos are served from pre-built
 * width buckets (lib/local-image.ts). Shows a quiet placeholder if an original is missing.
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
  const common = {
    src: src.startsWith('//') ? `https:${src}` : src,
    alt,
    sizes,
    className: cn(fill && 'object-cover', className),
    unoptimized: !resizable(src),
    ...data,
    ...(priority ? { loading: 'eager' as const, fetchPriority: 'high' as const } : {}),
  };
  if (fill || !w || !h) return <Image {...common} alt={alt} fill />;
  return <Image {...common} alt={alt} width={w} height={h} />;
}
