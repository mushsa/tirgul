import { defineConfig } from 'vitest/config';

/** The site lives at /tirgul/. The new app stays under next/ until it replaces the old pages. */
export const SITE = '/tirgul/';
export const APP = `${SITE}next/`;

const stamp = new Intl.DateTimeFormat('he-IL', {
  timeZone: 'Asia/Jerusalem', day: 'numeric', month: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit',
}).format(new Date());

export default defineConfig({
  base: APP,
  cacheDir: process.env.VITE_CACHE ?? 'node_modules/.vite',
  build: { outDir: 'dist/next', emptyOutDir: true },
  plugins: [{ name: 'build-stamp', transformIndexHtml: (html) => html.replaceAll('%BUILD_STAMP%', stamp) }],
  // Checks over thousands of questions take a few seconds, and longer on GitHub's machines.
  test: { include: ['tests/*.test.ts'], testTimeout: 60_000 },
});
