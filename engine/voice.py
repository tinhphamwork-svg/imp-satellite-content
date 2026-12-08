"""Voice over cho Reel.
python3 voice.py <spec.json> <out_spec.json>
- Mỗi beat có "vo" (và reel.ctaVo) -> đọc bằng Kokoro, ghi public/vo/<id>/bNN.wav
- Điền audio, frames (theo độ dài giọng đọc) và caps (phụ đề 2-5 từ) vào spec mới.
Cần: pip install kokoro-onnx soundfile. Model tự tải về ~/.cache/kokoro (GitHub release).
Giọng: reel.voice (mặc định am_michael), tốc độ reel.voiceSpeed (mặc định 1.18).
"""
import json, os, re, sys, hashlib, math, urllib.request
import soundfile as sf

FPS, DELAY, TAIL = 30, 6, 12  # DELAY khớp VO_DELAY trong Reel.tsx
CACHE = os.path.expanduser(os.environ.get('KOKORO_DIR', '~/.cache/kokoro'))
BASE = 'https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/'
FILES = ['kokoro-v1.0.onnx', 'voices-v1.0.bin']

def model():
    os.makedirs(CACHE, exist_ok=True)
    for f in FILES:
        p = os.path.join(CACHE, f)
        if not os.path.exists(p):
            print('downloading', f, flush=True)
            urllib.request.urlretrieve(BASE + f, p + '.part'); os.replace(p + '.part', p)
    from kokoro_onnx import Kokoro
    return Kokoro(*(os.path.join(CACHE, f) for f in FILES))

def chunks(text):
    """Chia lời đọc thành cụm 2-5 từ, ưu tiên ngắt ở dấu câu."""
    out = []
    for sent in re.split(r'(?<=[.!?;:,])\s+', text.strip()):
        w = sent.split()
        while w:
            n = len(w) if len(w) <= 5 else (4 if len(w) - 4 >= 2 else 3)
            out.append(' '.join(w[:n])); w = w[n:]
    return out

def caps_for(text, frames_audio):
    cs = chunks(text); total = sum(len(c) + 2 for c in cs) or 1; f = DELAY; res = []
    for c in cs:
        d = frames_audio * (len(c) + 2) / total
        res.append({'f0': round(f), 'f1': round(f + d), 'text': c.rstrip(',;:')}); f += d
    return res

def main():
    src, dst = sys.argv[1], sys.argv[2]
    spec = json.load(open(src)); reel = spec['reel']
    voice, speed = reel.get('voice', 'am_michael'), reel.get('voiceSpeed', 1.18)
    vid = hashlib.sha1(json.dumps(spec, sort_keys=True).encode()).hexdigest()[:10]
    here = os.path.dirname(os.path.abspath(__file__)); outdir = os.path.join(here, 'public', 'vo', vid)
    os.makedirs(outdir, exist_ok=True); k = model()

    def say(text, name):
        s, sr = k.create(text, voice=voice, speed=speed, lang='en-us')
        sf.write(os.path.join(outdir, name), s, sr)
        return math.ceil(len(s) / sr * FPS)

    total = 0
    for i, b in enumerate(reel['beats']):
        if not b.get('vo'): continue
        fa = say(b['vo'], f'b{i:02d}.wav')
        b['audio'] = f'vo/{vid}/b{i:02d}.wav'
        b['frames'] = max(b.get('minFrames', 0), DELAY + fa + TAIL)
        b['caps'] = caps_for(b['vo'], fa); total += b['frames']
    if reel.get('ctaVo'):
        fa = say(reel['ctaVo'], 'cta.wav')
        reel['ctaAudio'] = f'vo/{vid}/cta.wav'; reel['ctaFrames'] = DELAY + fa + 30
        reel['ctaCaps'] = caps_for(reel['ctaVo'], fa); total += reel['ctaFrames']
    json.dump(spec, open(dst, 'w'), ensure_ascii=False, indent=1)
    print(f'vo ok: {vid}, {total / FPS:.1f}s')

if __name__ == '__main__':
    main()
