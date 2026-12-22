const item = ({
  id,
  name,
  color,
  category,
  gender,
  price,
  tone,
  image,
  srcSet,
  gallery = [],
  fabric,
  description,
  sizes = ['S', 'M', 'L', 'XL'],
}) => ({
  id,
  name,
  color,
  category,
  gender,
  price,
  tone,
  image,
  srcSet,
  gallery,
  fabric,
  description,
  sizes,
})

export const products = [
  item({
    id: 'blazer',
    name: 'Signature Oversized Blazer',
    color: 'Obsidian Charcoal',
    category: 'Modern Tailoring',
    gender: 'women',
    price: 890,
    tone: '#34302d',
    image: '/images/products/signature-oversized-blazer.webp',
    srcSet:
      '/images/products/signature-oversized-blazer-sm.webp 640w, /images/products/signature-oversized-blazer.webp 864w',
    gallery: [
      {
        src: '/images/products/signature-oversized-blazer.webp',
        srcSet:
          '/images/products/signature-oversized-blazer-sm.webp 640w, /images/products/signature-oversized-blazer.webp 864w',
        caption: 'Front Lookbook',
      },
      {
        src: '/images/collections/modern-tailoring.webp',
        srcSet:
          '/images/collections/modern-tailoring-sm.webp 680w, /images/collections/modern-tailoring.webp 864w',
        caption: 'Studio Tailoring Silhouette',
      },
      {
        src: '/images/details/atelier-lapel-stitching.webp',
        srcSet:
          '/images/details/atelier-lapel-stitching-sm.webp 720w, /images/details/atelier-lapel-stitching.webp 864w',
        caption: 'Hand-Basted Lapel Detail',
      },
      {
        src: '/images/collections/signature-collection.webp',
        srcSet:
          '/images/collections/signature-collection-sm.webp 840w, /images/collections/signature-collection.webp 1344w',
        caption: 'Runway Study',
      },
    ],
    fabric: '100% Super 140s Virgin Wool · Cupro Lining',
    description:
      'Cut with a relaxed, architectural shoulder and soft canvas interlining that molds naturally to the frame over time. Double-breasted horn closure with sharp peak lapels.',
  }),
  item({
    id: 'shirt',
    name: 'Essential Cotton Shirt',
    color: 'Warm Alabaster Ivory',
    category: 'The Essentials',
    gender: 'men',
    price: 240,
    tone: '#b9b2a5',
    image: '/images/products/essential-cotton-shirt.webp',
    srcSet:
      '/images/products/essential-cotton-shirt-sm.webp 640w, /images/products/essential-cotton-shirt.webp 864w',
    gallery: [
      {
        src: '/images/products/essential-cotton-shirt.webp',
        srcSet:
          '/images/products/essential-cotton-shirt-sm.webp 640w, /images/products/essential-cotton-shirt.webp 864w',
        caption: 'Poplin Front',
      },
      {
        src: '/images/collections/the-essentials.webp',
        srcSet:
          '/images/collections/the-essentials-sm.webp 680w, /images/collections/the-essentials.webp 864w',
        caption: 'Layered Essentials',
      },
      {
        src: '/images/details/atelier-lapel-stitching.webp',
        srcSet:
          '/images/details/atelier-lapel-stitching-sm.webp 720w, /images/details/atelier-lapel-stitching.webp 864w',
        caption: 'Atelier Finishing',
      },
    ],
    fabric: '100% Long-Staple Italian Cotton Poplin',
    description:
      'Woven from crisp double-twisted yarn with a concealed placket, dropped shoulder seam, and clean French cuffs for understated daily precision.',
  }),
  item({
    id: 'jacket',
    name: 'Sculpted Wool Jacket',
    color: 'Espresso Umber',
    category: 'Signature Collection',
    gender: 'women',
    price: 1150,
    tone: '#4a3f35',
    image: '/images/products/sculpted-wool-jacket.webp',
    srcSet:
      '/images/products/sculpted-wool-jacket-sm.webp 640w, /images/products/sculpted-wool-jacket.webp 864w',
    gallery: [
      {
        src: '/images/products/sculpted-wool-jacket.webp',
        srcSet:
          '/images/products/sculpted-wool-jacket-sm.webp 640w, /images/products/sculpted-wool-jacket.webp 864w',
        caption: 'Three-Quarter Profile',
      },
      {
        src: '/images/details/atelier-lapel-stitching.webp',
        srcSet:
          '/images/details/atelier-lapel-stitching-sm.webp 720w, /images/details/atelier-lapel-stitching.webp 864w',
        caption: 'Hand-Pressed Wool Lapel',
      },
      {
        src: '/images/collections/signature-collection.webp',
        srcSet:
          '/images/collections/signature-collection-sm.webp 840w, /images/collections/signature-collection.webp 1344w',
        caption: 'Signature Study',
      },
      {
        src: '/images/campaigns/after-dark-campaign.webp',
        srcSet:
          '/images/campaigns/after-dark-campaign-sm.webp 900w, /images/campaigns/after-dark-campaign.webp 1344w',
        caption: 'Campaign Movement',
      },
    ],
    fabric: '90% Felted Merino Wool, 10% Cashmere',
    description:
      'An architectural cropped silhouette defined by its stand collar, sculpted darting, and dense double-faced cloth pressed by hand in our Paris atelier.',
  }),
  item({
    id: 'trousers',
    name: 'Minimal Tailored Trousers',
    color: 'Deep Midnight Black',
    category: 'Modern Tailoring',
    gender: 'men',
    price: 420,
    tone: '#23252a',
    image: '/images/products/minimal-tailored-trousers.webp',
    srcSet:
      '/images/products/minimal-tailored-trousers-sm.webp 640w, /images/products/minimal-tailored-trousers.webp 864w',
    gallery: [
      {
        src: '/images/products/minimal-tailored-trousers.webp',
        srcSet:
          '/images/products/minimal-tailored-trousers-sm.webp 640w, /images/products/minimal-tailored-trousers.webp 864w',
        caption: 'Full-Length Pleated Break',
      },
      {
        src: '/images/collections/modern-tailoring.webp',
        srcSet:
          '/images/collections/modern-tailoring-sm.webp 680w, /images/collections/modern-tailoring.webp 864w',
        caption: 'Tailored Ensemble',
      },
      {
        src: '/images/collections/signature-collection.webp',
        srcSet:
          '/images/collections/signature-collection-sm.webp 840w, /images/collections/signature-collection.webp 1344w',
        caption: 'Seated Drape Study',
      },
    ],
    fabric: '100% Barathea Virgin Wool',
    description:
      'Deep single front pleats transition into a fluid wide leg with a clean break over leather footwear. Unlined below the knee for effortless movement.',
  }),
  item({
    id: 'knit',
    name: 'Premium Knitwear',
    color: 'Raw Mongolian Taupe',
    category: 'The Essentials',
    gender: 'women',
    price: 360,
    tone: '#8d7f6c',
    image: '/images/products/premium-knitwear.webp',
    srcSet:
      '/images/products/premium-knitwear-sm.webp 640w, /images/products/premium-knitwear.webp 864w',
    gallery: [
      {
        src: '/images/products/premium-knitwear.webp',
        srcSet:
          '/images/products/premium-knitwear-sm.webp 640w, /images/products/premium-knitwear.webp 864w',
        caption: '5-Gauge Fisherman Rib',
      },
      {
        src: '/images/collections/the-essentials.webp',
        srcSet:
          '/images/collections/the-essentials-sm.webp 680w, /images/collections/the-essentials.webp 864w',
        caption: 'Draped Cashmere Study',
      },
      {
        src: '/images/details/atelier-lapel-stitching.webp',
        srcSet:
          '/images/details/atelier-lapel-stitching-sm.webp 720w, /images/details/atelier-lapel-stitching.webp 864w',
        caption: 'Atelier Detail',
      },
    ],
    fabric: '100% Grade-A Inner Mongolian Cashmere',
    description:
      'Knitted in heavy 5-gauge fisherman rib with elongated sleeves and an enveloping fold-over collar that holds its sculptural volume.',
  }),
  item({
    id: 'coat',
    name: 'Atelier Draped Coat',
    color: 'Noir Obsidian',
    category: 'Signature Collection',
    gender: 'men',
    price: 1480,
    tone: '#1f1d1f',
    image: '/images/products/atelier-draped-coat.webp',
    srcSet:
      '/images/products/atelier-draped-coat-sm.webp 640w, /images/products/atelier-draped-coat.webp 864w',
    gallery: [
      {
        src: '/images/products/atelier-draped-coat.webp',
        srcSet:
          '/images/products/atelier-draped-coat-sm.webp 640w, /images/products/atelier-draped-coat.webp 864w',
        caption: 'Front Belted Drape',
      },
      {
        src: '/images/hero/hero-campaign.webp',
        srcSet:
          '/images/hero/hero-campaign-sm.webp 960w, /images/hero/hero-campaign.webp 1344w',
        caption: 'Profile Wool Collar',
      },
      {
        src: '/images/campaigns/after-dark-campaign.webp',
        srcSet:
          '/images/campaigns/after-dark-campaign-sm.webp 900w, /images/campaigns/after-dark-campaign.webp 1344w',
        caption: 'After Dark Gallery',
      },
      {
        src: '/images/details/atelier-lapel-stitching.webp',
        srcSet:
          '/images/details/atelier-lapel-stitching-sm.webp 720w, /images/details/atelier-lapel-stitching.webp 864w',
        caption: 'Hand-Finished Seam Detail',
      },
    ],
    fabric: '100% Double-Faced Cashmere & Virgin Wool',
    description:
      'Floor-sweeping double-breasted trench cut from unlined double-faced cloth with hand-finished split seams and an elongated self-tie belt.',
  }),
]

