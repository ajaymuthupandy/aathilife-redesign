import type { ImgHTMLAttributes } from 'react';
import { sized, srcSet } from '@/lib/image';

interface Props extends Omit<ImgHTMLAttributes<HTMLImageElement>, 'src' | 'srcSet'> {
  src?: string | null;
  alt: string;
  /** intrinsic dimensions — reserve layout space (no CLS) */
  w?: number;
  h?: number;
  /** largest width worth requesting */
  max?: number;
  sizes?: string;
  priority?: boolean;
}

/** Responsive, lazy image with a graceful placeholder when an original asset is missing. */
export function Img({ src, alt, w, h, max = 1600, sizes = '100vw', priority, className, ...rest }: Props) {
  if (!src) {
    return (
      <span className={`img-missing ${className || ''}`} role="img" aria-label={alt || 'Image unavailable'}>
        <span>AathiLife</span>
      </span>
    );
  }
  return (
    <img
      src={sized(src, Math.min(max, 1000))}
      srcSet={srcSet(src, max)}
      sizes={sizes}
      alt={alt}
      width={w || undefined}
      height={h || undefined}
      loading={priority ? 'eager' : 'lazy'}
      decoding={priority ? 'sync' : 'async'}
      // @ts-expect-error — fetchpriority is valid HTML, typed in newer React
      fetchpriority={priority ? 'high' : undefined}
      className={className}
      {...rest}
    />
  );
}
