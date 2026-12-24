import { test, expect } from '@playwright/test';

test('landing page loads and navigates to citizen login', async ({ page }) => {
  await page.goto('/');

  await expect(
    page.getByRole('heading', { name: /See the Problem\. Report the Change\./i })
  ).toBeVisible();

  await page.getByRole('link', { name: 'Sign In' }).first().click();
  await expect(page).toHaveURL(/\/login/);
  await expect(page.getByRole('heading', { name: 'Welcome back' })).toBeVisible();
});

test('authority login redirects to authority console', async ({ page }) => {
  await page.goto('/login');

  await page.getByLabel('Email Address').fill('authority@civiclens.gov');
  await page.getByLabel('Password', { exact: true }).fill('password123');
  await page.getByRole('button', { name: /sign in/i }).click();

  await expect(page).toHaveURL(/\/authority\/overview/, { timeout: 10000 });
  await expect(
    page.getByRole('heading', { name: 'Operations Overview' })
  ).toBeVisible();
});