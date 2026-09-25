import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'AathiLife',
    short_name: 'AathiLife',
    description: 'Authentic spiritual products delivered after pooja.',
    start_url: '/',
    display: 'standalone',
    background_color: '#f4efe5',
    theme_color: '#1f3326',
    icons: [
      { src: '/assets/logo/apple-touch-icon.png', sizes: '180x180', type: 'image/png' },
      { src: '/assets/logo/icon-512.png', sizes: '512x512', type: 'image/png' },
    ],
  };
}
