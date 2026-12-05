// Zeigt einen QR-Code zur Handy-Adresse des Dev-Servers und speichert ihn als qr.png
import os from 'node:os'
import QRCode from 'qrcode'

const port = process.argv[2] ?? '5173'
const ip = Object.values(os.networkInterfaces())
  .flat()
  .find((n) => n && n.family === 'IPv4' && !n.internal && /^(192\.168|10\.|172\.)/.test(n.address))?.address

if (!ip) {
  console.error('Keine WLAN-Adresse gefunden – ist der PC im WLAN?')
  process.exit(1)
}

const url = `http://${ip}:${port}/`
console.log(await QRCode.toString(url, { type: 'utf8', small: true }))
await QRCode.toFile('qr.png', url, { width: 400, margin: 2 })
console.log(`Mit dem Handy scannen: ${url}  (Bild: qr.png)`)
