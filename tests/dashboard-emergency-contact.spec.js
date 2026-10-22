const { test, expect } = require('@playwright/test');

test('dashboard provides access to Emergency Contacts (#111)', async ({ page }) => {
  const email = process.env.SAAYAM_TEST_EMAIL;
  const password = process.env.SAAYAM_TEST_PASSWORD;

  expect(email).toBeTruthy();
  expect(password).toBeTruthy();

  await page.goto('/login');
  await page.locator('#email').fill(email);
  await page.locator('#password').fill(password);
  await page.locator('main').getByRole('button', { name: /log in|login/i }).click();

  await expect(page).toHaveURL(/\/dashboard(?:\/|$|\?)/, { timeout: 30000 });

  const emergencyContactsLink = page.getByRole('link', {
    name: /emergency contacts/i,
  });

  await expect(emergencyContactsLink).toBeVisible();
  await expect(emergencyContactsLink).toHaveAttribute('href', '/emergency-contact');

  await emergencyContactsLink.click();
  await expect(page).toHaveURL(/\/emergency-contact(?:\/|$|\?)/);

  await expect(page.getByRole('heading', { name: 'Emergency Contacts' })).toBeVisible();
  await expect(page.getByText('Police — 911', { exact: true })).toBeVisible();
  await expect(page.getByText('Fire Department — 911', { exact: true })).toBeVisible();
  await expect(page.getByText('Medical Emergency — 911', { exact: true })).toBeVisible();
  await expect(page.getByText('Ambulance — 911', { exact: true })).toBeVisible();
  await expect(page.getByText('Mental Health Crisis Line — 988', { exact: true })).toBeVisible();
  await expect(page.getByText('Suicide Prevention Hotline — 988', { exact: true })).toBeVisible();

  await expect(page.getByText(/back to dashboard/i)).toBeVisible();
});

test('Emergency Contacts page has no console errors, broken images, or placeholder text (#111)', async ({ page }) => {
  const email = process.env.SAAYAM_TEST_EMAIL;
  const password = process.env.SAAYAM_TEST_PASSWORD;

  expect(email).toBeTruthy();
  expect(password).toBeTruthy();

  await page.goto('/login');
  await page.locator('#email').fill(email);
  await page.locator('#password').fill(password);
  await page.locator('main').getByRole('button', { name: /log in|login/i }).click();
  await expect(page).toHaveURL(/\/dashboard(?:\/|$|\?)/, { timeout: 30000 });

  const consoleErrors = [];
  page.on('console', (message) => {
    if (message.type() === 'error') consoleErrors.push(message.text());
  });
  page.on('pageerror', (error) => consoleErrors.push(error.message));

  await page.getByRole('link', { name: /emergency contacts/i }).click();
  await expect(page).toHaveURL(/\/emergency-contact(?:\/|$|\?)/);
  await expect(page.getByRole('heading', { name: 'Emergency Contacts' })).toBeVisible();
  await expect(page.getByText('Suicide Prevention Hotline — 988', { exact: true })).toBeVisible();

  const bodyText = await page.locator('body').innerText();
  expect(bodyText).not.toMatch(/undefined|\bnull\b|\bNaN\b|\[object Object\]/);

  const brokenImages = await page.$$eval('img', (imgs) =>
    imgs.filter((img) => img.complete && img.naturalWidth === 0).map((img) => img.src)
  );
  expect(brokenImages).toEqual([]);

  expect(consoleErrors).toEqual([]);

  await page.getByText(/back to dashboard/i).click();
  await expect(page).toHaveURL(/\/dashboard(?:\/|$|\?)/);
});
