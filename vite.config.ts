import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';
import inferBrandHandler from './api/infer-brand.ts';
import logoHandler from './api/logo.ts';
import shareHandler, {type ShareApiRequest, type ShareApiResponse} from './api/share.ts';

export default defineConfig(() => {
  return {
    base: process.env.GITHUB_ACTIONS === 'true' ? '/Game/' : '/',
    plugins: [
      react(),
      tailwindcss(),
      {
        name: 'dev-api-share',
        apply: 'serve',
        configureServer(server) {
          dotenv.config({path: path.resolve(__dirname, '.env.local')});
          server.middlewares.use('/api/share', async (req, res, next) => {
            let body: unknown;
            if (req.method === 'POST') {
              const chunks: Buffer[] = [];
              for await (const chunk of req) {
              chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
              }

              try {
              body = JSON.parse(Buffer.concat(chunks).toString('utf8'));
              } catch {
              body = undefined;
              }
            }

            const request: ShareApiRequest = {method: req.method, body};
            const response: ShareApiResponse = {
              setHeader(name, value) {
              res.setHeader(name, value);
              },
              status(statusCode) {
              res.statusCode = statusCode;
              return this;
              },
              json(responseBody) {
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify(responseBody));
              },
            };

            await shareHandler(request, response);
          });

          server.middlewares.use('/api/logo', async (req, res) => {
            const urlObj = new URL(req.url || '/', 'http://localhost');
            const domain = urlObj.searchParams.get('domain') ?? undefined;
            const request = {method: req.method, query: {domain}};
            const response = {
              setHeader(name: string, value: string) {
                res.setHeader(name, value);
              },
              status(statusCode: number) {
                res.statusCode = statusCode;
                return this;
              },
              json(responseBody: unknown) {
                res.setHeader('Content-Type', 'application/json');
                res.end(JSON.stringify(responseBody));
              },
              send(buffer: Buffer) {
                res.end(buffer);
              },
            };
            await logoHandler(request, response);
          });

          server.middlewares.use('/api/infer-brand', async (req, res) => {
            let body: unknown;
            if (req.method === 'POST') {
              const chunks: Buffer[] = [];
              for await (const chunk of req) {
                chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
              }
              try {
                body = JSON.parse(Buffer.concat(chunks).toString('utf8'));
              } catch {
                body = undefined;
              }
            }
            const request: ShareApiRequest = {method: req.method, body};
            const response: ShareApiResponse = {
              setHeader(name, value) {
                res.setHeader(name, value);
              },
              status(statusCode) {
                res.statusCode = statusCode;
                return this;
              },
              json(responseBody) {
                res.setHeader('Content-Type', 'application/json');
                res.end(JSON.stringify(responseBody));
              },
            };
            await inferBrandHandler(request, response);
          });
        },
      },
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
    ],
    resolve: {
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
