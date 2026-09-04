import { chromium } from 'playwright';

(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  
  page.on('console', msg => console.log('BROWSER CONSOLE:', msg.text()));
  page.on('requestfailed', request => console.log('REQUEST FAILED:', request.url(), request.failure().errorText));
  page.on('response', response => console.log('RESPONSE:', response.url(), response.status()));

  await page.goto('http://localhost:5200/auth/login');
  await page.waitForLoadState('networkidle');
  
  await page.getByText('Root User').click();
  await page.fill('input[type="email"]', 'admin@theblueprintcode.com');
  await page.fill('input[type="password"]', 'Admin@123');
  
  await page.getByRole('button', { name: 'Login', exact: true }).click();
  
  // Wait explicitly for a bit
  await page.waitForTimeout(3000);
  
  await browser.close();
})();
