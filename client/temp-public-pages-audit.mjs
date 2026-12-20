export default async function run(page) {
  const paths = [
    '/',
    '/features',
    '/pricing',
    '/about',
    '/demo',
    '/security',
    '/contact',
    '/developer',
    '/docs',
    '/integrations',
    '/partners',
    '/blog',
    '/community',
    '/careers',
    '/status',
    '/support',
    '/user-guide',
    '/changelog',
    '/privacy',
    '/terms',
    '/cookies',
    '/legal',
  ];

  const results = [];
  for (const path of paths) {
    await page.goto(new URL(path, page.url()).href, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('main h1', { timeout: 12000 }).catch(() => {});
    results.push(await page.evaluate((currentPath) => {
      const main = document.querySelector('main');
      const text = main?.innerText.replace(/\s+/g, ' ').trim() || '';
      return {
        path: currentPath,
        title: document.querySelector('h1')?.innerText.trim() || '(no h1)',
        h2: [...(main?.querySelectorAll('h2') || [])].map((node) => node.innerText.trim()).slice(0, 7),
        sections: main?.querySelectorAll('section, article').length || 0,
        chars: text.length,
        excerpt: text.slice(0, 700),
      };
    }, path));
  }
  return results;
}
