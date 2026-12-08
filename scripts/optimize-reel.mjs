import { spawnSync } from 'node:child_process';
import { mkdirSync, readFileSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { basename, join } from 'node:path';
import sharp from 'sharp';

// Encodes each gallery video at the exact size it is shown: home reel tiles
// cards and hover previews. Clips start at posterTime so the poster is frame one.
// Requires ffmpeg with libvpx-vp9. Run after changing src/data/projects.json.
const root = fileURLToPath(new URL('../', import.meta.url));
const projects = JSON.parse(readFileSync(join(root, 'src/data/projects.json'), 'utf8'));

// 2x the largest CSS size each one is drawn at. Each tile shows a piece for
// 6s before cutting, so longer clips are wasted bytes.
const targets = {
  tile: { square: [480, 480], wide: [704, 396] },
  hover: { square: [400, 240], wide: [400, 240] },
};

function ffmpeg(args, options = {}) {
  const result = spawnSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', ...args], {
    maxBuffer: 16 * 1024 * 1024,
    ...options,
  });
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error(result.stderr?.toString() || `ffmpeg exited with ${result.status}`);
  return result;
}

let total = 0;
for (const project of projects) {
  const input = join(root, 'public', project.src);
  const name = basename(project.src, '.webm');
  const shape = project.aspectRatio === '16/9' ? 'wide' : 'square';
  for (const [folder, sizes] of Object.entries(targets)) {
    const [w, h] = sizes[shape];
    const dir = join(root, 'public/img/front', folder);
    mkdirSync(dir, { recursive: true });
    const fit = `scale=${w}:${h}:force_original_aspect_ratio=increase:flags=lanczos,crop=${w}:${h}`;
    const video = join(dir, `${name}.webm`);
    const poster = join(dir, `${name}.webp`);
    ffmpeg(['-ss', String(project.posterTime), '-t', '6', '-i', input, '-map', '0:v:0', '-an', '-vf', fit,
      '-c:v', 'libvpx-vp9', '-crf', '40', '-b:v', '0', '-deadline', 'good', '-cpu-used', '3',
      '-row-mt', '1', '-pix_fmt', 'yuv420p', video]);
    const frame = ffmpeg(['-ss', String(project.posterTime), '-i', input, '-frames:v', '1', '-vf', fit,
      '-f', 'image2pipe', '-c:v', 'png', 'pipe:1']);
    await sharp(frame.stdout).webp({ quality: 70 }).toFile(poster);
    total += statSync(video).size + statSync(poster).size;
    console.log(`${folder}/${name}: ${(statSync(video).size / 1e3).toFixed(0)} KB video, ${(statSync(poster).size / 1e3).toFixed(1)} KB poster`);
  }
}
console.log(`Total: ${(total / 1e6).toFixed(2)} MB`);
