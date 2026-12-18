import { useEffect } from 'react';
import { BOX_GOODIES, BRAND_IMAGES, CATALOG_PRODUCTS } from '../data/catalog';

/**
 * Runtime SEO head synchronizer:
 * - Resolves dynamic canonical URL, og:url, and absolute og/twitter image URLs
 *   from window.location.origin so shared links and crawlers always see valid URLs.
 * - Publishes a live Schema.org ItemList + Product JSON-LD graph for The Blue Flute
 *   curated hampers and individual à-la-carte gifts.
 */
export function SeoHead() {
  useEffect(() => {
    const origin = window.location.origin;
    const canonicalUrl = `${origin}${window.location.pathname}`;
    const toAbsolute = (path: string) =>
      path.startsWith('http') ? path : `${origin}${path.startsWith('/') ? path : `/${path}`}`;

    const setMeta = (attr: 'name' | 'property', key: string, value: string) => {
      let el = document.head.querySelector(`meta[${attr}="${key}"]`);
      if (!el) {
        el = document.createElement('meta');
        el.setAttribute(attr, key);
        document.head.appendChild(el);
      }
      el.setAttribute('content', value);
    };

    // Canonical link
    let canonicalEl = document.head.querySelector('link[rel="canonical"]');
    if (!canonicalEl) {
      canonicalEl = document.createElement('link');
      canonicalEl.setAttribute('rel', 'canonical');
      document.head.appendChild(canonicalEl);
    }
    canonicalEl.setAttribute('href', canonicalUrl);

    // Absolute social URLs & images
    const ogImageUrl = toAbsolute(BRAND_IMAGES.christmasFestive);
    setMeta('property', 'og:url', canonicalUrl);
    setMeta('property', 'og:image', ogImageUrl);
    setMeta('name', 'twitter:image', ogImageUrl);

    // Build dynamic Schema.org Catalog JSON-LD
    const featuredProducts = CATALOG_PRODUCTS.slice(0, 12).map((product, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      item: {
        '@type': 'Product',
        name: product.name,
        description: product.shortDescription,
        image: toAbsolute(product.image),
        category: product.category,
        brand: {
          '@type': 'Brand',
          name: 'The Blue Flute',
        },
        offers: {
          '@type': 'Offer',
          url: `${canonicalUrl}#marketplace`,
          priceCurrency: 'INR',
          price: String(product.price),
          availability: 'https://schema.org/InStock',
          seller: {
            '@type': 'Organization',
            name: 'The Blue Flute',
          },
        },
      },
    }));

    const featuredSingles = BOX_GOODIES.slice(0, 10).map((goodie, index) => ({
      '@type': 'ListItem',
      position: featuredProducts.length + index + 1,
      item: {
        '@type': 'Product',
        name: goodie.name,
        description: goodie.description,
        image: toAbsolute(goodie.image),
        category: goodie.category,
        brand: {
          '@type': 'Brand',
          name: 'The Blue Flute',
        },
        offers: {
          '@type': 'Offer',
          url: `${canonicalUrl}#individual-products`,
          priceCurrency: 'INR',
          price: String(goodie.price),
          availability: 'https://schema.org/InStock',
          seller: {
            '@type': 'Organization',
            name: 'The Blue Flute',
          },
        },
      },
    }));

    const catalogSchema = {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'WebPage',
          name: 'The Blue Flute — Curated Gift Hampers & Corporate Gifting',
          url: canonicalUrl,
          isPartOf: { '@id': '#website' },
          about: { '@id': '#organization' },
        },
        {
          '@type': 'ItemList',
          name: 'The Blue Flute Curated Hampers & Individual Gifts',
          numberOfItems: featuredProducts.length + featuredSingles.length,
          itemListElement: [...featuredProducts, ...featuredSingles],
        },
      ],
    };

    const scriptId = 'tbf-dynamic-catalog-ldjson';
    let scriptEl = document.getElementById(scriptId) as HTMLScriptElement | null;
    if (!scriptEl) {
      scriptEl = document.createElement('script');
      scriptEl.id = scriptId;
      scriptEl.type = 'application/ld+json';
      document.head.appendChild(scriptEl);
    }
    scriptEl.textContent = JSON.stringify(catalogSchema);
  }, []);

  return null;
}
