// Compila el informe en dist/: un script IIFE y su CSS, para que index.html se abra con doble clic (file://).
import * as esbuild from 'esbuild';
import {copyFileSync, mkdirSync, rmSync} from 'node:fs';

const watch = process.argv.includes('--watch');
rmSync('dist', {recursive: true, force: true});
mkdirSync('dist', {recursive: true});
copyFileSync('src/index.html', 'dist/index.html');

const options = {
  entryPoints: {informe: 'src/main.jsx'},
  bundle: true,
  format: 'iife',
  outdir: 'dist',
  minify: !watch,
  sourcemap: watch,
  jsx: 'automatic',
  loader: {'.woff2': 'file', '.woff': 'file'},
  assetNames: 'fuentes/[name]',
  define: {'process.env.NODE_ENV': watch ? '"development"' : '"production"'},
  target: ['chrome110', 'edge110', 'firefox115', 'safari16'],
  logLevel: 'info',
};

if (watch) {
  const ctx = await esbuild.context(options);
  await ctx.watch();
} else {
  await esbuild.build(options);
}
