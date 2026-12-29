// Cuts the gate, front door, pictures and posters out of the office photos for the 3D office.
// Run: npm run textures
import { mkdir, readdir } from 'node:fs/promises';
import sharp from 'sharp';

const PHOTOS = 'public/photos/office/';
const photos = (await readdir(PHOTOS)).sort();
// name: [photo number, left, top, width, height] in pixels of the original photo
const cuts = {
  'gate-small': [1, 222, 335, 214, 368],
  'gate-large': [1, 582, 350, 548, 342],
  'front-door': [10, 290, 478, 376, 556],
  'poster-learn': [45, 305, 238, 92, 102],
  'poster-believe': [36, 462, 215, 246, 228],
  'poster-future': [22, 634, 438, 80, 86],
  'portrait-1': [81, 198, 154, 86, 122],
  'portrait-2': [83, 792, 146, 110, 148],
};
// These photos were taken at an angle. name: [photo number, width, height of the result, then the four corners
// in the photo: top left, top right, bottom right, bottom left]
const straight = {
  calligraphy: [90, 768, 344, [412, 530], [700, 556], [694, 706], [402, 686]],
  'poster-focus': [88, 256, 576, [464, 72], [546, 61], [551, 243], [473, 251]],
  banner: [89, 768, 1331, [444, 364], [740, 356], [747, 880], [447, 876]],
  'power-panel': [91, 384, 532, [616, 461], [777, 458], [780, 681], [618, 681]],
  'power-boxes': [91, 384, 144, [595, 68], [785, 70], [784, 139], [597, 142]],
  heater: [94, 512, 900, [182, 235], [536, 235], [540, 868], [164, 868]],
};

await mkdir('public/textures', { recursive: true });
for (const [name, [photo, left, top, width, height]] of Object.entries(cuts)) {
  await sharp(PHOTOS + photos[photo])
    .rotate()
    .extract({ left, top, width, height })
    .resize({ width: Math.min(1024, width * 2), kernel: 'lanczos3' })
    .jpeg({ quality: 86 })
    .toFile(`public/textures/${name}.jpg`);
}
for (const [name, [photo, width, height, ...corners]] of Object.entries(straight)) {
  const { data, info } = await sharp(PHOTOS + photos[photo]).rotate().removeAlpha().raw().toBuffer({ resolveWithObject: true });
  // Projection of the unit square to the four corners
  const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = corners;
  const [sx, sy] = [x0 - x1 + x2 - x3, y0 - y1 + y2 - y3];
  const [dx1, dx2, dy1, dy2] = [x1 - x2, x3 - x2, y1 - y2, y3 - y2];
  const d = dx1 * dy2 - dx2 * dy1;
  const g = (sx * dy2 - dx2 * sy) / d;
  const h = (dx1 * sy - sx * dy1) / d;
  const pixels = Buffer.alloc(width * height * 3);
  for (let j = 0; j < height; j++) {
    for (let i = 0; i < width; i++) {
      const [u, v] = [(i + 0.5) / width, (j + 0.5) / height];
      const w = g * u + h * v + 1;
      const x = ((x1 - x0 + g * x1) * u + (x3 - x0 + h * x3) * v + x0) / w;
      const y = ((y1 - y0 + g * y1) * u + (y3 - y0 + h * y3) * v + y0) / w;
      const [px, py] = [Math.floor(x), Math.floor(y)];
      for (let c = 0; c < 3; c++) {
        const at = (ax, ay) => data[(Math.min(ay, info.height - 1) * info.width + Math.min(ax, info.width - 1)) * 3 + c];
        const top = at(px, py) * (1 - x + px) + at(px + 1, py) * (x - px);
        const low = at(px, py + 1) * (1 - x + px) + at(px + 1, py + 1) * (x - px);
        pixels[(j * width + i) * 3 + c] = Math.round(top * (1 - y + py) + low * (y - py));
      }
    }
  }
  await sharp(pixels, { raw: { width, height, channels: 3 } }).sharpen().jpeg({ quality: 86 }).toFile(`public/textures/${name}.jpg`);
}
console.log(`✓ made ${Object.keys(cuts).length + Object.keys(straight).length} pictures in public/textures`);
