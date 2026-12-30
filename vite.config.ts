import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';

export default defineConfig(() => {
  return {
    plugins: [
      react(),
      tailwindcss(),
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
        },
      },
      {
        name: 'site-url-seo-and-sitemap',
        transformIndexHtml(html) {
          const siteContentPath = path.resolve(__dirname, 'src/content/siteContent.ts');
          if (!fs.existsSync(siteContentPath)) {
            return html;
          }
          const source = fs.readFileSync(siteContentPath, 'utf8');
          const urlMatch = source.match(/export const SITE_URL = ['"]([^'"]*)['"]/);
          const siteUrl = (urlMatch?.[1] ?? '').trim().replace(/\/+$/, '');
          if (!siteUrl) {
            return html;
          }
          const tags = [
            `<link rel="canonical" href="${siteUrl}/" />`,
            `<meta property="og:url" content="${siteUrl}/" />`,
          ];
          const ogImagePath = path.resolve(__dirname, 'public/og-image.png');
          if (fs.existsSync(ogImagePath)) {
            tags.push(`<meta property="og:image" content="${siteUrl}/og-image.png" />`);
            tags.push(`<meta property="og:image:width" content="1200" />`);
            tags.push(`<meta property="og:image:height" content="630" />`);
            tags.push(`<meta name="twitter:image" content="${siteUrl}/og-image.png" />`);
          }
          return html.replace('</head>', `    ${tags.join('\n    ')}\n  </head>`);
        },
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const siteContentPath = path.resolve(__dirname, 'src/content/siteContent.ts');
          if (!fs.existsSync(distDir) || !fs.existsSync(siteContentPath)) {
            return;
          }
          const source = fs.readFileSync(siteContentPath, 'utf8');
          const urlMatch = source.match(/export const SITE_URL = ['"]([^'"]*)['"]/);
          const siteUrl = (urlMatch?.[1] ?? '').trim().replace(/\/+$/, '');
          if (!siteUrl) {
            return;
          }
          const hideMatch = source.match(/export const HIDE_PLACEHOLDER_PROJECTS = (true|false)/);
          const hidePlaceholders = hideMatch?.[1] === 'true';
          const projectBlockRegex = /slug:\s*'([^']+)'[\s\S]*?isPlaceholder:\s*(true|false)/g;
          const urls = [`${siteUrl}/`];
          let match: RegExpExecArray | null;
          while ((match = projectBlockRegex.exec(source)) !== null) {
            const slug = match[1];
            const isPlaceholder = match[2] === 'true';
            if (!hidePlaceholders || !isPlaceholder) {
              urls.push(`${siteUrl}/projects/${slug}`);
            }
          }
          const xml = [
            '<?xml version="1.0" encoding="UTF-8"?>',
            '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
            ...urls.map((loc) => `  <url><loc>${loc}</loc></url>`),
            '</urlset>',
            '',
          ].join('\n');
          fs.writeFileSync(path.resolve(distDir, 'sitemap.xml'), xml, 'utf8');
        },
      },
    ],
    // Pre-bundle pre-installed React hook libraries at boot so lazy discovery
    // with HMR disabled cannot split React across mismatched .vite/deps hashes.
    optimizeDeps: {
      include: ['react', 'react-dom', 'react-dom/client', 'lucide-react'],
    },
    resolve: {
      dedupe: ['react', 'react-dom'],
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
