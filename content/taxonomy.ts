import type { CategoryGroup } from '@/lib/types';

/**
 * Category taxonomy — mirrors the live header mega-menu groups
 * (data-category-groups) merged with the homepage "More Aathi Collections"
 * directory, so every destination on the current site is reachable.
 */
export const categoryGroups: CategoryGroup[] = [
  { key: 'wood', label: 'Wood', items: ['karungali', 'red-sandalwood', 'white-sandalwood', 'rudraksham', 'devadaru', 'tulasi'] },
  { key: 'metal', label: 'Metal', items: ['silver-925', 'panchaloha-impon', 'german-silver', 'copper', 'gold-plated'] },
  { key: 'spiritual', label: 'Spiritual Wearables', items: ['mala', 'bracelet', 'bangles', 'rings', 'anklets', 'pendant', 'special-mala'] },
  {
    key: 'gemstones',
    label: 'Gemstones',
    items: [
      'gemstone-mala', 'gemstone-bracelet', 'amethyst', 'citrine', 'green-jade', 'green-aventurine', 'money-magnet', 'moonstone', 'navratna',
      'pyrite', 'rose-quartz', 'seven-chakra', 'spatikam', 'tiger-eye', 'turquoise', 'evil-eye', 'combo-bracelets', 'education',
      'precious-stones', 'others-gemstones',
    ],
  },
  {
    key: 'zodiac',
    label: 'Zodiac Wearables',
    items: [
      'zodiac', 'kumbha-aquarius', 'meshaaries', 'katakacancer', 'makara-capricorn', 'mithunagemini', 'simha-leo', 'tula-libra',
      'meena-pisces', 'dhanusu-sagittarius', 'vrischika-scorpio', 'rishabhataurus', 'kanya-virgo',
    ],
  },
  { key: 'idols', label: 'Idols & Statues', items: ['god-idols', 'shivalingam', 'statues', 'pyramids', 'panchaloha-impon'] },
  { key: 'divine', label: 'Divine Collections', items: ['lord-shiva', 'lord-vishnu', 'lord-murugan', 'lord-ayyappa', 'lord-krishna', 'lord-ganesha', 'lord-hanuman', 'goddess-lakshmi'] },
  { key: 'dresses', label: 'Dresses', items: ['veshti-dhoti', 'shorts'] },
  {
    key: 'others',
    label: 'Others',
    items: ['accessories', 'car-dashboard-collections', 'cot', 'door-hangings', 'essentials', 'footcare-products', 'mats', 'water-bottles', 'ayurvedic-products', 'sabarimala-season-essentials'],
  },
  { key: 'gender', label: 'Gender', items: ['children', 'men', 'women'] },
  { key: 'exotic', label: 'Exotic Collections', items: ['exotic-collection', 'auspicious-collections', 'statues', 'money-magnet'] },
];

/** Friendlier display names where the store title is terse or inconsistent. */
export const titleOverrides: Record<string, string> = {
  'silver-925': 'Silver Pure (925)',
  'panchaloha-impon': 'Panchaloha (Impon)',
  pendant: 'Dollar Pendants',
  zodiac: 'All Zodiac Wearables',
  cot: 'Cots',
  'kumbha-aquarius': 'Aquarius (Kumbha)',
  meshaaries: 'Aries (Mesha)',
  katakacancer: 'Cancer (Kataka)',
  'makara-capricorn': 'Capricorn (Makara)',
  mithunagemini: 'Gemini (Mithuna)',
  'simha-leo': 'Leo (Simha)',
  'tula-libra': 'Libra (Tula)',
  'meena-pisces': 'Pisces (Meena)',
  'dhanusu-sagittarius': 'Sagittarius (Dhanusu)',
  'vrischika-scorpio': 'Scorpio (Vrischika)',
  rishabhataurus: 'Taurus (Rishabha)',
  'kanya-virgo': 'Virgo (Kanya)',
};

export const zodiacSigns = categoryGroups.find((g) => g.key === 'zodiac')!.items.slice(1);

/** Short editorial lines per material (drawn from product copy on the live store). */
export const materialNotes: Record<string, string> = {
  karungali: 'Ebony wood malas, bracelets and statues — traditionally worn for prayer, meditation and protection in South India.',
  rudraksham: 'Sacred beads associated with Shiva — malas, bracelets and single mukhi Rudraksha.',
  spatikam: 'Clear quartz for clarity and calm — malas, bracelets, anklets and statues.',
  'red-sandalwood': 'Rakta chandan malas, bracelets and keychains in natural red sandalwood.',
  'white-sandalwood': 'Fragrant white sandalwood malas for japa and devotion.',
  'green-jade': 'Prosperity stones — emerald-green Shivalingams, malas and bracelets.',
  pyrite: 'Prosperity and abundance — pyramids, rings, anklets and energy pieces.',
  'silver-925': 'Pure 925 silver fittings with gemstone, Karungali, sandalwood, Spatika and Tulasi.',
  'panchaloha-impon': 'Five-metal Impon malas and dollars made in the traditional way.',
  tulasi: 'Tulasi malas associated with Vishnu and Krishna devotion.',
  zodiac: 'Twelve rashi bracelets — shop by your sign.',
};
