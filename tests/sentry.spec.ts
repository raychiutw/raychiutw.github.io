import { test, expect } from '@playwright/test';

test('Sentry 只送錯誤本身，不收集 cookie、IP 等使用者資訊', async ({ page, context }) => {
  const envelopes: string[] = [];
  await page.route(/\.sentry\.io\//, async (route) => {
    envelopes.push(route.request().postData() ?? '');
    await route.fulfill({ status: 200, json: {} });
  });
  await context.addCookies([
    { name: 'probe', value: 'cookie-value', url: 'http://localhost:4321' },
  ]);

  await page.goto('/?remote-addr=query-value');
  await page.evaluate(() => {
    setTimeout(() => {
      throw new Error('sentry-probe');
    });
  });

  const findEvent = () => envelopes.find((body) => body.includes('sentry-probe')) ?? '';
  await expect.poll(findEvent).not.toBe('');

  const event = findEvent()
    .split('\n')
    .filter(Boolean)
    .map((line) => JSON.parse(line))
    .find((item) => item.exception);

  expect(event.sdk.settings.infer_ip).toBe('never');
  expect(event.user).toBeUndefined();
  expect(event.request.cookies).toBeUndefined();
  expect(Object.keys(event.request.headers)).toEqual(['User-Agent']);
  expect(JSON.stringify(event)).not.toContain('cookie-value');
  expect(JSON.stringify(event)).not.toContain('query-value');
});
