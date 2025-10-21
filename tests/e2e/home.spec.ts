import { test, expect } from '@playwright/test';

test('homepage loads successfully', async ({ page }) => {
  await page.goto('/');

  await expect(page.getByRole('heading', { name: /welcome to cabello brooklyn/i })).toBeVisible();
  await expect(page.getByRole('link', { name: /book appointment/i })).toBeVisible();
});

test('navigation to booking page', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: /book appointment/i }).first().click();

  await expect(page).toHaveURL(/.*booking/);
  await expect(page.getByRole('heading', { name: /book your appointment/i })).toBeVisible();
});
