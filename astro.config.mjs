import { readdirSync } from 'node:fs';
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// Include filenames in the Markdown options so adding a screenshot invalidates Astro's content cache.
const files = readdirSync('public/blog').filter(name => name.startsWith('optional-')).map(name => `/blog/${name}`);
function optionalScreenshots({ files }) {
  return tree => {
    tree.children = tree.children.filter(node => {
      if (node.type !== 'paragraph' || node.children.length !== 1) return true;
      const [image] = node.children;
      return image.type !== 'image' || !image.url.startsWith('/blog/optional-') || files.includes(image.url);
    });
  };
}

export default defineConfig({
  site: 'https://koperski.is-a.dev',
  markdown: { remarkPlugins: [[optionalScreenshots, { files }]] },
  integrations: [
    sitemap(),
  ],
  i18n: {
    defaultLocale: 'pl',
    locales: ['pl', 'en'],
    routing: {
      prefixDefaultLocale: false,
    },
  },
  vite: {
    server: {
      allowedHosts: ['personal.koperski.tech'],
    },
  },
});
