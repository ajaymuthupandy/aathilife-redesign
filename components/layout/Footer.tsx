import Image from 'next/image';
import Link from 'next/link';
import { footerNav } from '@/content/navigation';
import { site } from '@/content/site';
import { assets } from '@/lib/assets';
import { EMBLEM_SMALL } from '@/lib/local-image';
import { Icon, type IconName } from '@/components/ui/Icon';
import { Reveal } from '@/components/animations/Reveal';
import { NewsletterForm } from '@/components/forms/NewsletterForm';

const socialIcon: Record<string, IconName> = { Instagram: 'instagram', YouTube: 'youtube', Facebook: 'facebook', WhatsApp: 'whatsapp' };

const Title = ({ children }: { children: string }) => <h2 className="mb-1 font-sans text-sm leading-none font-semibold tracking-eyebrow text-gold-soft uppercase md:text-[0.9375rem]">{children}</h2>;
const colClass = 'flex min-w-0 flex-col items-start gap-4.5';

export function Footer() {
  const { logo } = assets;
  return (
    <footer className="on-dark relative bg-forest-deep pt-[clamp(48px,5vw,72px)] text-on-dark [&_a]:transition-colors [&_a:hover]:text-gold-soft">
      <Reveal className="wrap">
        <div data-reveal className="flex flex-col items-center gap-4.5 border-b border-line-light pb-[clamp(36px,4vw,52px)] text-center">
          <Link href="/" aria-label="AathiLife — home">
            <Image src={EMBLEM_SMALL} width={logo.w} height={logo.h} alt="" unoptimized className="h-20 w-auto object-contain brightness-0 invert sm:h-24" />
          </Link>
          <p className="m-0 font-display text-[clamp(1.2rem,1.08rem+0.35vw,1.4rem)] leading-snug">{site.tagline}</p>
          <ul className="flex flex-wrap justify-center gap-2">
            {site.promises.map((p) => (
              <li key={p} className="rounded-full border border-line-light px-3.5 py-1.5 text-sm text-on-dark-muted">
                {p}
              </li>
            ))}
          </ul>
        </div>

        <div data-stagger className="grid grid-cols-2 items-start gap-x-6 gap-y-10 py-[clamp(40px,4.5vw,60px)] md:grid-cols-3 md:gap-x-10 xl:grid-cols-[1.05fr_1fr_0.8fr_1.05fr_1.6fr] xl:gap-x-[clamp(28px,2.6vw,44px)]">
          <div className={`${colClass} col-span-2 md:col-span-1`}>
            <Title>Contact</Title>
            <p className="text-base leading-[1.7] text-on-dark-muted md:text-md">{site.supportLine}</p>
            <ul className="grid gap-3 text-base leading-snug md:text-md">
              <li>
                <a href={site.phoneHref} className="font-medium text-gold-soft">
                  {site.phone}
                </a>
              </li>
              <li>
                <a href={`mailto:${site.email}`} className="[overflow-wrap:anywhere]">{site.email}</a>
              </li>
            </ul>
          </div>

          <div className={`${colClass} col-span-2 md:col-span-1`}>
            <Title>Address</Title>
            <address className="text-base leading-[1.75] text-on-dark-muted not-italic">{site.addressOneLine}</address>
          </div>

          {footerNav.map((col) => (
            <nav key={col.title} aria-label={col.title} className={colClass}>
              <Title>{col.title}</Title>
              <ul className="grid gap-3 text-base leading-snug md:text-md">
                {col.items.map((it) => (
                  <li key={it.label}>
                    <Link href={it.href}>{it.label}</Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}

          <div className={`${colClass} col-span-2 xl:col-span-1`}>
            <Title>Follow us</Title>
            <ul className="flex flex-wrap gap-2">
              {site.social.map((s) => (
                <li key={s.label}>
                  <a href={s.href} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-10 items-center gap-2 rounded-full border border-line-light px-4 py-2 text-[0.9375rem] leading-none hover:border-gold-soft">
                    <Icon name={socialIcon[s.label]} width={16} className="flex-none text-gold-soft" /> {s.label}
                  </a>
                </li>
              ))}
            </ul>
            <p className="text-base text-on-dark-muted">Stay connected for updates and offers.</p>
            <NewsletterForm />
          </div>
        </div>
      </Reveal>

      <div className="wrap">
        <p className="border-t border-line-light pt-6 pb-7 text-center text-sm tracking-[0.04em] text-on-dark-muted">© {new Date().getFullYear()} Aathi Life. All rights reserved.</p>
      </div>
    </footer>
  );
}
