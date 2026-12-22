// Sequential 360-degree frames live in /public/images/products/signature-blazer/frame-001..024.webp
export const media = {
  heroVideo: null,
  heroPoster: '/images/hero/hero-campaign.webp',
  heroPosterMobile: '/images/hero/hero-campaign-mobile.webp',
  heroPosterSrcSet: '/images/hero/hero-campaign-sm.webp 960w, /images/hero/hero-campaign.webp 1344w',
  story: '/images/details/atelier-lapel-stitching.webp',
  storySrcSet:
    '/images/details/atelier-lapel-stitching-sm.webp 720w, /images/details/atelier-lapel-stitching.webp 864w',
  campaign: '/images/campaigns/after-dark-campaign.webp',
  campaignSrcSet:
    '/images/campaigns/after-dark-campaign-sm.webp 900w, /images/campaigns/after-dark-campaign.webp 1344w',
  blazerSequence: {
    basePath: '/images/products/signature-blazer',
    prefix: 'frame-',
    pad: 3,
    ext: 'webp',
    count: 24,
    enabled: typeof __HAS_JACKET_SEQUENCE__ !== 'undefined' && __HAS_JACKET_SEQUENCE__,
    fallbackSrc: '/images/collections/modern-tailoring.webp',
    fallbackSrcSet:
      '/images/collections/modern-tailoring-sm.webp 680w, /images/collections/modern-tailoring.webp 864w',
  },
}
