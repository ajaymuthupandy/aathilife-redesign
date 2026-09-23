import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { home } from '@/data/content';
import { useCatalog } from '@/lib/catalog';
import { categoryImage, collectionTitle } from '@/lib/assets';
import { useHorizontalScroll, useReveals } from '@/animations/hooks';
import { Img } from '@/components/Img';
import { Icon } from '@/components/Icon';

/**
 * Horizontal collection journey (reference: pinned horizontal scroll).
 * Desktop: vertical scroll drives the track sideways while each arch image
 * drifts and settles. Touch: native, snap-aligned horizontal scroller.
 */
export function CollectionJourney() {
  const ref = useRef<HTMLElement>(null);
  const bar = useRef<HTMLSpanElement>(null);
  const { catalog } = useCatalog();
  const items = home.journey.filter((j) => !catalog || catalog.collectionByHandle.get(j.handle)?.p.length);
  useHorizontalScroll(ref, { section: '.journey', track: '.journey__track', onProgress: (p) => bar.current && (bar.current.style.transform = `scaleX(${p})`) }, [!!catalog]);
  // after the pin exists, so reveal triggers measure with its spacing
  useReveals(ref, [!!catalog]);

  return (
    <section className="journey" ref={ref} aria-labelledby="journey-title">
      <div className="journey__viewport">
        <div className="container journey__head">
          <div>
            <p className="eyebrow eyebrow--line">{home.collectionsHead.eyebrow}</p>
            <h2 id="journey-title" className="h2" data-reveal-text>
              Nature, material <em className="accent">&amp; tradition</em>
            </h2>
          </div>
          <div className="journey__aside" data-reveal>
            <p className="lead">{home.collectionsHead.body}</p>
            <div className="journey__progress" aria-hidden="true">
              <span ref={bar} />
            </div>
          </div>
        </div>
        <ul className="journey__track">
          {items.map((j, i) => {
            const img = categoryImage(j.handle, catalog);
            const count = catalog?.collectionByHandle.get(j.handle)?.p.length;
            return (
              <li key={j.handle} className="journey__card" data-h-card>
                <Link to={`/collections/${j.handle}`} className="journey__link">
                  <span className="journey__media arch">
                    <Img src={img?.src} w={img?.w} h={img?.h} alt="" sizes="(max-width: 900px) 72vw, 26vw" max={900} />
                  </span>
                  <span className="journey__num">{String(i + 1).padStart(2, '0')}</span>
                  <span className="journey__meta">{j.label}</span>
                  <span className="journey__title">{collectionTitle(j.handle, catalog)}</span>
                  <span className="journey__cta">
                    {count ? `${count} pieces` : 'Explore'} <Icon name="arrow" width={14} />
                  </span>
                </Link>
              </li>
            );
          })}
          <li className="journey__card journey__card--end">
            <Link to="/pages/shop-categories" className="journey__end">
              <span className="h3">
                All <em className="accent">categories</em>
              </span>
              <span className="btn btn--solid">
                Browse all <Icon name="arrow" width={16} className="arrow" />
              </span>
            </Link>
          </li>
        </ul>
      </div>
    </section>
  );
}
