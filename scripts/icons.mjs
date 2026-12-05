// Erzeugt die PNG-App-Icons aus public/icon.svg (für die Installation auf Android nötig)
// Aufruf: npm run icons
import sharp from 'sharp'

const src = 'public/icon.svg'
const GREEN = '#2F6B4F'

for (const size of [192, 512]) {
  await sharp(src, { density: 300 }).resize(size, size).png().toFile(`public/icon-${size}.png`)
}
await sharp(src, { density: 300 }).resize(180, 180).flatten({ background: GREEN }).png().toFile('public/apple-touch-icon.png')

// "maskable": Android schneidet das Icon rund/eckig zu – Motiv auf 80 % verkleinern, Rand grün füllen
const inner = await sharp(src, { density: 300 }).resize(410, 410).png().toBuffer()
await sharp({ create: { width: 512, height: 512, channels: 4, background: GREEN } })
  .composite([{ input: inner, gravity: 'center' }])
  .png()
  .toFile('public/icon-maskable-512.png')

console.log('Icons erzeugt: icon-192.png, icon-512.png, icon-maskable-512.png, apple-touch-icon.png')
