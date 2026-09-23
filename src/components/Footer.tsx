import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { footerNav } from '@/data/navigation';
import { site } from '@/data/site';
import { config } from '@/lib/config';
import { useGsapMatch } from '@/animations/hooks';
import { gsap } from '@/animations/gsap';
import { Logo } from './Logo';
import { Icon, type IconName } from './Icon';

const socialIcon: Record<string, IconName> = { Instagram: 'instagram', YouTube: 'youtube', Facebook: 'facebook', WhatsApp: 'whatsapp' };

export function Footer() {
  const ref = useRef<HTMLElement>(null);

  // Footer entrance: columns rise in, the oversized wordmark drifts up as the page ends.
  useGsapMatch(ref, {
    motion: () => {
      gsap.from('[data-f-col]', { y: 40, autoAlpha: 0, duration: 1, stagger: 0.08, ease: 'power3.out', scrollTrigger: { trigger: ref.current, start: 'top 85%', once: true } });
      gsap.fromTo('.footer__word', { yPercent: 35 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: '.footer__word', start: 'top bottom', end: 'bottom bottom', scrub: true } });
    },
  });

  return (
    <footer className="footer on-dark" ref={ref}>
      <div className="container">
        <div className="footer__top">
          <div className="footer__brand" data-f-col>
            <Logo className="logo--light" />
            <p className="footer__tagline">{site.tagline}</p>
            <ul className="footer__promises">
              {site.promises.map((p) => (
                <li key={p}>
                  <Icon name="leaf" width={16} /> {p}
                </li>
              ))}
            </ul>
          </div>
          <div className="footer__contact" data-f-col>
            <h2 className="footer__title">Contact</h2>
            <p>{site.supportLine}</p>
            <a href={site.phoneHref}>
              <Icon name="phone" width={16} /> {site.phone}
            </a>
            <a href={`mailto:${site.email}`}>
              <Icon name="mail" width={16} /> {site.email}
            </a>
            <a href={site.whatsapp} target="_blank" rel="noopener noreferrer">
              <Icon name="whatsapp" width={16} /> WhatsApp {site.whatsappLabel}
            </a>
            <h2 className="footer__title">Address</h2>
            <address>{site.addressOneLine}</address>
          </div>
          <div className="footer__news" data-f-col>
            <h2 className="footer__title">Stay connected</h2>
            <p>Stay connected for updates and offers.</p>
            <form className="footer__form" action={`${config.storeUrl}/contact#contact_form`} method="post" target="_blank" acceptCharset="UTF-8">
              <input type="hidden" name="form_type" value="customer" />
              <input type="hidden" name="utf8" value="✓" />
              <input type="hidden" name="contact[tags]" value="newsletter" />
              <label htmlFor="footer-email" className="sr-only">
                Email address
              </label>
              <input id="footer-email" className="input" type="email" name="contact[email]" required placeholder="Your email address" autoComplete="email" />
              <button type="submit" className="btn btn--light-solid">
                Subscribe
              </button>
            </form>
            <div className="footer__social">
              {site.social.map((s) => (
                <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer" aria-label={s.label} className="icon-btn">
                  <Icon name={socialIcon[s.label]} />
                </a>
              ))}
            </div>
          </div>
        </div>

        <nav className="footer__nav" aria-label="Footer">
          {footerNav.map((col) => (
            <div key={col.title} data-f-col>
              <h2 className="footer__title">{col.title}</h2>
              <ul>
                {col.items.map((it) => (
                  <li key={it.label + it.to}>
                    <Link to={it.to}>{it.label}</Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
      </div>
      <div className="footer__word" aria-hidden="true">
        Aathi Life
      </div>
      <div className="container footer__bottom">
        <p>© {new Date().getFullYear()} Aathi Life. All rights reserved.</p>
        <p>Secure checkout on aathilife.com · Cash on Delivery for eligible orders</p>
      </div>
    </footer>
  );
}
