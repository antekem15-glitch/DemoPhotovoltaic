import fs from 'node:fs'
import path from 'node:path'

const distDir = path.resolve('dist')
const htmlPath = path.join(distDir, 'index.html')
let html = fs.readFileSync(htmlPath, 'utf8')

html = html.replace(
  /<link rel="stylesheet"[^>]*href="(\/assets\/[^"]+\.css)"[^>]*>/g,
  (_, href) => {
    const cssFile = path.join(distDir, href.replace(/^\//, ''))
    const css = fs.readFileSync(cssFile, 'utf8')
    return `<style>${css}</style>`
  }
)

fs.writeFileSync(htmlPath, html)
console.log('Inlined critical CSS into dist/index.html')