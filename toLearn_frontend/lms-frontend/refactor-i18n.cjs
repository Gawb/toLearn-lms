const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

// Find all files containing AppStrings
const filesOutput = execSync('grep -rl "AppStrings" src/presentation').toString();
const files = filesOutput.split('\n').filter(Boolean);

let successCount = 0;

files.forEach(file => {
    // skip the actual translation files
    if (file.includes('assets/text/es.ts') || file.includes('assets/text/en.ts') || file.includes('assets/text/strings.ts')) return;

    let content = fs.readFileSync(file, 'utf8');

    // Calculate relative path to context
    const matchPresentation = file.match(/src\/presentation\/(.*)$/);
    if (!matchPresentation) return;

    const parts = matchPresentation[1].split('/');
    const upCount = parts.length - 1;
    const relativePath = '../'.repeat(upCount) + 'context/LanguageContext';

    // 1. Replace import
    const importRegex = /import\s+\{\s*AppStrings\s*\}\s+from\s+['"][^'"]+['"];?/g;

    if (importRegex.test(content)) {
        content = content.replace(importRegex, `import { useLanguage } from '${relativePath}';`);
    } else {
        // Si no está el import explícito pero se usa AppStrings (raro, pero posible)
        if (content.includes('AppStrings.') && !content.includes('useLanguage')) {
            content = `import { useLanguage } from '${relativePath}';\n` + content;
        }
    }

    // 2. Inject `const { t } = useLanguage();`
    // We look for the main React component declaration
    // We need to be careful with hooks vs components, but hooks work identically with context.
    // Try to find the start of the function body.
    if (!content.includes('const { t } = useLanguage();')) {
        // Regex para cazar: `const ModuleSidebar = (props) => {` o `export default function Navbar() {`
        // Excluimos explícitamente llamadas a arrow functions como `map(user => {`
        content = content.replace(/(?:export\s+(?:default\s+)?)?(?:const\s+[A-Z_a-z0-9]+\s*(?::\s*React\.FC(?:<[^>]+>)?\s*)?=\s*(?:\([^)]*\)|[A-Za-z0-9_]+)\s*=>\s*\{|function\s+[A-Z_a-z0-9]+\s*\([^)]*\)\s*\{)/, (match) => {
            return `${match}\n    const { t } = useLanguage();`;
        });
    }

    // 3. Replace AppStrings. with t.
    content = content.replace(/AppStrings\./g, 't.');

    fs.writeFileSync(file, content, 'utf8');
    successCount++;
    console.log(`[OK] Refactored ${file}`);
});

console.log(`\nProceso completado. ${successCount} archivos modificados.`);
