import Image from 'next/image';
import Link from 'next/link';
import { assets } from '@/lib/assets';
import { EMBLEM_SMALL } from '@/lib/local-image';
import { cn } from '@/lib/cn';

/**
 * Original AathiLife emblem + wordmark (as in the live header). The emblem is
 * never redrawn or distorted; on dark backgrounds it is rendered in paper white.
 */
export function Logo({ light, className, onClick }: { light?: boolean; className?: string; onClick?: () => void }) {
  const { logo } = assets;
  return (
    <Link href="/" aria-label="AathiLife — home" onClick={onClick} className={cn('inline-flex flex-none items-center gap-2.5', className)}>
      <Image
        src={EMBLEM_SMALL}
        width={logo.w}
        height={logo.h}
        alt=""
        unoptimized
        preload
        className={cn('size-[38px] object-contain transition-[filter] duration-500 xs:size-[46px]', light && 'brightness-0 invert')}
      />
      <span className="font-display text-[1.4rem] leading-none font-semibold tracking-[-0.01em] xs:text-[1.65rem]">AathiLife</span>
    </Link>
  );
}
