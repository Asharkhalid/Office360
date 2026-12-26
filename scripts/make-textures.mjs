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
  calligraphy: [13, 436, 118, 262, 86],
  'poster-learn': [45, 305, 238, 92, 102],
  'poster-believe': [36, 462, 215, 246, 228],
  'poster-focus': [19, 415, 184, 96, 212],
  'poster-future': [22, 634, 438, 80, 86],
  'portrait-1': [81, 198, 154, 86, 122],
  'portrait-2': [83, 792, 146, 110, 148],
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
console.log(`✓ made ${Object.keys(cuts).length} pictures in public/textures`);
