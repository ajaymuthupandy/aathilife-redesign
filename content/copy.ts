/**
 * Editorial copy, reproduced from the live AathiLife pages
 * (aathilife.com homepage, /pages/about, /pages/support, /pages/contact)
 * and the Yoga Classes destination (gokulyog.com).
 */

export const home = {
  hero: {
    eyebrow: 'For a Sacred Life · For a Blessed Life · For a Peaceful Life',
    title: ['Welcome to', 'Aathi Life'],
    lead: 'Authentic spiritual products delivered after pooja — Karungali malas, Rudraksha, gemstones and sacred essentials for prayer and everyday wear.',
    stat: '1000+ Spiritual Products',
    /** editorial overlay revealed once the photograph takes over the pinned hero */
    story: {
      lines: ['Rooted in tradition.', 'Made for everyday devotion.'],
      notes: ['Natural Rudraksha', 'Authentically sourced', 'Energised after pooja'],
    },
  },
  intro: {
    eyebrow: 'Aathi means ancient source',
    title: 'Sacred wisdom, modern living',
    body: 'Aathi Life brings products inspired by nature, spirituality, Ayurveda, and traditional wisdom. Every offering is thoughtfully adapted for modern daily living while staying true to its authentic purpose.',
    cta: 'Discover the story',
  },
  rudraksha: {
    eyebrow: 'Sacred beads',
    title: 'Rudraksham',
    steps: [
      {
        key: 'rudraksha-field',
        kicker: 'Rudraksham',
        title: 'Rudraksham',
        body: 'Sacred beads traditionally associated with Shiva. Our catalogue includes Rudraksha described as Indian, Nepali and Indonesian — origin varies by item and is stated on each product.',
        href: '/collections/rudraksham',
        cta: 'View Rudraksham',
      },
      {
        key: 'rudraksha-mala',
        kicker: 'Rudraksha Mala',
        title: 'Malas for japa',
        body: '108-bead and 54-bead Rudraksha malas in natural thread, copper, Panchaloha (Impon) and 925 silver — for japa, prayer and meditation.',
        href: '/collections/rudraksha-mala',
        cta: 'Shop Rudraksha malas',
      },
      {
        key: 'rudraksha-single',
        kicker: 'Single Rudraksha',
        title: 'Mukhi by mukhi',
        body: 'Single Rudraksha from one to fourteen faces, including Gowri Shankar and Ganesh — each listed with its mukhi and size.',
        href: '/collections/rudraksha-single',
        cta: 'Explore single Rudraksha',
      },
      {
        key: 'rudraksha-bracelet',
        kicker: 'Rudraksha Bracelet',
        title: 'Worn every day',
        body: 'Rudraksha bracelets combined with Karungali, gemstones, copper and silver — a quiet reminder of your intention through the day.',
        href: '/collections/rudraksha-bracelet',
        cta: 'Shop Rudraksha bracelets',
      },
    ],
  },
  collectionsHead: {
    eyebrow: 'More Aathi Collections',
    title: 'Nature, material & tradition',
    body: 'Explore wood, metal, gemstone, zodiac, wellness, and gifting collections from across Aathi Life.',
  },
  /** horizontal collection journey */
  journey: [
    { handle: 'karungali', label: 'Wood · Mala · Bracelet · Statue · Keychain' },
    { handle: 'rudraksham', label: 'Bracelet · Mala · Single Rudraksha' },
    { handle: 'spatikam', label: 'Crystal · Mala · Bracelet · Anklet' },
    { handle: 'precious-stones', label: 'Gemstones · Precious stones' },
    { handle: 'silver-925', label: '925 · Gemstone · Karungali · Spatika · Tulasi' },
    { handle: 'red-sandalwood', label: 'Natural · Sacred · Traditional' },
    { handle: 'panchaloha-impon', label: 'Five metals · Impon' },
    { handle: 'zodiac', label: '12 signs · Zodiac wearables' },
    { handle: 'green-jade', label: 'Prosperity stones' },
    { handle: 'tulasi', label: 'Vishnu & Krishna devotion' },
  ],
  /** Sacred Materials story: `key` is the local story image, `handle` the collection (its note lives in taxonomy.materialNotes). */
  materials: [
    { key: 'karungali', handle: 'karungali', title: 'Karungali' },
    { key: 'spatikam', handle: 'spatikam', title: 'Spatikam' },
    { key: 'rudraksha-field', handle: 'rudraksham', title: 'Rudraksha' },
    { key: 'green-jade', handle: 'green-jade', title: 'Stone' },
    { key: 'pyrite', handle: 'pyrite', title: 'Metal' },
  ],
  materialGuide: {
    title: 'Material guide',
    lines: ['Naturally sourced. Deeply traditional.', 'Each material is chosen for its unique energy, significance and timeless purpose.'],
  },
  rails: [
    { handle: 'top-moving-products', eyebrow: 'Customer favourites', title: 'Top Moving Products' },
    { handle: 'karungali', eyebrow: 'Sacred wood', title: 'Karungali Products' },
    { handle: 'spatikam', eyebrow: 'Clarity and calm', title: 'Spatikam Products' },
    { handle: 'green-jade', eyebrow: 'Prosperity stones', title: 'Green Jade Products' },
    { handle: 'pyrite', eyebrow: 'Prosperity and abundance', title: 'Pyrite Products' },
    { handle: 'ayurvedic-products', eyebrow: 'Everyday essentials', title: 'Ayurvedic Products' },
  ],
  catalogueChips: ['all', 'karungali', 'rudraksham', 'spatikam', 'gemstone-bracelet', 'silver-925', 'panchaloha-impon', 'red-sandalwood', 'pyrite', 'green-jade', 'mats', 'ayurvedic-products'],
  gokul: {
    eyebrow: 'Rooted in tradition',
    title: 'Gokul Yog Recommends',
    body: 'Shop trusted spiritual essentials chosen to support mindful daily rituals.',
    picks: [
      { kicker: 'Founder selection', title: 'Karungali for daily practice', href: '/collections/karungali-mala', image: 'founder' as const },
      { kicker: 'Practice essentials', title: 'Meditation and yoga essentials', href: '/collections/mats', image: 'yoga' as const },
      { kicker: 'Traditional wellness', title: 'Natural wellness essentials', href: '/collections/ayurvedic-products', image: 'wellness' as const },
    ],
  },
  testimonialsHead: { eyebrow: 'Testimonials', title: 'Trusted by Aathi Life customers' },
  testimonials: [
    { quote: 'The quality is excellent. I absolutely loved it.', name: 'Sowmiya Prabakaran' },
    { quote: 'The product quality is really good', name: 'Aathi Life customer' },
    { quote: 'Shivalingam Is Wonderful', name: 'Aathi Life customer' },
    { quote: 'The order arrived quickly and exceeded my expectations.', name: 'Aathi Life customer' },
    { quote: 'The parcel was impressive', name: 'Aathi Life customer' },
    { quote: 'iam very satisfied this product', name: 'Aathi Life customer' },
    { quote: 'Its looks pretty good', name: 'Aathi Life customer' },
    { quote: 'Thank you for this wonderful product.', name: 'Aathi Life customer' },
    { quote: 'Very nice quality', name: 'Aathi Life customer' },
    { quote: 'it is my 3rd ordered.', name: 'Aathi Life customer' },
    { quote: 'The package has arrived safely.', name: 'Aathi Life customer' },
    { quote: 'I’m really happy with my purchase.', name: 'Aathi Life customer' },
    { quote: 'It is truly beautiful', name: 'Aathi Life customer' },
    { quote: 'Thank you quality was soo good', name: 'Aathi Life customer' },
    { quote: 'I received my order today—thank you so much.', name: 'Aathi Life customer' },
    { quote: 'I really love it!', name: 'Aathi Life customer' },
    { quote: 'Thank u', name: 'Aathi Life customer' },
  ],
  trust: [
    { n: '01', title: 'Authentic selection', body: 'Products are curated for spiritual purpose, daily usefulness, and meaningful gifting.' },
    { n: '02', title: 'Packed with care', body: 'Orders are handled carefully so sacred items, malas, idols, and wellness products arrive respectfully.' },
    { n: '03', title: 'Guidance available', body: 'Need help choosing a product? WhatsApp support is available all day at +91 88703 01518.' },
    { n: '04', title: 'Clear support', body: 'For delivery, cancellation, returns, or product questions, contact support@aathilife.com.' },
  ],
};

