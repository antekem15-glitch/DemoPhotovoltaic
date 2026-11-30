import fs from 'node:fs'
import path from 'node:path'

const distDir = path.resolve('dist')
const htmlPath = path.join(distDir, 'index.html')
let html = fs.readFileSync(htmlPath, 'utf8')

// 1. Inline critical CSS
html = html.replace(
  /<link rel="stylesheet"[^>]*href="(\/assets\/[^"]+\.css)"[^>]*>/g,
  (_, href) => {
    const cssFile = path.join(distDir, href.replace(/^\//, ''))
    const css = fs.readFileSync(cssFile, 'utf8')
    return `<style>${css}</style>`
  }
)

// 2. Move module script tag to end of body so HTML renders first
let moduleScript = ''
html = html.replace(/<script type="module"[^>]*><\/script>/g, (match) => {
  moduleScript = match
  return ''
})
if (moduleScript) {
  html = html.replace('</body>', `  ${moduleScript}\n  </body>`)
}

fs.writeFileSync(htmlPath, html)
console.log('Inlined critical CSS and deferred module script in dist/index.html')