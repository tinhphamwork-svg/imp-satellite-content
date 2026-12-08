"""Tạo nhạc nền lo-fi (tự tổng hợp, không bản quyền).
python3 lofi.py <out.wav> [seed] [bpm] [seconds]
Rhodes giả lập + bass + kick/snare/hat có swing + tiếng vinyl, lọc low-pass cho ấm.
"""
import sys, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt

SR = 44100
out = sys.argv[1]; seed = int(sys.argv[2]) if len(sys.argv) > 2 else 1
bpm = float(sys.argv[3]) if len(sys.argv) > 3 else 78; secs = float(sys.argv[4]) if len(sys.argv) > 4 else 96
rng = np.random.default_rng(seed)
beat = 60 / bpm; bar = 4 * beat; n = int(secs * SR); mix = np.zeros((n, 2))

def midi(m): return 440 * 2 ** ((m - 69) / 12)
def env(L, a=0.01, d=1.2):
    t = np.arange(L) / SR; e = np.minimum(t / a, 1) * np.exp(-t / d); return e
def lp(x, f, o=2): return sosfilt(butter(o, f, 'low', fs=SR, output='sos'), x, axis=0)
def hp(x, f, o=2): return sosfilt(butter(o, f, 'high', fs=SR, output='sos'), x, axis=0)
def add(sig, t0, pan=0.0, g=1.0):
    i = int(t0 * SR)
    if i < 0: sig = sig[-i:]; i = 0
    if i >= n: return
    s = sig[: n - i] * g
    mix[i:i + len(s), 0] += s * (1 - pan) ** 0.5; mix[i:i + len(s), 1] += s * (1 + pan) ** 0.5

def rhodes(m, L, vel=1.0):
    t = np.arange(int(L * SR)) / SR; f = midi(m) * (1 + rng.normal(0, 0.0008))
    tone = np.sin(2 * np.pi * f * t + 0.6 * np.sin(2 * np.pi * f * t) * np.exp(-t * 3))  # FM bell nhẹ
    tone += 0.25 * np.sin(2 * np.pi * 2 * f * t) * np.exp(-t * 2)
    trem = 1 + 0.12 * np.sin(2 * np.pi * 4.5 * t)
    return tone * trem * env(len(t), 0.006, 1.6) * vel

# vòng hợp âm jazz (C): Fmaj9 - Em7 - Dm9 - G13sus / Am9 - Dm9 - Fmaj7 - E7#9-ish
progs = [
    [[53, 57, 60, 64, 67], [52, 55, 59, 62, 66], [50, 53, 57, 60, 64], [55, 60, 62, 65, 69]],
    [[57, 60, 64, 67, 71], [50, 53, 57, 60, 64], [53, 57, 60, 64, 69], [52, 56, 59, 62, 67]],
]
prog = progs[seed % 2]
bass_root = lambda ch: ch[0] - 12 if ch[0] - 12 >= 36 else ch[0]

t = 0.0; bi = 0
while t < secs:
    ch = prog[bi % 4]
    # hợp âm: đánh 2 lần mỗi ô nhịp, hơi rải
    for hit, ln in [(0, 2.6), (2.5, 1.4)]:
        for k, m in enumerate(ch):
            add(rhodes(m, ln * beat + 0.6, 0.16 if hit == 0 else 0.11), t + hit * beat + k * 0.012 + rng.normal(0, 0.004), pan=(k - 2) * 0.12)
    # bass
    for hit, ln, off in [(0, 1.6, 0), (2.5, 0.9, 0), (3.5, 0.45, 7)]:
        L = int(ln * beat * SR); tt = np.arange(L) / SR; f = midi(bass_root(ch) + off)
        b = np.sin(2 * np.pi * f * tt) + 0.3 * np.sin(4 * np.pi * f * tt)
        add(b * env(L, 0.01, 0.5) * 0.32, t + hit * beat)
    t += bar; bi += 1

# trống, swing 16th
def kick():
    L = int(0.35 * SR); tt = np.arange(L) / SR; f = 50 + 90 * np.exp(-tt * 30)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 9)
def snare():
    L = int(0.25 * SR); tt = np.arange(L) / SR
    nz = hp(rng.normal(0, 1, L), 1200) * np.exp(-tt * 18); body = np.sin(2 * np.pi * 190 * tt) * np.exp(-tt * 25)
    return lp(nz * 0.6 + body * 0.4, 6000)
def hat(open_=False):
    L = int((0.12 if open_ else 0.04) * SR); tt = np.arange(L) / SR
    return hp(rng.normal(0, 1, L), 7000) * np.exp(-tt * (25 if open_ else 90))
K, S = kick(), snare()
t = 0.0; bar_i = 0
while t < secs:
    intro = False
    for step in range(16):
        st = t + step * beat / 4 + (beat / 4 * 0.18 if step % 2 else 0) + rng.normal(0, 0.003)
        if not intro:
            if step in (0, 6, 10) or (step == 15 and bar_i % 2): add(K, st, g=1.0)
            if step in (4, 12): add(S, st, g=0.6, pan=0.05)
        if True: add(hat(step == 14 and bar_i % 4 == 3), st, g=0.13 * (1.0 if step % 4 else 0.75), pan=0.25)
    t += bar; bar_i += 1

# vinyl crackle + hiss
crk = np.zeros(n); idx = rng.integers(0, n, int(secs * 9)); crk[idx] = rng.normal(0, 0.5, len(idx))
crk = hp(crk, 2000) + hp(rng.normal(0, 0.006, n), 3000)
mix += np.stack([crk, crk], 1) * 0.5

# tape: low-pass ấm, wow nhẹ bằng chorus đơn giản, compress mềm
mix = lp(mix, 7500, 4)
mix = np.tanh(mix * 2.4) / 2.4
fade = int(2 * SR); mix[:fade] *= np.linspace(0, 1, fade)[:, None]; mix[-fade:] *= np.linspace(1, 0, fade)[:, None]
mix /= np.max(np.abs(mix)) + 1e-9; mix *= 0.89
sf.write(out, mix, SR)
print('ok', out, f'{bpm}bpm {secs}s')
