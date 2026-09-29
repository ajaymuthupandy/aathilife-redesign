/**
 * Local photos that have pre-built width buckets in /assets/_w/
 * (scripts/resize-assets.mjs). Shared by the image loader and <Img>.
 */
/** Keep in sync with WIDTHS in scripts/resize-assets.mjs. */
export const LOCAL_WIDTHS = [320, 640, 960];
export const LOCAL_RESIZABLE = /^\/assets\/(banners|blog|categories|hero|story|testimonials|zodiac)\/([^/?]+)\.webp$/;

/** 192px WebP of the 500px emblem PNG, for the header and footer logo. */
export const EMBLEM_SMALL = '/assets/_w/logo/aathilife-emblem-192.webp';
