import { existsSync } from 'node:fs';
import { rm } from 'node:fs/promises';
import { defineConfig, type Plugin } from 'vite';
import { tour } from './src/tour.config';

/** Puts the page title and sharing tags from the config into index.html. */
function tourPage(): Plugin {
  const { site } = tour;
  let isBuild = false;

  return {
    name: 'tour-page',
    configResolved(config) {
      isBuild = config.command === 'build';
    },
    buildStart() {
      if (isBuild && !existsSync(`public/${site.socialImage}`)) this.error(`File not found: public/${site.socialImage}`);
      if (isBuild && !site.url) {
        this.warn('site.url is empty in src/tour.config.ts, so shared links will not show a preview image.');
      }
    },
    // The original photos are only used to make the textures, so they are not published.
    async writeBundle(options) {
      if (options.dir) await rm(`${options.dir}/photos`, { recursive: true, force: true });
    },
    transformIndexHtml() {
      const base = site.url && !site.url.endsWith('/') ? `${site.url}/` : site.url;
      const meta = (key: 'name' | 'property', name: string, content: string) => ({
        tag: 'meta',
        attrs: { [key]: name, content },
        injectTo: 'head' as const,
      });
      return [
        { tag: 'title', children: site.pageTitle, injectTo: 'head' },
        meta('name', 'description', site.description),
        meta('property', 'og:type', 'website'),
        meta('property', 'og:site_name', site.businessName),
        meta('property', 'og:title', site.pageTitle),
        meta('property', 'og:description', site.description),
        meta('name', 'twitter:card', 'summary_large_image'),
        // Sharing sites need full addresses, so these wait until site.url is set.
        ...(base
          ? [
              meta('property', 'og:url', base),
              meta('property', 'og:image', base + site.socialImage),
              meta('property', 'og:image:width', '1200'),
              meta('property', 'og:image:height', '630'),
              meta('property', 'og:image:alt', site.pageTitle),
              { tag: 'link', attrs: { rel: 'canonical', href: base }, injectTo: 'head' as const },
            ]
          : []),
      ];
    },
  };
}

export default defineConfig({
  // Relative paths, so the built site works in any folder of any web host.
  base: './',
  plugins: [tourPage()],
  build: {
    // three.js is large but needed at once.
    chunkSizeWarningLimit: 1200,
  },
});
