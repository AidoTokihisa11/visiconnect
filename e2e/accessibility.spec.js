import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

/**
 * Audit d'accessibilité automatisé (axe-core) sur les pages publiques.
 *
 * Périmètre : WCAG 2.1 niveaux A et AA — référentiel sur lequel s'appuie le
 * RGAA 4.1. L'audit automatisé couvre environ 30 à 40 % des critères ; les
 * critères restants (pertinence des alternatives textuelles, ordre de lecture,
 * cohérence de la navigation) relèvent d'un contrôle manuel documenté dans
 * docs/conformite-w3c-compatibilite-navigateurs.md.
 */

const PUBLIC_ROUTES = ['/', '/pricing', '/features', '/about', '/security'];
const LEGAL_ROUTES = ['/privacy', '/terms', '/cookies', '/legal'];

const audit = (page) =>
  new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();

test.describe('Accessibilité — pages publiques', () => {
  for (const route of PUBLIC_ROUTES) {
    test(`${route} ne présente aucune violation axe bloquante (critical/serious)`, async ({
      page,
    }) => {
      await page.goto(route, { waitUntil: 'domcontentloaded' });
      await expect(page.locator('h1').first()).toBeVisible({ timeout: 15_000 });

      const { violations } = await audit(page);
      const blocking = violations.filter((v) => ['critical', 'serious'].includes(v.impact));

      expect(
        blocking.map((v) => `${v.id} (${v.impact}) — ${v.nodes.length} occurrence(s)`),
        'Violations WCAG A/AA bloquantes détectées'
      ).toEqual([]);
    });
  }
});

test.describe('Accessibilité — structure du document', () => {
  test('la racine HTML déclare la langue du contenu (WCAG 3.1.1)', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('html')).toHaveAttribute('lang', /^(fr|en|de|es|ru|ca)/);
  });

  test('chaque page publique expose un titre unique et un seul <h1>', async ({ page }) => {
    const titles = new Set();
    for (const route of PUBLIC_ROUTES) {
      await page.goto(route, { waitUntil: 'domcontentloaded' });
      const title = await page.title();
      expect(title.length, `Titre manquant sur ${route}`).toBeGreaterThan(5);
      titles.add(title);
      await expect(page.locator('h1')).toHaveCount(1, { timeout: 15_000 });
    }
    expect(titles.size, 'Les titres de page doivent être distincts (SEO)').toBe(
      PUBLIC_ROUTES.length
    );
  });

  test('la navigation au clavier atteint un élément interactif visible', async ({ page }) => {
    await page.goto('/');
    await page.keyboard.press('Tab');
    const focused = page.locator(':focus');
    await expect(focused).toBeVisible();
  });

  test('toutes les images portent un attribut alt (WCAG 1.1.1)', async ({ page }) => {
    await page.goto('/');
    const missing = await page.locator('img:not([alt])').count();
    expect(missing).toBe(0);
  });
});

test.describe('Conformité légale — pages obligatoires', () => {
  for (const route of LEGAL_ROUTES) {
    test(`${route} est accessible et indexable`, async ({ page, request }) => {
      const res = await request.get(route);
      expect(res.status(), `${route} doit répondre 200`).toBe(200);

      await page.goto(route, { waitUntil: 'domcontentloaded' });
      await expect(page.locator('h1').first()).toBeVisible({ timeout: 15_000 });
      const text = await page.locator('body').innerText();
      expect(text.length, `${route} doit avoir un contenu substantiel`).toBeGreaterThan(500);
    });
  }

  test('la page de confidentialité mentionne le RGPD et les droits des personnes', async ({
    page,
  }) => {
    await page.goto('/privacy', { waitUntil: 'domcontentloaded' });
    const text = (await page.locator('body').innerText()).toLowerCase();
    expect(text).toContain('rgpd');
    expect(text).toMatch(/droit (d'accès|d’accès|à l'effacement|à l’effacement)|rectification/);
  });

  test('la page cookies décrit les catégories de traceurs', async ({ page }) => {
    await page.goto('/cookies', { waitUntil: 'domcontentloaded' });
    const text = (await page.locator('body').innerText()).toLowerCase();
    expect(text).toContain('cookie');
    expect(text).toMatch(/essentiel|nécessaire|analytique|mesure d'audience|mesure d’audience/);
  });

  test('les pages légales sont atteignables depuis le pied de page', async ({ page }) => {
    await page.goto('/');
    const footer = page.locator('footer');
    await expect(footer).toBeVisible({ timeout: 15_000 });
    await expect(footer.getByRole('link', { name: /mentions l[ée]gales/i })).toBeVisible();
    await expect(footer.getByRole('link', { name: /confidentialit[ée]/i })).toBeVisible();
  });
});
