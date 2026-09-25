/** Business details as published on aathilife.com (footer, Contact and Support pages). */
export const site = {
  name: 'AathiLife',
  displayName: 'Aathi Life',
  tagline: 'Your trusted destination for quality spiritual products and meaningful gifting.',
  announcement: 'Authentic spiritual products delivered after pooja',
  phone: '+91 88703 01518',
  phoneHref: 'tel:+918870301518',
  whatsapp: 'https://wa.me/918870301518',
  whatsappLabel: '+91 88703 01518',
  email: 'support@aathilife.com',
  hours: {
    phone: '9 AM – 6 PM',
    whatsapp: 'Available all day',
    email: 'We reply within 24 hours',
    response: 'Within 1 business day',
  },
  supportLine: 'Support available 9am–6pm. WhatsApp support is available all day.',
  address: ['3/33 Manakkarai, Villukuri', 'Kanyakumari District', 'Tamil Nadu – 629180', 'India'],
  addressOneLine: '3/33 Manakkarai Villukuri, Kanyakumari district, Tamil Nadu 629180.',
  mapQuery: 'https://www.google.com/maps/search/?api=1&query=Manakkarai+Villukuri+Kanyakumari+Tamil+Nadu+629180',
  yogaUrl: 'https://www.gokulyog.com/',
  promises: ['Energized after pooja', 'Authentic spiritual products', 'Wellness and meaningful gifting', 'WhatsApp support all day'],
  social: [
    { label: 'Instagram', href: 'https://www.instagram.com/aathi_life/?hl=en' },
    { label: 'YouTube', href: 'https://www.youtube.com/@gokul_yog' },
    { label: 'Facebook', href: 'https://www.facebook.com/share/195jFnTReH/?mibextid=wwXIfr' },
    { label: 'WhatsApp', href: 'https://wa.me/918870301518' },
  ],
  /** Brand lines supplied with the redesign brief */
  mantras: ['For a Sacred Life', 'For a Blessed Life', 'For a Peaceful Life'],
} as const;

export const whatsappMessage = (text: string) => `${site.whatsapp}?text=${encodeURIComponent(text)}`;
