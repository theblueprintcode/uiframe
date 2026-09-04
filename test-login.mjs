import { chromium } from 'playwright';

(async () => {
  console.log("Launching browser...");
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  
  console.log("Navigating to login page...");
  await page.goto('http://localhost:5200/auth/login');
  
  // Wait for the UI to be ready
  await page.waitForLoadState('networkidle');
  
  console.log("Switching to Root User tab...");
  // Click the Root User tab (it has the text "Root User")
  await page.getByText('Root User').click();
  
  console.log("Filling in credentials...");
  await page.fill('input[type="email"]', 'admin@theblueprintcode.com');
  await page.fill('input[type="password"]', 'Admin@123');
  
  console.log("Clicking Login...");
  // Click the Login button
  await page.getByRole('button', { name: 'Login', exact: true }).click();
  
  console.log("Waiting for network idle to see redirect or toast...");
  // Wait for either the dashboard redirect, or a toast message
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(1500); // Give it a second to render the toast or dashboard
  
  const currentUrl = page.url();
  console.log("Current URL after login:", currentUrl);
  
  // Save screenshot
  const screenshotPath = '/Users/mustafapatharia/.gemini/antigravity-ide/brain/bb7c5a9e-ba01-49ea-987b-1bdf6c1a136a/.tempmediaStorage/login_success.png';
  await page.screenshot({ path: screenshotPath, fullPage: true });
  console.log("Saved screenshot to:", screenshotPath);
  
  await browser.close();
  console.log("Done!");
})();
