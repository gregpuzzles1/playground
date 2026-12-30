import { defineConfig } from 'vite'
export default defineConfig({
  base: './',
  plugins: [
    {
      name: 'social-origin',
      transformIndexHtml(html) {
        const origin = process.env.SITE_URL?.replace(/\/+$/, '')
        return origin
          ? html.replaceAll(
              'content="./social-preview.png"',
              'content="' + origin + '/social-preview.png"',
            )
          : html
      },
    },
  ],
  build: { chunkSizeWarningLimit: 750 },
})
