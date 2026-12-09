import { build } from 'esbuild';
import { mkdirSync, copyFileSync, cpSync } from 'fs';
mkdirSync('www', { recursive: true });
copyFileSync('src/index.html', 'www/index.html');
cpSync('src/public', 'www', { recursive: true });
await build({ entryPoints: ['src/fb.js'], bundle: true, minify: true, format: 'iife', outfile: 'www/fb.js', target: 'es2020' });
console.log('www ready');