export const about = {
  eyebrow: 'About Aathilife',
  title: 'In a world searching for wellness, we chose to return to the source.',
  founder: {
    eyebrow: 'Founder Story',
    title: "Gokul's Journey",
    subtitle: 'From Ancient Roots to Modern Wellness',
    name: 'Gokul Ram',
    role: 'Founder of Aathilife & Aathiyoga',
    paragraphs: [
      "Born and raised in the southernmost part of South India, where nature remains untouched and traditions are deeply respected, Gokul's journey into Yoga and spirituality began more than 25 years ago.",
      'Through decades of dedicated practice, learning, and guiding others, he discovered that true well-being is not found in quick solutions, but in reconnecting with the timeless wisdom of our ancestors. Yoga, spirituality, Ayurveda, and conscious living became more than practices - they became a way of life.',
      'As he witnessed people around the world searching for balance, peace, and authentic wellness, a vision emerged: to create a bridge between ancient wisdom and modern living. This vision became Aathilife.',
    ],
  },
  name: {
    eyebrow: 'Why Aathilife?',
    title: 'The Meaning Behind the Name',
    paragraphs: [
      'The word "Aathi" means primordial, ancient, original - the source from which everything begins.',
      'It reflects our belief that the path to a healthier, happier, and more meaningful life begins by reconnecting with our roots.',
      'At Aathilife, we bring products inspired by nature, spirituality, and traditional wisdom - the ancient way of healthy living. Thoughtfully adapted for modern lifestyles, every offering remains true to its authentic origins and purpose.',
    ],
  },
  wisdom: {
    eyebrow: 'Aathi Life',
    title: 'Sacred Wisdom, Modern Living',
    body: 'We connect modern seekers with the sacred wisdom of Vedas and Siddha traditions.',
    points: [
      'Crafted with ritual purity & intention',
      'Used during meditation, japa, and puja',
      'Infused with healing vibrations from sacred herbs',
      'Energized using traditional Agamic methods',
      'Designed to uplift consciousness & promote inner balance',
    ],
  },
  vision: {
    eyebrow: 'Our Vision',
    title: 'Bridging Ancient Wisdom & Modern Living',
    body: 'Through decades of dedicated practice, he discovered that true well-being is not found in quick solutions, but in reconnecting with the timeless wisdom of our ancestors.',
    points: [
      'Encourage sustainable, sattvic living rooted in Sanatana Dharma',
      'Support spiritual seekers with tools for healing, focus, and growth',
      'Reawaken the sacred in simple moments of daily life',
    ],
  },
  ecosystem: {
    eyebrow: 'Our Ecosystem',
    title: 'Aathiyoga + Aathilife',
    lines: ['Aathiyoga transforms you from inside-out.', 'Aathilife supports you from outside-in.'],
  },
  journey: {
    eyebrow: 'Behind the Brand',
    title: 'The Story of Our Journey',
    paragraphs: [
      'Every step of Aathilife has been built with sincerity, faith, and the support of good people. We believe that every achievement is guided by dedication, community, and divine grace.',
      'What began as a small circle of seekers has grown into a global family. Today, Aathilife carries the trust of thousands who share a common belief in natural living, spiritual growth, and the enduring wisdom of our roots.',
    ],
    pillars: [
      {
        title: 'Aathiyoga',
        body: 'Aathiyoga is not just about asanas or fitness. It awakens inner strength, balances body and mind, and aligns life with universal energies. Every class, retreat, and teaching helps seekers rediscover their true essence and unlock the infinite power within.',
      },
      {
        title: 'Aathilife',
        body: 'Aathilife extends this philosophy into daily living. It offers spiritual products, natural supplements, and sacred essentials infused with purity and tradition, bridging the outer world of living and the inner world of spirit.',
      },
    ],
    together: 'Together: The Aathi Way of Living inspires seekers to reconnect with their roots, embrace holistic wellness, and integrate ancient wisdom into modern life.',
  },
  awards: {
    eyebrow: 'Achievements',
    title: 'Recognition & Awards',
    items: [
      {
        year: '2022',
        title: 'Grand Master of Yoga - 2022',
        body: 'Achieved "THE GRAND MASTER OF YOGA - 2022" award from INDIA BOOK OF WORLD RECORDS (IBWR) for Sirasasana - holding breath for 50 seconds to 1.30 minutes under water and mud.',
      },
      { year: 'Certified', title: 'National Human Rights Defenders', body: 'Certified by "NATIONAL HUMAN RIGHTS DEFENDERS OF INDIA" on the hard-earned success of the year.' },
      { year: 'Award', title: 'ASTER PUSHUP Challenge', body: 'Won Award from ASTER Association for PUSHUP Challenges - recorded 450 PUSHUPs in one set.' },
    ],
  },
  closing: {
    eyebrow: 'The Aathi Way of Living',
    title: 'Spiritual products delivered after pooja',
    body: 'All Karungali products are made from 100-year-old sacred trees. Explore our energized spiritual collection and bring harmony and divine energy into your life.',
    cta: 'Browse Products',
  },
};

