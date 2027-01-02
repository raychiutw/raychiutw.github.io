import { test, expect } from '@playwright/test';

// Astro 7 預設用 JSX 規則處理空白：相鄰的行內元素換行後不再留空白，需要時要明寫 {' '}。
test.describe('行內元素之間的空白', () => {
  test('標籤頁的名稱與篇數之間有空白', async ({ page }) => {
    await page.goto('/tags/');
    const tags = page.locator('main a[href^="/tags/"]');
    await expect(tags.first()).toHaveText(/^#\S.* \(\d+\)$/);
  });

  test('分類頁的名稱與篇數之間有空白', async ({ page }) => {
    await page.goto('/categories/');
    await expect(page.locator('main li').first()).toHaveText(/^\S.* \(\d+\)$/);
  });

  test('歸檔頁的日期與標題之間有空白（搜尋索引會用到）', async ({ page }) => {
    await page.goto('/archives/');
    await expect(page.locator('main li').first()).toHaveText(/^\d{4}-\d{2}-\d{2} \S/);
  });

  test('文章的日期、分類、閱讀時間之間有空白（搜尋索引會用到）', async ({ page }) => {
    await page.goto('/');
    await page.locator('article h2 a').first().click();
    await expect(page.locator('article header time + a')).toBeVisible();
    await expect(page.locator('article header div').first()).toHaveText(
      /^\d{4}-\d{2}-\d{2} \S.* \d+ 分鐘閱讀$/,
    );
  });
});
