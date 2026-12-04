import React from 'react';
import { interpolate } from 'remotion';
import { HEAD, BODY, PageTheme } from './themes';

// viz: { kind: 'waterfall'|'bars'|'stat'|'list'|'compare', ... }
// p = tiến độ animation 0..1 (ảnh tĩnh: 1)
export type VizSpec =
  | { kind: 'waterfall'; start: number; steps: { label: string; value: number }[]; unit?: string; endLabel?: string }
  | { kind: 'bars'; items: { label: string; value: number; hl?: boolean }[]; unit?: string; max?: number }
  | { kind: 'stat'; value: string; label: string; from?: string }
  | { kind: 'list'; items: string[]; mark?: 'check' | 'x' | 'num' }
  | { kind: 'compare'; left: { title: string; value: string; note?: string }; right: { title: string; value: string; note?: string } };

const ease = (p: number, i: number, n: number) => interpolate(p, [i / (n + 1), (i + 1) / (n + 1)], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

export const Viz: React.FC<{ v: VizSpec; t: PageTheme; p?: number; dark?: boolean; w?: number }> = ({ v, t, p = 1, dark, w = 860 }) => {
  const fg = dark ? '#fff' : t.ink, mut = dark ? '#cfd6dd' : t.mut, track = dark ? 'rgba(255,255,255,.12)' : t.soft;
  if (v.kind === 'waterfall') {
    const n = v.steps.length; let cur = v.start; const rows: { label: string; from: number; to: number; neg: boolean }[] = [];
    for (const s of v.steps) { rows.push({ label: s.label, from: cur, to: cur + s.value, neg: s.value < 0 }); cur += s.value; }
    const max = v.start, H = 64, gap = 18, lw = 230, bw = w - lw - 120;
    return (
      <div style={{ width: w, fontFamily: BODY }}>
        {[{ label: 'Revenue', from: 0, to: v.start, neg: false, total: true }, ...rows, { label: v.endLabel ?? 'Left', from: 0, to: cur, neg: false, total: true }].map((r: any, i) => {
          const k = ease(p, i, n + 2); const lo = Math.min(r.from, r.to), hi = Math.max(r.from, r.to);
          const x = (lo / max) * bw, wd = ((hi - lo) / max) * bw * k;
          const col = r.total ? (i === 0 ? fg : t.accent) : '#C24B3A';
          return (
            <div key={i} style={{ display: 'flex', alignItems: 'center', height: H, marginBottom: gap, opacity: k }}>
              <div style={{ width: lw, fontSize: 30, color: mut }}>{r.label}</div>
              <div style={{ position: 'relative', width: bw, height: H }}>
                <div style={{ position: 'absolute', left: x, width: wd, height: H, background: col, borderRadius: 8 }} />
              </div>
              <div style={{ width: 120, textAlign: 'right', fontFamily: HEAD, fontWeight: 700, fontSize: 34, color: r.total ? col : '#C24B3A' }}>
                {r.total ? '' : '−'}{Math.round(hi - lo)}{v.unit ?? ''}
              </div>
            </div>
          );
        })}
      </div>
    );
  }
  if (v.kind === 'bars') {
    const max = v.max ?? Math.max(...v.items.map(i => i.value)); const n = v.items.length;
    return (
      <div style={{ width: w, fontFamily: BODY }}>
        {v.items.map((it, i) => { const k = ease(p, i, n); return (
          <div key={i} style={{ marginBottom: 26 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 30, color: mut, marginBottom: 8 }}>
              <span>{it.label}</span><span style={{ fontFamily: HEAD, fontWeight: 700, color: it.hl ? t.accent : fg }}>{it.value}{v.unit ?? ''}</span>
            </div>
            <div style={{ height: 36, background: track, borderRadius: 18 }}>
              <div style={{ width: `${(it.value / max) * 100 * k}%`, height: '100%', background: it.hl ? t.accent : fg, borderRadius: 18 }} />
            </div>
          </div>); })}
      </div>
    );
  }
  if (v.kind === 'stat') {
    return (
      <div style={{ fontFamily: HEAD, color: fg, opacity: ease(p, 0, 1) }}>
        {v.from ? <div style={{ fontSize: 54, color: mut, textDecoration: 'line-through', marginBottom: 10 }}>{v.from}</div> : null}
        <div style={{ fontSize: 220, fontWeight: 700, lineHeight: 0.95, color: t.accent, letterSpacing: '-0.04em' }}>{v.value}</div>
        <div style={{ fontFamily: BODY, fontSize: 38, color: mut, marginTop: 20, maxWidth: w }}>{v.label}</div>
      </div>
    );
  }
  if (v.kind === 'list') {
    const n = v.items.length;
    return (
      <div style={{ width: w, fontFamily: BODY }}>
        {v.items.map((it, i) => { const k = ease(p, i, n); const mk = v.mark ?? 'num'; return (
          <div key={i} style={{ display: 'flex', gap: 24, alignItems: 'center', marginBottom: 26, opacity: k, transform: `translateX(${(1 - k) * 40}px)` }}>
            <div style={{ width: 64, height: 64, borderRadius: 32, flexShrink: 0, background: mk === 'x' ? '#C24B3A' : t.accent, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: HEAD, fontWeight: 700, fontSize: 32 }}>
              {mk === 'check' ? '✓' : mk === 'x' ? '✕' : i + 1}
            </div>
            <div style={{ fontSize: 38, lineHeight: 1.25, color: fg }}>{it}</div>
          </div>); })}
      </div>
    );
  }
  // compare
  const box = (s: { title: string; value: string; note?: string }, hl: boolean, i: number) => (
    <div style={{ flex: 1, padding: 36, borderRadius: 20, background: hl ? t.accent : track, color: hl ? '#fff' : fg, opacity: ease(p, i, 2) }}>
      <div style={{ fontFamily: BODY, fontSize: 30, opacity: 0.85 }}>{s.title}</div>
      <div style={{ fontFamily: HEAD, fontWeight: 700, fontSize: s.value.length > 4 ? 76 : 96, lineHeight: 1, margin: '16px 0', whiteSpace: 'nowrap' }}>{s.value}</div>
      {s.note ? <div style={{ fontFamily: BODY, fontSize: 26, opacity: 0.85 }}>{s.note}</div> : null}
    </div>
  );
  return <div style={{ width: w, display: 'flex', gap: 24 }}>{box(v.left, false, 0)}{box(v.right, true, 1)}</div>;
};
