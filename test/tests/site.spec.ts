import { test, expect } from '@playwright/test';

const solo = 'I built it solo';

const projects = [
  { slug: 'wordwise', title: 'WordWise', credit: solo, closing: 'The app has since been retired. The demo survives.' },
  { slug: 'snapameal', title: 'SnapAMeal', credit: solo, closing: 'The app has since been retired. The demo survives.' },
  { slug: 'dealdone', title: 'DealDone', credit: solo, closing: 'The app has since been retired. The demo survives.' },
  { slug: 'aigentpro', title: 'AigentPro', credit: 'We built it as a team of four, myself included', closing: 'The app has since been retired. The slides survive.' },
  { slug: 'cutfill', title: 'CutFill', credit: solo, closing: 'The app has since been retired. The demo survives.' },
  { slug: 'makedealcrm', title: 'MakeDealCRM', credit: solo, closing: 'The app has since been retired. The demo survives.' },
];

const pages = ['/', '/about/', '/contact/', ...projects.map((p) => `/work/${p.slug}/`), '/sermons/', '/sermons/ambient-bible-immersion/'];

test.describe('Redesign', () => {
  test('every page has the 2px orange header and footer lines and its own description', async ({ page }) => {
    const descriptions = new Set<string>();
    for (const path of pages) {
      await page.goto(path);
      await expect(page.locator('body > header')).toHaveCSS('border-bottom-width', '2px');
      await expect(page.locator('body > footer')).toHaveCSS('border-top-width', '2px');
      const description = await page.locator('meta[name="description"]').getAttribute('content');
      expect(description, path).toBeTruthy();
      descriptions.add(description!);
      await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', 'https://andrew.shindyapin.com/og.jpg');
    }
    expect(descriptions.size).toBe(pages.length);
  });

  test('each project has its own page, credits who built it, and has no live or code links', async ({ page }) => {
    for (const [index, project] of projects.entries()) {
      const response = await page.goto(`/work/${project.slug}/`);
      expect(response?.status()).toBe(200);
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(project.title);
      await expect(page.locator('main')).toContainText(project.credit);
      await expect(page.locator('main')).toContainText(project.closing);
      await expect(page.locator('main')).not.toContainText(/result/i);
      await expect(page.locator('main a[href*="github.com"]')).toHaveCount(0);
      const next = projects[(index + 1) % projects.length];
      await expect(page.locator('main a[href^="/work/"]')).toHaveAttribute('href', `/work/${next.slug}/`);
    }
  });

  test('project cards are reachable and usable by keyboard', async ({ page }) => {
    await page.goto('/');
    const cards = page.locator('#work a[href^="/work/"]');
    await expect(cards).toHaveCount(6);
    for (let i = 0; i < 40; i += 1) {
      await page.keyboard.press('Tab');
      if (await page.evaluate(() => document.activeElement?.getAttribute('href') === '/work/wordwise/')) break;
    }
    await expect(cards.first()).toBeFocused();
    await expect(cards.first()).toHaveAccessibleName('WordWise');
    await page.keyboard.press('Tab');
    await expect(cards.nth(1)).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/\/work\/snapameal\/$/);
  });

  test('the contact page has no email address', async ({ page }) => {
    await page.goto('/contact/');
    const html = await page.content();
    expect(html).not.toMatch(/mailto:/i);
    expect(await page.locator('body').innerText()).not.toMatch(/[\w.+-]+@[\w-]+\.[\w.]+/);
    await expect(page.getByLabel('Your email')).toHaveAttribute('type', 'email');
  });

  test('the contact form rejects blank fields and holds them while sending', async ({ page }) => {
    let posts = 0;
    let release!: () => void;
    const sent = new Promise<void>((resolve) => (release = resolve));
    await page.route('https://formspree.io/**', async (route) => {
      posts += 1;
      await sent;
      await route.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true}' });
    });
    await page.goto('/contact/');
    await page.getByLabel('Name').fill('   ');
    await page.getByLabel('Your email').fill('reader@example.com');
    await page.getByLabel('Message').fill('Hello');
    await page.getByRole('button', { name: 'Dispatch message' }).click();
    expect(posts).toBe(0);
    expect(await page.getByLabel('Name').evaluate((el: HTMLInputElement) => el.validity.valid)).toBe(false);

    await page.getByLabel('Name').fill('Reader');
    await page.getByRole('button', { name: 'Dispatch message' }).focus();
    await page.keyboard.press('Enter');
    await expect(page.getByLabel('Message')).toHaveJSProperty('readOnly', true);
    await expect(page.getByRole('status')).toHaveText('Dispatching your message…');
    expect(await page.evaluate(() => document.activeElement?.textContent?.trim())).toBe('Dispatching…');
    release();
    await expect(page.getByRole('status')).toContainText('Message dispatched');
    await expect(page.getByLabel('Message')).toHaveValue('');
    await expect(page.getByLabel('Message')).toHaveJSProperty('readOnly', false);
    expect(posts).toBe(1);
  });

  test('the phoenix goes home and glows without moving', async ({ page }) => {
    await page.goto('/about/');
    await page.locator('[data-phoenix]').click();
    await expect(page).toHaveURL(/\/$/);
    const bird = page.locator('[data-phoenix] img:visible');
    const before = await bird.boundingBox();
    await page.locator('[data-phoenix]').click();
    await expect(page.locator('html')).toHaveClass(/phx-lit/);
    await expect(bird).toHaveCSS('animation-name', 'phx-glow');
    await page.waitForTimeout(600);
    const during = await bird.boundingBox();
    expect(during).toEqual(before);
    await expect(bird).toHaveCSS('transform', 'none');
  });

  test('the background phoenix is on Home only and hidden below 900px', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('.ghost:visible')).toHaveCount(1);
    await page.goto('/about/');
    await expect(page.locator('.ghost')).toHaveCount(0);
    await page.setViewportSize({ width: 899, height: 900 });
    await page.goto('/');
    await expect(page.locator('.ghost:visible')).toHaveCount(0);
  });

  test('statement icons stay attached to their words', async ({ page }) => {
    await page.goto('/');
    const words = page.locator('.statement .kw');
    await expect(words).toHaveText(['unreasonable', 'government', 'rocket', 'materials']);
    for (const word of await words.all()) {
      await expect(word).toHaveCSS('white-space', 'nowrap');
    }
  });

  test('the theme switch works on every page', async ({ page }) => {
    for (const path of pages) {
      await page.goto(path);
      const before = await page.evaluate(() => document.documentElement.classList.contains('dark'));
      await page.locator('[data-theme-toggle]').click();
      expect(await page.evaluate(() => document.documentElement.classList.contains('dark'))).toBe(!before);
    }
  });

  test('the home grid has two columns on wide screens, as on the canvas', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    const tops = await page.locator('#work a[href^="/work/"]').evaluateAll((cards) => cards.map((card) => Math.round(card.getBoundingClientRect().top)));
    expect(tops[0]).toBe(tops[1]);
    expect(tops[2]).toBeGreaterThan(tops[1]);
  });

  test('the phone menu lives inside the main navigation and every page fits 320px', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 800 });
    await page.goto('/about/');
    await page.getByRole('button', { name: 'Open menu' }).click();
    await expect(page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Contact' })).toBeVisible();
    await page.setViewportSize({ width: 320, height: 700 });
    for (const path of pages) {
      await page.goto(path);
      expect(await page.evaluate(() => document.documentElement.scrollWidth), path).toBeLessThanOrEqual(320);
    }
  });

  test('the theme switch names the theme it turns on', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'light' });
    await page.goto('/');
    const toggle = page.locator('[data-theme-toggle]');
    await expect(toggle).toHaveAttribute('aria-label', 'Switch to dark theme');
    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-label', 'Switch to light theme');
  });

  test('the bird and the name are one link home', async ({ page }) => {
    await page.goto('/contact/');
    await expect(page.locator('header a[href="/"]')).toHaveCount(1);
    await expect(page.locator('header a[href="/"]')).toHaveAccessibleName('Andrew Shindyapin, home');
  });

  test('robots.txt and the sitemap are published', async ({ request }) => {
    const robots = await request.get('/robots.txt');
    expect(robots.ok()).toBe(true);
    expect(await robots.text()).toContain('Sitemap: https://andrew.shindyapin.com/sitemap-index.xml');
    const sitemap = await request.get('/sitemap-0.xml');
    expect(sitemap.ok()).toBe(true);
    const xml = await sitemap.text();
    for (const path of pages) expect(xml).toContain(`https://andrew.shindyapin.com${path}`);
  });
});
