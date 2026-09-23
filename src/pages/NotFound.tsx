import { Link } from 'react-router-dom';
import { useSeo } from '@/lib/seo';
import { Icon } from '@/components/Icon';

export default function NotFound() {
  useSeo({ title: 'Page not found', path: location.pathname, noindex: true });
  return (
    <section className="container section notfound">
      <p className="eyebrow eyebrow--line">404</p>
      <h1 className="h1">This path leads elsewhere.</h1>
      <p className="lead">The page you were looking for has moved or no longer exists. Try searching the catalogue or begin again from home.</p>
      <div className="notfound__actions">
        <Link to="/" className="btn btn--solid">
          Back to home <Icon name="arrow" width={16} className="arrow" />
        </Link>
        <Link to="/collections/all" className="btn">
          All products
        </Link>
        <Link to="/search" className="btn">
          Search
        </Link>
      </div>
    </section>
  );
}
