import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { footerNav } from '@/data/navigation';
import { site } from '@/data/site';
import { assets } from '@/lib/assets';
import { config } from '@/lib/config';
import { useGsapMatch } from '@/animations/hooks';
import { gsap } from '@/animations/gsap';
import { Icon, type IconName } from './Icon';

const socialIcon: Record<string, IconName> = { Instagram: 'instagram', YouTube: 'youtube', Facebook: 'facebook', WhatsApp: 'whatsapp' };

export function Footer() {
  const ref = useRef<HTMLElement>(null);

  // Footer entrance: brand block and columns rise in once the footer scrolls into view.
  useGsapMatch(ref, {
    motion: () => {
      gsap.from('[data-f-col]', { y: 32, autoAlpha: 0, duration: 0.9, stagger: 0.07, ease: 'power3.out', scrollTrigger: { trigger: ref.current, start: 'top 90%', once: true } });
    },
  });

  return (
    <footer className="footer on-dark" ref={ref}>
      <div className="container">
        <div className="footer__brand" data-f-col>
          <Link to="/" className="footer__emblem" aria-label="AathiLife — home">
            <img src={assets.logo.src} width={assets.logo.w} height={assets.logo.h} alt="" decoding="async" />
          </Link>
          <p className="footer__tagline">{site.tagline}</p>
          <ul className="footer__pills">
            {site.promises.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
        </div>

        <div className="footer__grid">
          <div className="footer__col" data-f-col>
            <h2 className="footer__title">Contact</h2>
            <p className="footer__text">{site.supportLine}</p>
            <ul className="footer__list">
              <li>
                <a href={site.phoneHref} className="footer__accent">
                  {site.phone}
                </a>
              </li>
              <li>
                <a href={`mailto:${site.email}`}>{site.email}</a>
              </li>
            </ul>
          </div>

          <div className="footer__col" data-f-col>
            <h2 className="footer__title">Address</h2>
            <address className="footer__text">{site.addressOneLine}</address>
          </div>

          {footerNav.map((col) => (
            <nav key={col.title} className="footer__col" aria-label={col.title} data-f-col>
              <h2 className="footer__title">{col.title}</h2>
              <ul className="footer__list">
                {col.items.map((it) => (
                  <li key={it.label}>
                    <Link to={it.to}>{it.label}</Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}

          <div className="footer__col" data-f-col>
            <h2 className="footer__title">Follow us</h2>
            <ul className="footer__pills footer__pills--start">
              {site.social.map((s) => (
                <li key={s.label}>
                  <a href={s.href} target="_blank" rel="noopener noreferrer">
                    <Icon name={socialIcon[s.label]} width={14} /> {s.label}
                  </a>
                </li>
              ))}
            </ul>
            <p className="footer__text">Stay connected for updates and offers.</p>
            <form className="footer__form" action={`${config.storeUrl}/contact#contact_form`} method="post" target="_blank" acceptCharset="UTF-8">
              <input type="hidden" name="form_type" value="customer" />
              <input type="hidden" name="utf8" value="✓" />
              <input type="hidden" name="contact[tags]" value="newsletter" />
              <label htmlFor="footer-email" className="sr-only">
                Email address
              </label>
              <input id="footer-email" className="input" type="email" name="contact[email]" required placeholder="Email address" autoComplete="email" />
              <button type="submit" className="btn btn--light-solid">
                Subscribe
              </button>
            </form>
          </div>
        </div>
      </div>

      <div className="container footer__bottom">
        <p>© {new Date().getFullYear()} Aathi Life. All rights reserved.</p>
      </div>
    </footer>
  );
}
