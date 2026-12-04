import React from 'react';
import { AbsoluteFill, Audio, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { PAGES, HEAD, BODY } from './themes';
import { Hl } from './Hl';
import { Viz, VizSpec } from './Viz';

export type ReelProps = { page: string; handle?: string; beats: { text: string; sub?: string; big?: boolean; viz?: VizSpec }[]; cta: string; music?: string; beatFrames?: number };

const Beat: React.FC<{ text: string; sub?: string; big?: boolean; viz?: VizSpec; t: any }> = ({ text, sub, big, viz, t }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const s = spring({ frame: f, fps, config: { damping: 14, stiffness: 160 } });
  const y = interpolate(s, [0, 1], [60, 0]);
  return (
    <AbsoluteFill style={{ justifyContent: 'center', padding: '0 110px' }}>
      <div style={{ opacity: s, transform: `translateY(${y}px)` }}>
        <div style={{ fontFamily: HEAD, fontWeight: 700, fontSize: big ? 132 : 92, lineHeight: 1.04, color: t.ink, letterSpacing: '-0.02em', whiteSpace: 'pre-line' }}>
          <Hl text={text} color={t.accent} />
        </div>
        {viz ? <div style={{ marginTop: 56 }}><Viz v={viz} t={t} p={interpolate(f, [6, 50], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })} /></div> : null}
        {sub ? <div style={{ fontFamily: BODY, fontSize: 44, lineHeight: 1.35, color: t.mut, marginTop: 36, whiteSpace: 'pre-line',
          opacity: interpolate(f, [8, 18], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }) }}>{sub}</div> : null}
      </div>
    </AbsoluteFill>
  );
};

export const Reel: React.FC<ReelProps> = ({ page, handle, beats, cta, music, beatFrames = 75 }) => {
  const t = PAGES[page] ?? PAGES.finance; const f = useCurrentFrame(); const { durationInFrames } = useVideoConfig();
  const ctaStart = beats.length * beatFrames;
  return (
    <AbsoluteFill style={{ backgroundColor: t.bg }}>
      {music ? <Audio src={staticFile(`music/${music}`)} volume={0.35} /> : null}
      <AbsoluteFill style={{ top: 120, height: 10, left: 110, right: 110, background: t.soft, borderRadius: 6 }}>
        <div style={{ width: `${(f / durationInFrames) * 100}%`, height: '100%', background: t.accent, borderRadius: 6 }} />
      </AbsoluteFill>
      {beats.map((b, i) => (
        <Sequence key={i} from={i * beatFrames} durationInFrames={beatFrames}><Beat {...b} t={t} /></Sequence>
      ))}
      <Sequence from={ctaStart}>
        <AbsoluteFill style={{ backgroundColor: t.ink, justifyContent: 'center', padding: '0 110px' }}>
          <div style={{ fontFamily: HEAD, fontWeight: 700, fontSize: 96, lineHeight: 1.05, color: '#fff', whiteSpace: 'pre-line' }}><Hl text={cta} color={t.soft} /></div>
        </AbsoluteFill>
      </Sequence>
      <AbsoluteFill style={{ top: 'auto', bottom: 150, height: 60, left: 110, right: 110, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ fontFamily: BODY, fontWeight: 600, fontSize: 32, color: f >= ctaStart ? '#fff' : t.mut }}>{handle ?? t.handle} · by IMP</span>
        
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
