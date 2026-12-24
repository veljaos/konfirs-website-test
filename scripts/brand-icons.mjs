/**
 * The icons a browser, a phone and a search engine ask each host for, drawn
 * from the symbols in `public/brand`. Run once, and again only if a symbol
 * changes: `node scripts/brand-icons.mjs`. The proxy gives every host its own
 * under the addresses everybody asks for.
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import sharp from 'sharp';

const LIGHT = { ground: '#ffffff', symbol: 'konfirs-symbol-black.svg', room: 0.14 };
const DARK = { ground: '#141413', symbol: 'konfirs-symbol-white.svg', room: 0.16 };
const LIRO = { ground: '#0078D4', symbol: 'liro-icon.svg', room: 0 };
const HOSTS = {
  www: { ...LIGHT, name: 'Konfirs' },
  akademija: { ...LIGHT, name: 'Konfirs Akademija' },
  insights: { ...DARK, name: 'Konfirs Insights' },
  intelligence: { ...DARK, name: 'Konfirs Intelligence' },
  liro: { ...LIRO, name: 'Liro Business Apps' },
};

async function square({ ground, symbol, room }, size) {
  const inside = Math.round(size * (1 - 2 * room));
  const drawn = await sharp(readFileSync(`public/brand/${symbol}`), { density: 300 })
    .resize(inside, inside)
    .png()
    .toBuffer();
  return sharp({ create: { width: size, height: size, channels: 4, background: ground } })
    .composite([{ input: drawn, gravity: 'centre' }])
    .png({ compressionLevel: 9, palette: true })
    .toBuffer();
}

/** An .ico is a list of pictures; every browser since 2007 takes PNG in it. */
function ico(pictures) {
  const head = Buffer.alloc(6 + 16 * pictures.length);
  head.writeUInt16LE(1, 2);
  head.writeUInt16LE(pictures.length, 4);
  let offset = head.length;
  pictures.forEach(({ size, png }, index) => {
    const at = 6 + 16 * index;
    head.writeUInt8(size, at);
    head.writeUInt8(size, at + 1);
    head.writeUInt16LE(1, at + 4);
    head.writeUInt16LE(32, at + 6);
    head.writeUInt32LE(png.length, at + 8);
    head.writeUInt32LE(offset, at + 12);
    offset += png.length;
  });
  return Buffer.concat([head, ...pictures.map((one) => one.png)]);
}

for (const [host, look] of Object.entries(HOSTS)) {
  const into = `public/brand/icons/${host}`;
  mkdirSync(into, { recursive: true });
  const small = await Promise.all(
    [16, 32, 48].map(async (size) => ({ size, png: await square(look, size) })),
  );
  writeFileSync(`${into}/favicon.ico`, ico(small));
  for (const [file, size] of [
    ['apple-touch-icon', 180],
    ['icon-192', 192],
    ['icon-512', 512],
  ]) {
    writeFileSync(`${into}/${file}.png`, await square(look, size));
  }
  writeFileSync(
    `${into}/manifest.webmanifest`,
    `${JSON.stringify(
      {
        name: look.name,
        short_name: look.name,
        start_url: '/',
        display: 'browser',
        background_color: look.ground,
        theme_color: look.ground,
        icons: [192, 512].map((size) => ({
          src: `/icon-${size}.png`,
          sizes: `${size}x${size}`,
          type: 'image/png',
        })),
      },
      null,
      2,
    )}\n`,
  );
}