export const support = {
  eyebrow: 'Aathi Life support',
  title: 'How can we help?',
  lead: 'Get help with product selection, orders, delivery, returns, and care guidance from our support team.',
  topics: [
    { title: 'Orders & tracking', body: 'View your account and order history', href: '/account/orders' },
    { title: 'Product guidance', body: 'Find the right spiritual or wellness product', href: '/pages/faqs' },
    { title: 'Shipping & delivery', body: 'Delivery times, charges, and service areas', href: '/policies/shipping-policy' },
    { title: 'Returns & exchanges', body: 'Review eligibility and return guidance', href: '/pages/refund-policy' },
  ],
  formTopics: ['Product guidance', 'Order status', 'Shipping and delivery', 'Return or exchange', 'Payment question', 'Other'],
  faqs: [
    { q: 'How can I check my order status?', a: 'Sign in to your account to view your order history. You can also send your order number through WhatsApp or the support form for an update.' },
    {
      q: 'Can you help me choose the right product?',
      a: 'Yes. Tell us who the product is for and what you are looking for. Our team can guide you through malas, bracelets, gemstones, idols, pooja essentials, and wellness products.',
    },
    { q: 'How long does delivery take?', a: 'Delivery time depends on the destination and product availability. Shipping details are shown during checkout, and tracking is shared after dispatch.' },
    {
      q: 'How do returns or exchanges work?',
      a: 'Eligibility depends on the product and its condition. Review the return policy and contact support before sending any item back so we can guide you correctly.',
    },
    {
      q: 'What are your support hours?',
      a: 'Phone support is available from 9 AM to 6 PM. WhatsApp support is available throughout the day, and email messages are normally answered within one business day.',
    },
  ],
};

