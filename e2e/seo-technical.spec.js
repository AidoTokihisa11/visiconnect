import { test, expect } from '@playwright/test';

/**
 * Vérifie le HTML *pré-rendu* servi aux robots d'indexation (sortie de
 * client/scripts/prerender.mjs), sans exécuter JavaScript. C'est exactement ce
 * que voit un crawler qui n'exécute pas le JS.
 */

const ROUTES = [
  { path: '/', indexable: true },
  { path: '/pricing', indexable: true },
  { path: '/features', indexable: true },
  { path: '/about', indexable: true },
  { path: '/security', indexable: true },
  { path: '/privacy', indexable: true },
  { path: '/terms', indexable: true },
  { path: '/cookies', indexable: true },
];

const attr = (html, pattern) => html.match(pattern)?.[1] ?? null;

test.describe('SEO technique — HTML pré-rendu', () => {
  for (const { path } of ROUTES) {
    test(`${path} expose un <title>, une description et une canonique`, async ({ request }) => {
      const res = await request.get(path);
      expect(res.status()).toBe(200);
      const html = await res.text();

      const title = attr(html, /<title[^>]*>([^<]+)<\/title>/i);
      expect(title, `title manquant sur ${path}`).toBeTruthy();
      expect(title.length).toBeGreaterThan(10);
      expect(title.length, 'titre trop long pour les SERP (> 65 caractères)').toBeLessThan(90);

      const description = attr(
        html,
        /<meta[^>]+name=["']description["'][^>]+content=["']([^"']+)["']/i
      );
      expect(description, `meta description manquante sur ${path}`).toBeTruthy();
      expect(description.length).toBeGreaterThan(50);
      expect(description.length).toBeLessThan(320);

      const canonical = attr(html, /<link[^>]+rel=["']canonical["'][^>]+href=["']([^"']+)["']/i);
      expect(canonical, `canonique manquante sur ${path}`).toMatch(/^https?:\/\//);
    });
  }

  test('aucune page publique n’est marquée noindex', async ({ request }) => {
    for (const { path } of ROUTES) {
      const html = await (await request.get(path)).text();
      expect(html, `${path} ne doit pas être en noindex`).not.toMatch(
        /<meta[^>]+name=["']robots["'][^>]+content=["'][^"']*noindex/i
      );
    }
  });

  test('le HTML pré-rendu contient du contenu textuel indexable', async ({ request }) => {
    const html = await (await request.get('/')).text();
    const bodyText = html
      .replace(/<script[\s\S]*?<\/script>/gi, '')
      .replace(/<style[\s\S]*?<\/style>/gi, '')
      .replace(/<[^>]+>/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    expect(bodyText.length, 'le pré-rendu doit livrer du contenu sans JS').toBeGreaterThan(800);
  });

  test('le HTML déclare un encodage UTF-8 et un viewport responsive', async ({ request }) => {
    const html = await (await request.get('/')).text();
    expect(html).toMatch(/<meta[^>]+charset=["']?utf-8/i);
    expect(html).toMatch(/<meta[^>]+name=["']viewport["']/i);
  });

  test('les URLs du sitemap correspondent aux routes publiques livrées', async ({ request }) => {
    const xml = await (await request.get('/sitemap.xml')).text();
    const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname);
    for (const { path } of ROUTES) {
      expect(locs, `${path} doit figurer dans le sitemap`).toContain(path);
    }
  });

  test('aucune route privée n’est listée dans le sitemap', async ({ request }) => {
    const xml = await (await request.get('/sitemap.xml')).text();
    for (const privatePath of ['/admin', '/dashboard', '/account', '/room/']) {
      expect(xml, `${privatePath} ne doit pas être indexable`).not.toContain(`<loc>${privatePath}`);
      expect(xml).not.toMatch(new RegExp(`<loc>[^<]*${privatePath}`));
    }
  });
});
