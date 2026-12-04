// Logic thuần cho hiệu ứng (test bằng node:test). Mọi thời gian tính bằng frame @30fps.

// "WITH *HIGH DENSITY*" -> [{t:"WITH ", hl:false}, {t:"HIGH DENSITY", hl:true}]
export function parseHighlight(line) {
  return line.split('*').map((t, i) => ({ t, hl: i % 2 === 1 })).filter((p) => p.t);
}

// Typewriter: số ký tự hiện ở frame f. win-ads-1 gõ ~0.8 ký tự/frame.
export const TYPE_CHARS_PER_FRAME = 0.8;
export function visibleChars(frame, total, perFrame = TYPE_CHARS_PER_FRAME) {
  return Math.max(0, Math.min(total, Math.floor(frame * perFrame)));
}

// Pop (win-ads-3, win-ads-6): phóng từ nhỏ + nhoè ngang rồi khựng lại, ~8 frame.
export const POP_FRAMES = 8;
export function popState(frame) {
  if (frame >= POP_FRAMES) return { scale: 1, blur: 0, x: 0, opacity: 1 };
  const t = Math.max(0, frame) / POP_FRAMES;
  return {
    scale: t < 0.6 ? 0.4 + 0.68 * (t / 0.6) : 1.08 - 0.08 * ((t - 0.6) / 0.4), // 0.4 -> 1.08 -> 1
    blur: 14 * (1 - t),
    x: frame < 4 ? (frame % 2 === 0 ? 18 : -18) * (1 - t) : 0, // giật ngang kiểu motion smear
    opacity: Math.min(1, t * 3),
  };
}

// Chuyển cảnh. localFrame tính từ đầu cảnh, duration = độ dài cảnh.
export const DIP_FRAMES = 5;
export const WHIP_FRAMES = 6;
export const PUNCH_FRAMES = 6;
export const FLASH_FRAMES = 3;
// whip trượt tối đa 15% chiều ngang, phóng to bù để mép không lộ nền đen
export const WHIP_SHIFT = 15;
export function transitionStyle(enter, exit, localFrame, duration) {
  const out = { opacity: 1, x: 0, blur: 0, scale: 1, flash: 0 };
  const fromEnd = duration - 1 - localFrame;
  if (enter === 'dip' && localFrame < DIP_FRAMES) out.opacity = localFrame / DIP_FRAMES;
  if (exit === 'dip' && fromEnd < DIP_FRAMES) out.opacity = Math.min(out.opacity, fromEnd / DIP_FRAMES);
  if (enter === 'whip' && localFrame < WHIP_FRAMES) {
    const k = 1 - localFrame / WHIP_FRAMES;
    out.x = WHIP_SHIFT * k; out.blur = 40 * k; out.scale = 1 + (2 * WHIP_SHIFT * k) / 100;
  }
  if (exit === 'whip' && fromEnd < WHIP_FRAMES) {
    const k = 1 - fromEnd / WHIP_FRAMES;
    out.x = -WHIP_SHIFT * k; out.blur = 40 * k; out.scale = 1 + (2 * WHIP_SHIFT * k) / 100;
  }
  if ((enter === 'punch' || enter === 'flash') && localFrame < PUNCH_FRAMES) out.scale = 1.08 - 0.08 * (localFrame / PUNCH_FRAMES);
  // flash: punch + chớp trắng FLASH_FRAMES đầu (kiểu pushCut), nhấn nhịp cảnh proof
  if (enter === 'flash' && localFrame < FLASH_FRAMES) out.flash = 0.35 * (1 - localFrame / FLASH_FRAMES);
  return out; // x tính bằng % chiều ngang
}

// Camera shake: rung tắt dần SHAKE_FRAMES đầu cảnh, phóng 1.06 để mép không lộ. Pulse: nhún zoom mỗi PULSE_EVERY frame (~120bpm).
export const SHAKE_FRAMES = 10;
export const PULSE_EVERY = 15;
// Chuyển động camera ảo trong suốt cảnh (Ken Burns), t = 0..1, frame = frame trong cảnh (cho shake/pulse).
export function motionStyle(motion, t, frame = 0) {
  switch (motion) {
    case 'shake': {
      const k = Math.max(0, 1 - frame / SHAKE_FRAMES);
      return { scale: 1.06, x: Math.sin(frame * 2.7) * 2.2 * k, y: Math.cos(frame * 3.3) * 1.6 * k, rotate: Math.sin(frame * 1.9) * 1.2 * k };
    }
    case 'pulse': return { scale: 1.02 + 0.05 * Math.max(0, 1 - (frame % PULSE_EVERY) / 6), x: 0 };
    case 'zoom-in': return { scale: 1 + 0.12 * t, x: 0 };
    case 'zoom-out': return { scale: 1.12 - 0.12 * t, x: 0 };
    case 'pan-left': return { scale: 1.15, x: 5 - 10 * t };
    case 'pan-right': return { scale: 1.15, x: -5 + 10 * t };
    default: return { scale: 1, x: 0 };
  }
}

// Glitch cắt lát (win-ads-6): 2 frame đầu khi text mới vào, text vỡ thành dải dọc lệch nhau.
// Trả về độ lệch dọc (px) cho từng dải, null khi hết glitch. Giả ngẫu nhiên, cố định theo frame.
export const GLITCH_FRAMES = 2;
export const GLITCH_STRIPS = 14;
export function glitchOffsets(frame) {
  if (frame < 0 || frame >= GLITCH_FRAMES) return null;
  return Array.from({ length: GLITCH_STRIPS }, (_, i) => {
    const r = Math.sin((i + 1) * 12.9898 + (frame + 1) * 78.233) * 43758.5453;
    return (r - Math.floor(r) - 0.5) * 40;
  });
}

// Dòng phụ nhỏ trượt xuống vào vị trí (win-ads-6 "WITHOUT CRACKING"), ~5 frame, ease-out.
export const SLIDE_FRAMES = 5;
export function slideOffset(frame, dist = 40) {
  if (frame >= SLIDE_FRAMES) return 0;
  const t = Math.max(0, frame) / SLIDE_FRAMES;
  return -dist * (1 - t) * (1 - t);
}

// Phụ đề gõ dần với layout cố định: ký tự i mờ dần vào khi tới lượt (0..1).
export function charOpacity(i, frame, perFrame) {
  return Math.max(0, Math.min(1, frame * perFrame - i));
}

// Số chạy (Stat Counter): "{50}" trong text đếm từ 0 lên 50 trong COUNT_FRAMES frame đầu, ease-out. Giữ số chữ số thập phân ("{0.8}").
export const COUNT_FRAMES = 15;
export function countUp(text, frame) {
  const t = Math.max(0, Math.min(1, frame / COUNT_FRAMES));
  const e = 1 - (1 - t) ** 3;
  return text.replace(/\{(\d+(?:\.(\d+))?)\}/g, (_, n, dec) => (Number(n) * e).toFixed(dec ? dec.length : 0));
}
