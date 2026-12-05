const { test, expect } = require('@playwright/test');

const SIGNUP_URL = '/signup';

async function fillValidSignupForm(page) {
  await page.goto(SIGNUP_URL);
  await page.locator('#firstName').fill('Test');
  await page.locator('#lastName').fill('User');
  await page.locator('#email').fill('qa.automation@example.com');
  await page.locator('#phone').fill('2025550123');
  await page.locator('#password').fill('Abcdefgh1@');
  await page.locator('#confirmPassword').fill('Abcdefgh1@');
  await page.locator('input[type="checkbox"]').check();
}

async function blockMutationRequests(page) {
  await page.route('**/*', async route => {
    const method = route.request().method();
    if (method === 'GET' || method === 'HEAD') {
      await route.continue();
    } else {
      await route.abort();
    }
  });
}

test.describe('Sign-Up Page - Issue #103', () => {
  test('TC-SU-001 - Sign-up page loads with button initially disabled', async ({ page }) => {
    await page.goto(SIGNUP_URL);
    await expect(page.locator('#firstName')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Sign up' })).toBeDisabled();
  });

  test('TC-SU-002 - Required sign-up fields are visible', async ({ page }) => {
    await page.goto(SIGNUP_URL);

    for (const selector of [
      '#firstName', '#lastName', '#email', '#countryCode',
      '#phone', '#country', '#password', '#confirmPassword',
    ]) {
      await expect(page.locator(selector)).toBeVisible();
    }
  });

  test('TC-SU-030 - Valid form enables Sign Up button', async ({ page }) => {
    await fillValidSignupForm(page);
    await expect(page.getByRole('button', { name: 'Sign up' })).toBeEnabled();
  });

  test('TC-SU-025 - Password mismatch displays validation error', async ({ page }) => {
    await blockMutationRequests(page);
    await fillValidSignupForm(page);
    await page.locator('#confirmPassword').fill('Abcdefgh2@');
    await page.getByRole('button', { name: 'Sign up' }).click();
    await expect(page.getByText('Passwords do not match')).toBeVisible();
  });

  test('TC-SU-017 - Invalid phone displays validation after blur', async ({ page }) => {
    await fillValidSignupForm(page);
    await page.locator('#phone').fill('1234567890');
    await page.locator('#phone').press('Tab');
    await expect(page.getByText('Please enter a valid phone number')).toBeVisible();
  });

  test('TC-SU-019 - Weak password displays all password requirements', async ({ page }) => {
    await fillValidSignupForm(page);
    await page.locator('#password').fill('abc');
    await page.locator('#password').press('Tab');

    const requirements = [
      'Password must contain at least 8 characters.',
      'Password must contain at least 1 number.',
      'Password must contain at least 1 special character.',
      'Password must contain at least 1 uppercase letter.',
      'Password must contain at least 1 lowercase letter.',
    ];

    for (const message of requirements) {
      await expect(page.getByText(message, { exact: true })).toBeVisible();
    }
  });

  test('TC-SU-010 - Invalid email is rejected by browser validation', async ({ page }) => {
    await fillValidSignupForm(page);
    const email = page.locator('#email');

    await email.fill('invalid-email');

    const validity = await email.evaluate(el => ({
      valid: el.checkValidity(),
      typeMismatch: el.validity.typeMismatch,
    }));

    expect(validity.valid).toBe(false);
    expect(validity.typeMismatch).toBe(true);
  });

  test('TC-SU-026 - Password visibility toggle shows and hides password', async ({ page }) => {
    await page.goto(SIGNUP_URL);
    const input = page.locator('#password');
    await input.fill('Abcdefgh1@');
    const toggle = input.locator('xpath=..').locator('button');

    await toggle.click();
    await expect(input).toHaveAttribute('type', 'text');

    await toggle.click();
    await expect(input).toHaveAttribute('type', 'password');
  });

  test('TC-SU-027 - Confirm password visibility toggle shows and hides password', async ({ page }) => {
    await page.goto(SIGNUP_URL);
    const input = page.locator('#confirmPassword');
    await input.fill('Abcdefgh1@');
    const toggle = input.locator('xpath=..').locator('button');

    await toggle.click();
    await expect(input).toHaveAttribute('type', 'text');

    await toggle.click();
    await expect(input).toHaveAttribute('type', 'password');
  });

  test('TC-SU-028 - Terms checkbox controls form eligibility', async ({ page }) => {
    await fillValidSignupForm(page);
    const checkbox = page.locator('input[type="checkbox"]');
    await expect(page.getByRole('button', { name: 'Sign up' })).toBeEnabled();
    await checkbox.uncheck();
    await expect(page.getByRole('button', { name: 'Sign up' })).toBeDisabled();
  });

  test('TC-SU-014 - Country selection updates selected value', async ({ page }) => {
    await page.goto(SIGNUP_URL);
    const country = page.locator('#country');
    await country.selectOption('IN');
    await expect(country).toHaveValue('IN');
  });

  test('TC-SU-007 - First name is required and Sign Up remains disabled', async ({ page }) => {
    await fillValidSignupForm(page);
    const firstName = page.locator('#firstName');
    await firstName.fill('');
    await expect(firstName).toHaveAttribute('required', '');
    await expect(firstName).toHaveJSProperty('validity.valid', false);
    await expect(page.getByRole('button', { name: 'Sign up' })).toBeDisabled();
  });

  test('TC-SU-008 - Last name is required and Sign Up remains disabled', async ({ page }) => {
    await fillValidSignupForm(page);
    const lastName = page.locator('#lastName');
    await lastName.fill('');
    await expect(lastName).toHaveAttribute('required', '');
    await expect(lastName).toHaveJSProperty('validity.valid', false);
    await expect(page.getByRole('button', { name: 'Sign up' })).toBeDisabled();
  });

  test('TC-SU-016 - Phone country-code selection updates selected value', async ({ page }) => {
    await page.goto(SIGNUP_URL);
    const countryCode = page.locator('#countryCode');
    await countryCode.selectOption('IN');
    await expect(countryCode).toHaveValue('IN');
  });

  test('TC-SU-029 - Terms and Conditions link has the expected destination href', async ({ page }) => {
    await page.goto(SIGNUP_URL);
    const termsLink = page.getByRole('main').getByRole('link', { name: 'Terms and Conditions' });
    await expect(termsLink).toHaveAttribute('href', '/terms-and-conditions');
  });

  test('TC-SU-032 - Login navigation opens the login page', async ({ page }) => {
    await page.goto(SIGNUP_URL);

    const loginLink = page.getByRole('main').getByRole('button', { name: 'Log In' });
    await loginLink.click();

    await expect(page).toHaveURL(/login/i);
  });

  for (const width of [320, 768, 1024, 1440]) {
    test(`TC-SU-033-036 - Responsive layout at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(SIGNUP_URL);

      await expect(page.locator('#firstName')).toBeVisible();
      await expect(page.locator('#email')).toBeVisible();
      await expect(page.getByRole('button', { name: 'Sign up' })).toBeVisible();

      const dimensions = await page.evaluate(() => ({
        viewport: document.documentElement.clientWidth,
        content: document.documentElement.scrollWidth,
      }));

      expect(
        dimensions.content,
        `Horizontal overflow at ${width}px`
      ).toBeLessThanOrEqual(dimensions.viewport);
    });
  }

  test('TC-SU-037 - Keyboard navigation reaches Sign Up button', async ({ page }) => {
    await fillValidSignupForm(page);
    await page.locator('#firstName').focus();

    const signUpButton = page.getByRole('button', { name: 'Sign up' });
    let reachedSignUpButton = false;

    for (let i = 0; i < 15; i += 1) {
      if (await signUpButton.evaluate(button => button === document.activeElement)) {
        reachedSignUpButton = true;
        break;
      }
      await page.keyboard.press('Tab');
    }

    expect(reachedSignUpButton).toBe(true);
    await expect(signUpButton).toBeFocused();
  });

  test('TC-SU-038 - Terms checkbox can be toggled using keyboard', async ({ page }) => {
    await fillValidSignupForm(page);
    const checkbox = page.locator('input[type="checkbox"]');

    await checkbox.focus();
    await page.keyboard.press('Space');
    await expect(checkbox).not.toBeChecked();

    await page.keyboard.press('Space');
    await expect(checkbox).toBeChecked();
  });

});
