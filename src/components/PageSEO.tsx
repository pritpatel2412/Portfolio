import { useEffect } from 'react';

interface PageSEOProps {
  title: string;
  description: string;
  path: string;
}

const BASE_URL = 'https://pritfolio.vercel.app';

export function PageSEO({ title, description, path }: PageSEOProps) {
  useEffect(() => {
    const url = `${BASE_URL}${path}`;
    document.title = title;

    const setMeta = (selector: string, attr: string, val: string) => {
      const el = document.querySelector(selector);
      if (el) el.setAttribute(attr, val);
    };

    setMeta('meta[name="description"]', 'content', description);
    setMeta('meta[property="og:title"]', 'content', title);
    setMeta('meta[property="og:description"]', 'content', description);
    setMeta('meta[property="og:url"]', 'content', url);
    setMeta('meta[name="twitter:title"]', 'content', title);
    setMeta('meta[name="twitter:description"]', 'content', description);

    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    canonical.setAttribute('href', url);

    // Dynamic per-route BreadcrumbList JSON-LD for Google SERP breadcrumbs
    const parts = path.split('/').filter(Boolean);
    const items = [{ '@type': 'ListItem', position: 1, name: 'Home', item: `${BASE_URL}/` }];
    let acc = '';
    parts.forEach((seg, i) => {
      acc += `/${seg}`;
      items.push({
        '@type': 'ListItem',
        position: i + 2,
        name: seg.charAt(0).toUpperCase() + seg.slice(1).replace(/-/g, ' '),
        item: `${BASE_URL}${acc}`,
      });
    });

    let ld = document.getElementById('route-breadcrumb-ld') as HTMLScriptElement | null;
    if (!ld) {
      ld = document.createElement('script');
      ld.id = 'route-breadcrumb-ld';
      ld.type = 'application/ld+json';
      document.head.appendChild(ld);
    }
    ld.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: items,
    });
  }, [title, description, path]);

  return null;
}
