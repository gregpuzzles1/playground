import { defineConfig } from 'vite'

export function siteMetadata(html: string, siteUrl?: string) {
  const origin = siteUrl?.replace(/\/+$/, '')
  const canonical = origin ? origin + '/' : './'
  const output = html.replace('<link rel="canonical" />', '<link href="' + canonical + '" rel="canonical" />')
  return origin
    ? output
        .replaceAll('content="./social-preview.png"', 'content="' + origin + '/social-preview.png"')
        .replace('property="og:url" content="./"', 'property="og:url" content="' + canonical + '"')
    : output
}

export default defineConfig({
  base: './',
  plugins: [
    {
      name: 'social-origin',
      transformIndexHtml: {
        order: 'post',
        handler(html) {
          return siteMetadata(html, process.env.SITE_URL)
        },
      },
    },
  ],
  build: { chunkSizeWarningLimit: 750 },
})