export const contact = {
  eyebrow: 'Get in touch',
  title: 'We would love to hear from you',
  lead: 'Reach out via any channel below. The Aathi Life team is ready to help with products, orders, and meaningful gifting.',
};

export const yoga = {
  eyebrow: 'Aathiyoga · Yoga Classes',
  title: 'Take a break from your stressful daily activities',
  lead: 'Learn yoga now to control your body and mind.',
  welcome:
    'Aathi yoga is conducting various Yoga Asanas, Varma, Pranayama, Meditation and Therapy’s. We are having 10+ years of experience in yoga trainings and therapy’s. We have our own natural products for various health problems like Hair fall, Body pain, Neck pain, Back pain, Knee pain and Skin issues etc.',
  community: 'Our Yoga classes have provided an inspiring welcoming for everybody! That makes every attendee feel like they are a part of one big and passionate community!',
  studio:
    'At our online yoga studio, we offer a mix of yoga styles, including Hatha and Ashtanga Vinyasa, alongside teachings on how to maintain a yogic lifestyle for both physical and mental well-being. Our programs are designed to cater to both group and individual needs and can be taken online from the comfort of your own home. All group class duration will be one hour.',
  practices: [
    { title: 'Asanas', body: 'Asanas are the physical postures practiced in yoga.' },
    { title: 'Pranayama', body: 'Pranayama is the practice of controlling one’s breath in yoga.' },
    { title: 'Kriya', body: 'Kriya Yoga involves a series of techniques aimed at purifying the body and mind.' },
    { title: 'Relaxation', body: 'Yoga helps to reduce stress, anxiety, and tension and promotes overall well-being.' },
  ],
  contact: { hotline: '+91 88076 95607', hotlineHref: 'tel:+918807695607', hours: 'Hotline 10am–5pm · WhatsApp 24 hours a day' },
};
