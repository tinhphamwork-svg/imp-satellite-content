import React from 'react';
import { AbsoluteFill, Audio, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { PAGES, HEAD, BODY } from './themes';
import { Hl } from './Hl';
import { Viz, VizSpec } from './Viz';

// Beat có voice over: prep (voice.py) điền audio, frames, caps. Không có vo → dùng beatFrames cố định.
export type Cap = { f0: number; f1: number; text: string };
export type BeatSpec = { text: string; sub?: string; big?: boolean; viz?: VizSpec; vo?: string; audio?: string; frames?: number; caps?: Cap[] };
export type ReelProps = { page: string; handle?: string; beats: BeatSpec[]; cta: string; ctaVo?: string; ctaAudio?: string; ctaFrames?: number; ctaCaps?: Cap[]; music?: string; beatFrames?: number };

export const VO_DELAY = 6; // khung hình trước khi giọng đọc bắt đầu trong mỗi beat

const Captions: React.FC<{ caps?: Cap[]; t: any; dark?: boolean }> = ({ caps, t, dark }) => {
  const f = useCurrentFrame();
  const c = caps?.find(c => f >= c.f0 && f < c.f1);
  if (!c) return null;
  return (
    <AbsoluteFill style={{ top: 'auto', bottom: 400, height: 'auto', alignItems: 'center', padding: '0 90px' }}>
      <div style={{ background: dark ? '#fff' : t.ink, color: dark ? t.ink : '#fff', fontFamily: BODY, fontWeight: 700, fontSize: 46, lineHeight: 1.2, padding: '14px 28px', borderRadius: 14, textAlign: 'center' }}>{c.text}</div>
    </AbsoluteFill>
  );
};

const Beat: React.FC<BeatSpec & { t: any; dur: number }> = ({ text, sub, big, viz, t, dur, audio, caps }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const s = spring({ frame: f, fps, config: { damping: 14, stiffness: 160 } });
  const y = interpolate(s, [0, 1], [60, 0]);
  // biểu đồ chạy theo lời đọc: bắt đầu sau ~0.4s, xong ở 80% beat
  const vp = interpolate(f, [12, Math.max(20, dur * 0.8)], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const hasViz = !!viz;
  return (
    <AbsoluteFill>
      {audio ? <Sequence from={VO_DELAY}><Audio src={staticFile(audio)} /></Sequence> : null}
      <AbsoluteFill style={{ justifyContent: 'center', padding: hasViz ? '0 100px 260px' : '0 110px 260px' }}>
        <div style={{ opacity: s, transform: `translateY(${y}px)` }}>
          <div style={{ fontFamily: HEAD, fontWeight: 700, fontSize: big ? 128 : hasViz ? 76 : 96, lineHeight: 1.05, color: t.ink, letterSpacing: '-0.02em', whiteSpace: 'pre-line' }}>
            <Hl text={text} color={t.accent} />
          </div>
          {sub ? <div style={{ fontFamily: BODY, fontSize: hasViz ? 38 : 44, lineHeight: 1.35, color: t.mut, marginTop: 26, whiteSpace: 'pre-line',
            opacity: interpolate(f, [8, 18], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }) }}>{sub}</div> : null}
          {viz ? <div style={{ marginTop: 50 }}><Viz v={viz} t={t} p={vp} /></div> : null}
        </div>
      </AbsoluteFill>
      <Captions caps={caps} t={t} />
    </AbsoluteFill>
  );
};

export const beatLen = (b: BeatSpec, def: number) => b.frames ?? def;

export const Reel: React.FC<ReelProps> = ({ page, handle, beats, cta, ctaAudio, ctaCaps, music, beatFrames = 75 }) => {
  const t = PAGES[page] ?? PAGES.finance; const f = useCurrentFrame(); const { durationInFrames } = useVideoConfig();
  const starts: number[] = []; let acc = 0;
  for (const b of beats) { starts.push(acc); acc += beatLen(b, beatFrames); }
  const ctaStart = acc; const hasVo = beats.some(b => b.audio);
  return (
    <AbsoluteFill style={{ backgroundColor: t.bg }}>
      {music ? <Audio src={staticFile(`music/${music}`)} volume={hasVo ? 0.09 : 0.4} /> : null}
      <AbsoluteFill style={{ top: 120, height: 10, left: 110, right: 110, background: t.soft, borderRadius: 6 }}>
        <div style={{ width: `${(f / durationInFrames) * 100}%`, height: '100%', background: t.accent, borderRadius: 6 }} />
      </AbsoluteFill>
      {beats.map((b, i) => (
        <Sequence key={i} from={starts[i]} durationInFrames={beatLen(b, beatFrames)}><Beat {...b} t={t} dur={beatLen(b, beatFrames)} /></Sequence>
      ))}
      <Sequence from={ctaStart}>
        <AbsoluteFill style={{ backgroundColor: t.ink, justifyContent: 'center', padding: '0 110px 200px' }}>
          <div style={{ fontFamily: HEAD, fontWeight: 700, fontSize: 92, lineHeight: 1.05, color: '#fff', whiteSpace: 'pre-line' }}><Hl text={cta} color={t.soft} /></div>
        </AbsoluteFill>
        {ctaAudio ? <Sequence from={VO_DELAY}><Audio src={staticFile(ctaAudio)} /></Sequence> : null}
        <Captions caps={ctaCaps} t={t} dark />
      </Sequence>
      <AbsoluteFill style={{ top: 'auto', bottom: 150, height: 60, left: 110, right: 110, flexDirection: 'row', alignItems: 'center' }}>
        <span style={{ fontFamily: BODY, fontWeight: 600, fontSize: 32, color: f >= ctaStart ? '#fff' : t.mut }}>{handle ?? t.handle}</span>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
