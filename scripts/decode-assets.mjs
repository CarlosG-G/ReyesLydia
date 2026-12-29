// Las fotos se guardan en assets-src/ como base64 (texto) y se
// materializan en public/assets/ antes de dev/build.
// Archivos grandes pueden venir partidos en .b64.part1, .part2, ...
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const srcRoot = join(root, 'assets-src')
const dstRoot = join(root, 'public', 'assets')

for (const sub of readdirSync(srcRoot)) {
  const srcDir = join(srcRoot, sub)
  const dstDir = join(dstRoot, sub)
  mkdirSync(dstDir, { recursive: true })
  const files = readdirSync(srcDir).sort()
  const done = new Set()
  for (const file of files) {
    const match = file.match(/^(.+\.b64)(?:\.part\d+)?$/)
    if (!match || done.has(match[1])) continue
    done.add(match[1])
    const parts = files.filter(
      (f) => f === match[1] || f.startsWith(`${match[1]}.part`),
    )
    const text = parts.map((f) => readFileSync(join(srcDir, f), 'utf8')).join('')
    writeFileSync(join(dstDir, match[1].slice(0, -4)), Buffer.from(text, 'base64'))
  }
}
console.log('assets decodificados en public/assets/')
