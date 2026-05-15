import { test, expect } from '@playwright/test';

test('user can register, login, and create a community', async ({ page }) => {
  const unique = Date.now();
  const displayName = `playwright-${unique}`;
  const email = `playwright-${unique}@example.com`;
  const password = 'Password123!@#';
  const communityName = `Playwright Community ${unique}`;
  const communityDescription = 'A community created by Playwright E2E testing.';

  await page.goto('/');
  await expect(page.locator('text=Welcome back')).toBeVisible();

  await page.click('#registerBtn');
  await expect(page.locator('#registerForm')).toBeVisible();

  await page.fill('#firstName', 'Playwright');
  await page.fill('#lastName', 'Tester');
  await page.fill('#email', email);
  await page.fill('#displayName', displayName);
  await page.fill('#password', password);
  await page.fill('#verify', password);
  await page.click('#registerBtn');

  await expect(page.locator('text=Welcome')).toBeVisible();

  await page.click('#loginBtn');
  await expect(page.locator('#loginForm')).toBeVisible();

  await page.fill('#email', email);
  await page.fill('#password', password);
  await page.click('#loginBtn');

  await expect(page.locator('#userButton')).toHaveText(displayName);

  await page.click('#createCommunity');
  await expect(page.locator('#communityForm')).toBeVisible();

  await page.fill('#communityName', communityName);
  await page.fill('#communityDesc', communityDescription);
  await page.click('#engenderBtn');

  await expect(page.locator('#pageHeader')).toHaveText(communityName);
});