export const collections = [
  {
    index: '01',
    name: 'The Essentials',
    subtitle: 'Foundational silhouettes in crisp poplin & combed cashmere.',
    tone: '#8d857a',
    image: '/images/collections/the-essentials.webp',
    srcSet:
      '/images/collections/the-essentials-sm.webp 680w, /images/collections/the-essentials.webp 864w',
    span: 'md:col-span-5',
    aspect: 'aspect-[3/4]',
    sizesAttr: '(min-width: 768px) 42vw, 100vw',
  },
  {
    index: '02',
    name: 'Modern Tailoring',
    subtitle: 'Sharp shoulder architecture softened by fluid virgin wool.',
    tone: '#2d2b2e',
    image: '/images/collections/modern-tailoring.webp',
    srcSet:
      '/images/collections/modern-tailoring-sm.webp 680w, /images/collections/modern-tailoring.webp 864w',
    span: 'md:col-span-6 md:col-start-7 md:mt-24',
    aspect: 'aspect-[4/5]',
    sizesAttr: '(min-width: 768px) 50vw, 100vw',
  },
  {
    index: '03',
    name: 'Signature Collection',
    subtitle: 'Autumn / Winter runway studies in espresso wool and stone.',
    tone: '#51443a',
    image: '/images/collections/signature-collection.webp',
    srcSet:
      '/images/collections/signature-collection-sm.webp 840w, /images/collections/signature-collection.webp 1344w',
    span: 'md:col-span-10 md:col-start-2 md:mt-14',
    aspect: 'aspect-[16/9]',
    sizesAttr: '(min-width: 768px) 84vw, 100vw',
  },
]
