// Astro settings for sofiaapgar.com.
// https://docs.astro.build/en/reference/configuration-reference/
import { defineConfig } from 'astro/config';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const SITE = 'https://sofiaapgar.com';

// After each build, make every link to another website (commissions page,
// articles, Instagram…) open in a new tab. Links within this site, email
// links and the YouTube player are left alone.
function externalLinksInNewTab() {
  return {
    name: 'external-links-new-tab',
    hooks: {
      'astro:build:done': async ({ dir }) => {
        const root = fileURLToPath(dir);
        const walk = async (d) => {
          for (const entry of await fs.readdir(d, { withFileTypes: true })) {
            const p = path.join(d, entry.name);
            if (entry.isDirectory()) await walk(p);
            else if (entry.name.endsWith('.html')) {
              const html = await fs.readFile(p, 'utf8');
              const out = html.replace(/<a\s([^>]*?)>/g, (tag, attrs) => {
                const href = attrs.match(/href="([^"]*)"/)?.[1] ?? '';
                if (!/^https?:\/\//i.test(href) || href.startsWith(SITE) || /\btarget=/.test(attrs)) return tag;
                const rest = attrs.replace(/\s*rel="[^"]*"/, '');
                return `<a ${rest} target="_blank" rel="noopener noreferrer">`;
              });
              if (out !== html) await fs.writeFile(p, out);
            }
          }
        };
        await walk(root);
      },
    },
  };
}

export default defineConfig({
  // The live address. Used for links shared on social media and for search engines.
  site: SITE,
  // Every page lives at a folder-style address, e.g. /work/sculpture/
  trailingSlash: 'always',
  integrations: [externalLinksInNewTab()],
});
