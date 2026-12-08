// node render.mjs <spec.json> <outDir>
// spec: { page, handle?, type: "reel"|"carousel", reel?: ReelProps, slides?: SlideProps[] }
import { bundle } from '@remotion/bundler';
import { renderMedia, renderStill, selectComposition } from '@remotion/renderer';
import fs from 'fs'; import path from 'path';
const [,, specPath, outDir] = process.argv;
import { execFileSync } from 'child_process';
let spec = JSON.parse(fs.readFileSync(specPath, 'utf8'));
// Reel có voice over: chạy voice.py trước (tạo audio + thời lượng beat + phụ đề)
if (spec.type === 'reel' && (spec.reel.beats.some(b => b.vo) || spec.reel.ctaVo)) {
  fs.mkdirSync(outDir, { recursive: true }); const voSpec = path.join(outDir, 'spec.vo.json');
  execFileSync('python3', [path.resolve('voice.py'), specPath, voSpec], { stdio: 'inherit' });
  spec = JSON.parse(fs.readFileSync(voSpec, 'utf8'));
}
const browserExecutable = process.env.CHROME || ['/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell','/opt/pw-browsers/headless_shell_as_downloaded/chrome-headless-shell'].find(p => fs.existsSync(p)) || null;
fs.mkdirSync(outDir, { recursive: true });
const serveUrl = await bundle({ entryPoint: path.resolve('src/index.ts'), publicDir: path.resolve('public') });
const common = { page: spec.page, handle: spec.handle };
if (spec.type === 'reel') {
  const inputProps = { ...common, ...spec.reel };
  const comp = await selectComposition({ serveUrl, id: 'Reel', inputProps, browserExecutable });
  await renderMedia({ composition: comp, serveUrl, codec: 'h264', outputLocation: path.join(outDir, 'reel.mp4'), inputProps, browserExecutable });
  // cân âm lượng về -14 LUFS cho mạng xã hội
  const raw = path.join(outDir, 'reel.mp4'), tmp = path.join(outDir, 'reel.norm.mp4');
  execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-i', raw, '-c:v', 'copy', '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-c:a', 'aac', '-b:a', '192k', tmp]);
  fs.renameSync(tmp, raw);
  await renderStill({ composition: comp, serveUrl, output: path.join(outDir, 'cover.jpg'), frame: 20, imageFormat: 'jpeg', inputProps, browserExecutable });
} else {
  for (const [i, s] of spec.slides.entries()) {
    const inputProps = { ...common, ...s, n: i + 1, total: spec.slides.length };
    const comp = await selectComposition({ serveUrl, id: 'Slide', inputProps, browserExecutable });
    await renderStill({ composition: comp, serveUrl, output: path.join(outDir, `slide-${String(i + 1).padStart(2, '0')}.jpg`), imageFormat: 'jpeg', jpegQuality: 92, inputProps, browserExecutable });
  }
}
console.log('done', fs.readdirSync(outDir));
