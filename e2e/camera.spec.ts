import { test, expect } from '@playwright/test';

test.describe('Universal Camera SDK - Basic Example', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/examples/basic/index.html');
    await page.waitForLoadState('domcontentloaded');
  });

  test('loads the example page', async ({ page }) => {
    await expect(page.locator('h1')).toContainText('Universal Camera');
    await expect(page.locator('#preview')).toBeVisible();
    await expect(page.locator('#start')).toBeVisible();
    await expect(page.locator('#capture')).toBeVisible();
    await expect(page.locator('#record')).toBeVisible();
  });

  test('has disabled capture/record buttons initially', async ({ page }) => {
    await expect(page.locator('#capture')).toBeDisabled();
    await expect(page.locator('#record')).toBeDisabled();
    await expect(page.locator('#stop')).toBeDisabled();
    await expect(page.locator('#stop-recording')).toBeDisabled();
  });

  test('starts camera and enables buttons', async ({ page }) => {
    // This test will fail in headless CI without camera permission
    // It's here as a template for manual/local testing
    test.skip(!process.env.CAMERA_TEST, 'Requires camera permission - set CAMERA_TEST=1');

    await page.locator('#start').click();
    await expect(page.locator('#start')).toBeDisabled();
    await expect(page.locator('#capture')).toBeEnabled();
    await expect(page.locator('#record')).toBeEnabled();
    await expect(page.locator('#stop')).toBeEnabled();
  });

  test('auto capture controls are present', async ({ page }) => {
    await expect(page.locator('#autoCaptureInterval')).toBeVisible();
    await expect(page.locator('#startAutoCapture')).toBeVisible();
    await expect(page.locator('#stopAutoCapture')).toBeVisible();
  });

  test('auto record controls are present', async ({ page }) => {
    await expect(page.locator('#autoRecordDuration')).toBeVisible();
    await expect(page.locator('#startAutoRecord')).toBeVisible();
    await expect(page.locator('#stopAutoRecord')).toBeVisible();
  });
});

test.describe('Camera SDK API', () => {
  test('SDK is loadable via module', async ({ page }) => {
    await page.goto('/examples/basic/index.html');

    const sdkLoaded = await page.evaluate(async () => {
      try {
        const { UniversalCamera } = await import('/dist/index.js');
        const camera = new UniversalCamera();
        return typeof camera.start === 'function';
      } catch {
        return false;
      }
    });

    expect(sdkLoaded).toBe(true);
  });
});