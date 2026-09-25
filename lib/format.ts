const inr = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });
const inr2 = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 2 });

/** ₹1,299 (drops paise when whole, as prices in this catalogue almost always are). */
export const money = (n: number) => (Number.isInteger(n) ? inr.format(n) : inr2.format(n));

export const discountPct = (price: number, compareAt: number | null) =>
  compareAt && compareAt > price ? Math.round(((compareAt - price) / compareAt) * 100) : 0;

/** Fixed locale + IST so server and browser render identical dates (no hydration mismatch). */
const dateFmt = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Kolkata' });
export const formatDate = (iso: string) => dateFmt.format(new Date(iso));

export const number = (n: number) => n.toLocaleString('en-IN');

export const plural = (n: number, one: string, many = `${one}s`) => `${number(n)} ${n === 1 ? one : many}`;

/** Strip HTML to plain text (for meta descriptions and structured data). */
export const plain = (html: string) =>
  html
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&#39;|&rsquo;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/\s+/g, ' ')
    .trim();

export const clampText = (s: string, n = 155) => (s.length > n ? `${s.slice(0, n - 1).replace(/\s+\S*$/, '')}…` : s);

export const pad2 = (n: number) => String(n).padStart(2, '0');

export const titleCase = (handle: string) => handle.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
