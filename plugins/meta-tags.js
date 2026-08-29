import fs from 'node:fs';
import path from 'node:path';

/**
 * Builds the head from src/site.json at build time.
 *
 * Link previews are read by crawlers that do not run JavaScript, so these tags
 * have to exist in the HTML itself. Generating them here means the domain,
 * name and description live in one editable file rather than being hand-copied
 * into three places in index.html and drifting apart.
 */

const escape = (value) =>
  String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

/**
 * Normalise whatever was typed into an absolute URL with no trailing slash.
 * Link previews need an absolute address; a bare host like
 * "example.vercel.app" is an easy thing to paste and silently breaks every
 * og: tag, so assume https rather than emitting something unusable.
 */
const normaliseUrl = (value) => {
  const url = String(value ?? '').trim().replace(/\/+$/, '');
  if (!url) return '';
  return /^https?:\/\//i.test(url) ? url : `https://${url}`;
};

export default function metaTags() {
  let root = process.cwd();

  return {
    name: 'meta-tags',

    configResolved(config) {
      root = config.root;
    },

    transformIndexHtml: {
      order: 'pre',
      handler(html) {
        let site;
        try {
          site = JSON.parse(
            fs.readFileSync(path.join(root, 'src', 'site.json'), 'utf8')
          );
        } catch {
          // Without the file there is nothing to inject; leave the page alone.
          return html;
        }

        const url = normaliseUrl(site.meta?.url);
        const name = site.hero?.name ?? '';
        const description = site.meta?.description ?? site.hero?.description ?? '';
        const title = site.meta?.title || name;
        const image = url ? `${url}/og.png` : '/og.png';

        const person = {
          '@context': 'https://schema.org',
          '@type': 'Person',
          name,
          url: url || undefined,
          email: site.contact?.email ? `mailto:${site.contact.email}` : undefined,
          jobTitle: site.meta?.jobTitle || undefined,
          address: site.hero?.location
            ? { '@type': 'PostalAddress', addressLocality: site.hero.location }
            : undefined,
          sameAs: (site.socials ?? [])
            .map((social) => social.href)
            .filter((href) => href?.startsWith('http')),
        };

        const tags = [
          `<title>${escape(title)}</title>`,
          `<meta name="description" content="${escape(description)}" />`,
          `<meta name="author" content="${escape(name)}" />`,
          '<meta name="theme-color" content="#131211" />',
          url ? `<link rel="canonical" href="${escape(url)}/" />` : '',
          '<meta property="og:type" content="website" />',
          `<meta property="og:site_name" content="${escape(name)}" />`,
          `<meta property="og:title" content="${escape(title)}" />`,
          `<meta property="og:description" content="${escape(description)}" />`,
          url ? `<meta property="og:url" content="${escape(url)}/" />` : '',
          `<meta property="og:image" content="${escape(image)}" />`,
          '<meta property="og:image:width" content="1200" />',
          '<meta property="og:image:height" content="630" />',
          `<meta property="og:image:alt" content="${escape(title)}" />`,
          '<meta name="twitter:card" content="summary_large_image" />',
          `<meta name="twitter:title" content="${escape(title)}" />`,
          `<meta name="twitter:description" content="${escape(description)}" />`,
          `<meta name="twitter:image" content="${escape(image)}" />`,
          `<script type="application/ld+json">${JSON.stringify(person)}</script>`,
        ]
          .filter(Boolean)
          .map((tag) => `    ${tag}`)
          .join('\n');

        return html.replace('<!--META-->', tags);
      },
    },
  };
}
