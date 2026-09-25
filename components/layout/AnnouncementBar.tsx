import Link from 'next/link';
import { site } from '@/content/site';
import { Icon } from '@/components/ui/Icon';

export function AnnouncementBar() {
  return (
    <div className="relative z-60 h-[30px] bg-forest-deep text-2xs tracking-[0.1em] text-on-dark lg:h-[34px] lg:text-xs">
      <div className="wrap flex h-full items-center justify-center gap-6 lg:justify-between">
        <p className="flex items-center gap-2 truncate font-medium uppercase">
          <Icon name="sparkle" width={12} height={12} className="flex-none text-gold-soft" /> {site.announcement}
        </p>
        <div className="hidden gap-5.5 text-on-dark-muted lg:flex">
          <a href={site.whatsapp} target="_blank" rel="noopener noreferrer" className="hover:text-on-dark">
            WhatsApp support: {site.whatsappLabel}
          </a>
          <Link href="/account/orders" className="hover:text-on-dark">
            My orders
          </Link>
          <Link href="/account/orders" className="hover:text-on-dark">
            Track order
          </Link>
        </div>
      </div>
    </div>
  );
}
