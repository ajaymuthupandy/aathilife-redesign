import { discountPct, money } from '@/lib/format';

export function Price({ price, compareAt, from, className = '' }: { price: number; compareAt: number | null; from?: boolean; className?: string }) {
  const off = discountPct(price, compareAt);
  return (
    <div className={`price ${className}`}>
      <span className="price__now">
        {from && <span className="sr-only">From </span>}
        {from && <span aria-hidden="true">From </span>}
        {money(price)}
      </span>
      {off > 0 && (
        <>
          <span className="price__was">
            <span className="sr-only">Regular price </span>
            {money(compareAt!)}
          </span>
          <span className="price__off">{off}% off</span>
        </>
      )}
    </div>
  );
}
