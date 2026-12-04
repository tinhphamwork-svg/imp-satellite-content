import React from 'react';
import { AbsoluteFill } from 'remotion';
import { PAGES, HEAD, BODY } from './themes';
import { Hl } from './Hl';
import { Viz, VizSpec } from './Viz';

// kind: cover | point | quote | end ; 1080x1350, chữ trong vùng an toàn cách mép 90px
export type SlideProps = { page: string; handle?: string; kind: string; label?: string; title: string; body?: string; n?: number; total?: number; viz?: VizSpec };

export const Slide: React.FC<SlideProps> = ({ page, handle, kind, label, title, body, n, total, viz }) => {
  const t = PAGES[page] ?? PAGES.finance;
  const dark = kind === 'cover' || kind === 'end';
  const bg = dark ? t.ink : kind === 'quote' ? t.soft : t.bg;
  const fg = dark ? '#fff' : t.ink;
  const hl = dark ? t.soft : t.accent;
  return (
    <AbsoluteFill style={{ backgroundColor: bg, padding: '110px 100px', justifyContent: 'space-between' }}>
      <div style={{ fontFamily: BODY, fontWeight: 700, fontSize: 30, color: hl }}>{label ?? (n ? `${n}/${total}` : '')}</div>
      <div>
        <div style={{ fontFamily: HEAD, fontWeight: 700, fontSize: kind === 'cover' ? 104 : kind === 'quote' ? 88 : 72, lineHeight: 1.05, letterSpacing: '-0.02em', color: fg, whiteSpace: 'pre-line' }}>
          <Hl text={title} color={hl} />
        </div>
        {viz ? <div style={{ marginTop: 48 }}><Viz v={viz} t={t} dark={dark} w={880} /></div> : null}
        {body ? <div style={{ fontFamily: BODY, fontSize: 38, lineHeight: 1.4, color: dark ? '#cfd6dd' : t.mut, marginTop: 40, whiteSpace: 'pre-line' }}>{body}</div> : null}
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: BODY, fontSize: 28, color: dark ? '#cfd6dd' : t.mut }}>
        <span>{handle ?? t.handle} · by IMP</span><span>{kind === 'cover' ? 'Swipe →' : kind === 'end' ? '' : 'Save this'}</span>
      </div>
    </AbsoluteFill>
  );
};
