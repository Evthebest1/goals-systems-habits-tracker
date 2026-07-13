import sharp from 'sharp'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const dir = fileURLToPath(new URL('.', import.meta.url))
const svg = readFileSync(`${dir}icon-source.svg`)

const targets = [
  { file: '../public/icon-192.png', size: 192 },
  { file: '../public/icon-512.png', size: 512 },
  { file: '../public/apple-touch-icon.png', size: 180 },
  { file: '../public/favicon-32.png', size: 32 },
]

for (const { file, size } of targets) {
  const outPath = fileURLToPath(new URL(file, import.meta.url))
  await sharp(svg).resize(size, size).png().toFile(outPath)
  console.log(`wrote ${file} (${size}x${size})`)
}
