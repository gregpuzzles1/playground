import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { siteMetadata } from '../vite.config'

const html = readFileSync('index.html', 'utf8')
const url = 'https://gregpuzzles1.github.io/playground/2027/365-days'

test('publishing uses absolute canonical, Open Graph and social image URLs', () => {
  const output = siteMetadata(html, url + '///')
  assert.ok(output.includes(`href="${url}/" rel="canonical"`))
  assert.ok(output.includes(`property="og:url" content="${url}/"`))
  assert.ok(output.includes(`property="og:image" content="${url}/social-preview.png"`))
  assert.ok(output.includes(`name="twitter:image" content="${url}/social-preview.png"`))
  assert.ok(output.includes('href="./favicon.svg"'))
})

test('without a public origin site metadata stays relative', () => {
  const output = siteMetadata(html)
  assert.ok(output.includes('href="./" rel="canonical"'))
  assert.ok(output.includes('property="og:url" content="./"'))
  assert.ok(output.includes('property="og:image" content="./social-preview.png"'))
  assert.equal(siteMetadata(html, ''), output)
})
