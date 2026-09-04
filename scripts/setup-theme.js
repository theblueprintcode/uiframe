const fs = require('fs');
const path = require('path');

const GLOBALS_CSS_PATH = path.join(__dirname, '../src/app/globals.css');

// Parse CLI arguments
const args = process.argv.slice(2);
const options = {};
args.forEach(arg => {
  if (arg.startsWith('--')) {
    const [key, value] = arg.split('=');
    if (value) {
      options[key.replace('--', '')] = value;
    }
  }
});

const defaultTheme = {
  primary: '221.2 83.2% 53.3%',
  radius: '0.5rem',
};

const newTheme = {
  ...defaultTheme,
  ...options
};

console.log('Applying new theme configuration...');

try {
  let cssContent = fs.readFileSync(GLOBALS_CSS_PATH, 'utf-8');

  // Replace primary colors for light mode (and dark mode implicitly if using same variables)
  cssContent = cssContent.replace(
    /--primary:\s*[^;]+;/g,
    `--primary: ${newTheme.primary};`
  );
  
  // Replace radius
  cssContent = cssContent.replace(
    /--radius:\s*[^;]+;/g,
    `--radius: ${newTheme.radius};`
  );

  fs.writeFileSync(GLOBALS_CSS_PATH, cssContent, 'utf-8');
  console.log('✅ Theme updated successfully in src/app/globals.css');
  console.log(`Primary Color: ${newTheme.primary}`);
  console.log(`Radius: ${newTheme.radius}`);
  console.log('\nYou can now run `bun dev` to see the changes.');
} catch (error) {
  console.error('Failed to update theme:', error);
  process.exit(1);
}
