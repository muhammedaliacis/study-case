import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const ICONS_DIR = path.resolve(__dirname, '../src/assets/icons');
const OUTPUT_FILE = path.resolve(__dirname, '../src/components/ui/Icon/icons.ts');

function toPascalCase(str) {
  return str
    .split(/[-_]/)
    .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join('');
}

function generateIcons() {
  if (!fs.existsSync(ICONS_DIR)) {
    console.error(`Icons directory not found: ${ICONS_DIR}`);
    process.exit(1);
  }

  const files = fs.readdirSync(ICONS_DIR).filter(file => file.endsWith('.svg'));
  
  const imports = ["import type { FC, SVGProps } from 'react';"];
  const iconEntries = [];

  files.sort().forEach(file => {
    const iconName = path.basename(file, '.svg');
    const componentName = toPascalCase(iconName);
    
    imports.push(`import ${componentName} from '@assets/icons/${file}?react';`);
    iconEntries.push(`  '${iconName}': ${componentName},`);
  });

  const content = `${imports.join('\n')}

export const icons: Record<string, FC<SVGProps<SVGSVGElement>>> = {
${iconEntries.join('\n')}
};
`;

  fs.writeFileSync(OUTPUT_FILE, content);
  console.log(`Successfully generated ${OUTPUT_FILE}`);
}

generateIcons();
