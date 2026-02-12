import { execSync } from 'node:child_process';

console.log('Building widget...');
execSync('npx vite build --config vite.config.widget.ts', { stdio: 'inherit' });
console.log('Widget built successfully: dist/widget/');
