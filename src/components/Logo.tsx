import { Link } from 'react-router-dom';
import { assets } from '@/lib/assets';

/** Original AathiLife emblem + wordmark (as in the live header). Emblem is never redrawn or distorted. */
export function Logo({ className = '', onClick }: { className?: string; onClick?: () => void }) {
  return (
    <Link to="/" className={`logo ${className}`} aria-label="AathiLife — home" onClick={onClick}>
      <img className="logo__emblem" src={assets.logo.src} width={assets.logo.w} height={assets.logo.h} alt="" decoding="async" />
      <span className="logo__word">AathiLife</span>
    </Link>
  );
}
