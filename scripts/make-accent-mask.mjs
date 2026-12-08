// Builds src/assets/profile-accent-mask.png: white where the photo is neon green (shirt trim, HUD lines),
// transparent elsewhere. The site tints those areas with the chosen accent colour.
// Re-run after replacing src/assets/profile.jpg:  node scripts/make-accent-mask.mjs
import sharp from 'sharp';
const src = process.argv[2] || 'src/assets/profile.jpg';
const out = process.argv[3] || 'src/assets/profile-accent-mask.png';
const { data, info } = await sharp(src).raw().toBuffer({ resolveWithObject: true });
const px = info.width * info.height;
const mask = Buffer.alloc(px * 4);
for (let i = 0; i < px; i++) {
  const r = data[i * info.channels], g = data[i * info.channels + 1], b = data[i * info.channels + 2];
  // hue/saturation test: keep yellow-green to green pixels that are saturated and not too dark
  const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min;
  const sat = max ? d / max : 0, val = max / 255;
  let hue = 0;
  if (d && max === g) hue = 60 * ((b - r) / d + 2);
  else if (d && max === r) hue = 60 * (((g - b) / d) % 6);
  if (hue < 0) hue += 360;
  const inHue = hue >= 62 && hue <= 160 ? 1 : hue > 52 && hue < 62 ? (hue - 52) / 10 : 0;
  const a = inHue * Math.max(0, Math.min(1, (sat - 0.24) / 0.2)) * Math.max(0, Math.min(1, (val - 0.18) / 0.18));
  mask[i * 4] = mask[i * 4 + 1] = mask[i * 4 + 2] = 255;
  mask[i * 4 + 3] = Math.round(Math.min(1, Math.max(0, a) * 1.3) * 255);
}
await sharp(mask, { raw: { width: info.width, height: info.height, channels: 4 } }).blur(0.6).png().toFile(out);
console.log('mask written to', out);
