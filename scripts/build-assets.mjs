#!/usr/bin/env node
/**
 * Modern zero-legacy asset build script for Gophish Enterprise.
 * Minifies all frontend app scripts (preserving webpack-bundled passwords.min.js)
 * and concatenates + minifies the full CSS bundle including commercial.css.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const args = new Set(process.argv.slice(2));
const jsOnly = args.has('--js-only');
const cssOnly = args.has('--css-only');

let esbuild = null;
try {
  esbuild = await import('esbuild');
} catch {
  console.warn('[build-assets] esbuild not installed; falling back to clean unminified bundling.');
}

const appDir = path.join(rootDir, 'static', 'js', 'src', 'app');
const distAppDir = path.join(rootDir, 'static', 'js', 'dist', 'app');
const cssDir = path.join(rootDir, 'static', 'css');
const distCssPath = path.join(rootDir, 'static', 'css', 'dist', 'gophish.css');

const appScripts = [
  'autocomplete.js',
  'audit.js',
  'api_docs.js',
  'campaign_results.js',
  'campaigns.js',
  'dashboard.js',
  'gophish.js',
  'groups.js',
  'i18n.js',
  'landing_pages.js',
  'sending_profiles.js',
  'settings.js',
  'templates.js',
  'theme.js',
  'users.js',
  'webhooks.js'
];

const cssOrder = [
  'bootstrap.min.css',
  'main.css',
  'dashboard.css',
  'flat-ui.css',
  'dataTables.bootstrap.css',
  'font-awesome.min.css',
  'chartist.min.css',
  'bootstrap-datetime.css',
  'checkbox.css',
  'sweetalert2.min.css',
  'select2.min.css',
  'select2-bootstrap.min.css',
  'commercial.css'
];

async function buildJS() {
  fs.mkdirSync(distAppDir, { recursive: true });
  for (const file of appScripts) {
    const srcPath = path.join(appDir, file);
    const outPath = path.join(distAppDir, file.replace(/\.js$/, '.min.js'));
    const code = fs.readFileSync(srcPath, 'utf8');
    if (esbuild) {
      const result = await esbuild.transform(code, {
        loader: 'js',
        minify: true,
        target: ['es2018']
      });
      fs.writeFileSync(outPath, result.code, 'utf8');
    } else {
      fs.writeFileSync(outPath, code, 'utf8');
    }
    console.log(`[JS]  ${file} -> ${path.relative(rootDir, outPath)} (${fs.statSync(outPath).size} bytes)`);
  }
}

async function buildCSS() {
  fs.mkdirSync(path.dirname(distCssPath), { recursive: true });
  let combined = '';
  for (const file of cssOrder) {
    const srcPath = path.join(cssDir, file);
    if (!fs.existsSync(srcPath)) {
      throw new Error(`Missing CSS source file: ${srcPath}`);
    }
    combined += `\n/* === ${file} === */\n` + fs.readFileSync(srcPath, 'utf8') + '\n';
  }
  if (esbuild) {
    const result = await esbuild.transform(combined, {
      loader: 'css',
      minify: true
    });
    fs.writeFileSync(distCssPath, result.code, 'utf8');
  } else {
    fs.writeFileSync(distCssPath, combined, 'utf8');
  }
  console.log(`[CSS] ${cssOrder.length} files -> ${path.relative(rootDir, distCssPath)} (${fs.statSync(distCssPath).size} bytes)`);
}

const t0 = Date.now();
if (!cssOnly) await buildJS();
if (!jsOnly) await buildCSS();
console.log(`[build-assets] Completed in ${Date.now() - t0}ms`);
