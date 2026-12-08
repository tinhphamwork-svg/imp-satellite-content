import React from 'react';
import { interpolate } from 'remotion';
import { HEAD, BODY, PageTheme } from './themes';

// p = tiến độ animation 0..1 (ảnh tĩnh: 1)
export type VizSpec =
  | { kind: 'waterfall'; start: number; steps: { label: string; value: number }[]; unit?: string; prefix?: string; startLabel?: string; endLabel?: string }
  | { kind: 'bars'; items: { label: string; value: number; hl?: boolean }[]; unit?: string; prefix?: string; max?: number }
  | { kind: 'stat'; value: string; label: string; from?: string }
  | { kind: 'list'; items: string[]; mark?: 'check' | 'x' | 'num' }
  | { kind: 'compare'; left: { title: string; value: string; note?: string }; right: { title: string; value: string; note?: string } }
  // 1 đô la đi đâu: thanh 100¢ chia đoạn
  | { kind: 'split'; total?: string; parts: { label: string; value: number; keep?: boolean }[]; unit?: string }
  // hoá đơn: các dòng trừ dần, dòng tổng cuối
  | { kind: 'receipt'; title?: string; lines: { label: string; value: string; neg?: boolean }[]; total: { label: string; value: string } }
  // thang benchmark có vùng màu + marker
  | { kind: 'scale'; min: number; max: number; unit?: string; zones: { from: number; to: number; label: string; tone: 'bad' | 'ok' | 'good' | 'great' }[]; marker?: { value: number; label: string } }
  // timeline dòng tiền
  | { kind: 'timeline'; points: { at: number; label: string; money?: 'out' | 'in' }[]; unit?: string; span?: { from: number; to: number; label: string } }
  // lưới chấm: x trên y
  | { kind: 'dots'; total: number; hl: number; label: string; hlLabel?: string };

const ease = (p: number, i: number, n: number) => interpolate(p, [i / (n + 1), (i + 1) / (n + 1)], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
const RED = '#C24B3A';
const TONE: Record<string, string> = { bad: '#C24B3A', ok: '#D9A441', good: '#3C9A6C', great: '#1F7A52' };

export const Viz: React.FC<{ v: VizSpec; t: PageTheme; p?: number; dark?: boolean; w?: number }> = ({ v, t, p = 1, dark, w = 860 }) => {
  const fg = dark ? '#fff' : t.ink, mut = dark ? '#cfd6dd' : t.mut, track = dark ? 'rgba(255,255,255,.12)' : t.soft;
  const card = dark ? 'rgba(255,255,255,.08)' : '#fff';

  if (v.kind === 'waterfall') {
    const n = v.steps.length; let cur = v.start; const rows: any[] = [];
    for (const s of v.steps) { rows.push({ label: s.label, from: cur, to: cur + s.value, neg: s.value < 0 }); cur += s.value; }
    const all = [{ label: v.startLabel ?? 'Revenue', from: 0, to: v.start, total: true }, ...rows, { label: v.endLabel ?? 'Left', from: 0, to: cur, total: true, end: true }];
    const max = v.start, H = 66, gap = 16, lw = 240, vw = 150, bw = w - lw - vw;
    const pre = v.prefix ?? '', u = v.unit ?? '';
    return (
      <div style={{ width: w, fontFamily: BODY }}>
        {all.map((r: any, i) => {
          const k = ease(p, i, all.length); const lo = Math.min(r.from, r.to), hi = Math.max(r.from, r.to);
          const x = (lo / max) * bw, wd = Math.max(((hi - lo) / max) * bw * k, 4);
          const col = r.total ? (r.end ? t.accent : fg) : RED;
          return (
            <div key={i} style={{ display: 'flex', alignItems: 'center', height: H, marginBottom: gap, opacity: Math.min(1, k * 2) }}>
              <div style={{ width: lw, fontSize: 32, color: r.end ? t.accent : mut, fontWeight: r.end ? 700 : 400 }}>{r.label}</div>
              <div style={{ position: 'relative', width: bw, height: H }}>
                <div style={{ position: 'absolute', left: x, width: wd, height: H, background: col, borderRadius: 10 }} />
                {!r.total && i < all.length - 1 ? <div style={{ position: 'absolute', left: x, top: H, width: 2, height: gap, background: mut, opacity: .4 }} /> : null}
              </div>
              <div style={{ width: vw, textAlign: 'right', fontFamily: HEAD, fontWeight: 700, fontSize: 38, color: col }}>
                {r.total ? '' : '−'}{pre}{Math.round(hi - lo)}{u}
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
          <div key={i} style={{ marginBottom: 28, opacity: Math.min(1, k * 2) }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 32, color: it.hl ? fg : mut, marginBottom: 10, fontWeight: it.hl ? 700 : 400 }}>
              <span>{it.label}</span><span style={{ fontFamily: HEAD, fontWeight: 700, fontSize: 38, color: it.hl ? t.accent : fg }}>{v.prefix ?? ''}{it.value}{v.unit ?? ''}</span>
            </div>
            <div style={{ height: 40, background: track, borderRadius: 20 }}>
              <div style={{ width: `${(it.value / max) * 100 * k}%`, height: '100%', background: it.hl ? t.accent : fg, borderRadius: 20 }} />
            </div>
          </div>); })}
      </div>
    );
  }

  if (v.kind === 'stat') {
    const k = ease(p, 0, 1);
    return (
      <div style={{ fontFamily: HEAD, color: fg, opacity: k, transform: `scale(${0.85 + 0.15 * k})`, transformOrigin: 'left center' }}>
        {v.from ? <div style={{ fontSize: 58, color: mut, textDecoration: 'line-through', marginBottom: 10 }}>{v.from}</div> : null}
        <div style={{ fontSize: v.value.length > 6 ? 170 : 230, fontWeight: 700, lineHeight: 0.95, color: t.accent, letterSpacing: '-0.04em' }}>{v.value}</div>
        <div style={{ fontFamily: BODY, fontSize: 40, lineHeight: 1.3, color: mut, marginTop: 22, maxWidth: w }}>{v.label}</div>
      </div>
    );
  }

  if (v.kind === 'list') {
    const n = v.items.length;
    return (
      <div style={{ width: w, fontFamily: BODY }}>
        {v.items.map((it, i) => { const k = ease(p, i, n); const mk = v.mark ?? 'num'; return (
          <div key={i} style={{ display: 'flex', gap: 26, alignItems: 'center', marginBottom: 24, padding: '18px 24px', borderRadius: 18, background: card, opacity: k, transform: `translateX(${(1 - k) * 40}px)` }}>
            <div style={{ width: 62, height: 62, borderRadius: 31, flexShrink: 0, background: mk === 'x' ? RED : t.accent, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: HEAD, fontWeight: 700, fontSize: 32 }}>
              {mk === 'check' ? '✓' : mk === 'x' ? '✕' : i + 1}
            </div>
            <div style={{ fontSize: 38, lineHeight: 1.25, color: fg }}>{it}</div>
          </div>); })}
      </div>
    );
  }

  if (v.kind === 'split') {
    const n = v.parts.length; const sum = v.parts.reduce((a, b) => a + b.value, 0); const u = v.unit ?? '¢';
    const cols = [t.ink, '#5B6472', '#8C96A3', '#B9C1CA', '#D4D9DF'];
    let ci = 0;
    const colored = v.parts.map(pt => ({ ...pt, col: pt.keep ? t.accent : cols[ci++ % cols.length] }));
    return (
      <div style={{ width: w, fontFamily: BODY }}>
        {v.total ? <div style={{ fontFamily: HEAD, fontWeight: 700, fontSize: 40, color: fg, marginBottom: 16 }}>{v.total}</div> : null}
        <div style={{ display: 'flex', height: 110, borderRadius: 18, overflow: 'hidden', background: track }}>
          {colored.map((pt, i) => { const k = ease(p, i, n); return (
            <div key={i} style={{ width: `${(pt.value / sum) * 100 * k}%`, background: pt.col, borderRight: '3px solid ' + (dark ? t.ink : t.bg), display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontFamily: HEAD, fontWeight: 700, fontSize: 34, overflow: 'hidden' }}>
              {k > 0.8 && pt.value / sum > 0.08 ? `${pt.value}${u}` : ''}
            </div>); })}
        </div>
        <div style={{ marginTop: 30 }}>
          {colored.map((pt, i) => { const k = ease(p, i, n); return (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 20, marginBottom: 14, opacity: k }}>
              <div style={{ width: 30, height: 30, borderRadius: 8, background: pt.col }} />
              <div style={{ flex: 1, fontSize: 34, color: pt.keep ? t.accent : fg, fontWeight: pt.keep ? 700 : 400 }}>{pt.label}</div>
              <div style={{ fontFamily: HEAD, fontWeight: 700, fontSize: 36, color: pt.keep ? t.accent : fg }}>{pt.value}{u}</div>
            </div>); })}
        </div>
      </div>
    );
  }

  if (v.kind === 'receipt') {
    const n = v.lines.length + 1;
    return (
      <div style={{ width: w, background: card, borderRadius: 22, padding: '34px 40px', fontFamily: BODY, boxShadow: dark ? 'none' : '0 10px 30px rgba(15,27,45,.08)' }}>
        {v.title ? <div style={{ fontSize: 26, letterSpacing: '0.12em', textTransform: 'uppercase', color: mut, marginBottom: 18 }}>{v.title}</div> : null}
        {v.lines.map((l, i) => { const k = ease(p, i, n); return (
          <div key={i} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 36, padding: '12px 0', borderBottom: `2px dashed ${track}`, opacity: k }}>
            <span style={{ color: fg }}>{l.label}</span>
            <span style={{ fontFamily: HEAD, fontWeight: 700, color: l.neg ? RED : fg }}>{l.neg ? '−' : ''}{l.value}</span>
          </div>); })}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginTop: 20, opacity: ease(p, n - 1, n) }}>
          <span style={{ fontSize: 38, fontWeight: 700, color: t.accent }}>{v.total.label}</span>
          <span style={{ fontFamily: HEAD, fontWeight: 700, fontSize: 64, color: t.accent }}>{v.total.value}</span>
        </div>
      </div>
    );
  }

  if (v.kind === 'scale') {
    const span = v.max - v.min; const pos = (x: number) => ((x - v.min) / span) * 100; const u = v.unit ?? '%';
    const kz = ease(p, 0, 2), km = ease(p, 1, 2);
    return (
      <div style={{ width: w, fontFamily: BODY, paddingTop: v.marker ? 110 : 0 }}>
        <div style={{ position: 'relative', height: 70 }}>
          {v.zones.map((z, i) => (
            <div key={i} style={{ position: 'absolute', left: `${pos(z.from)}%`, width: `${(pos(z.to) - pos(z.from)) * kz}%`, height: 70, background: TONE[z.tone], borderRight: `4px solid ${dark ? t.ink : t.bg}`,
              borderRadius: i === 0 ? '14px 0 0 14px' : i === v.zones.length - 1 ? '0 14px 14px 0' : 0 }} />
          ))}
          {v.marker ? (
            <div style={{ position: 'absolute', left: `${pos(v.marker.value)}%`, top: -110, transform: 'translateX(-50%)', opacity: km, textAlign: 'center' }}>
              <div style={{ background: fg, color: dark ? t.ink : '#fff', fontFamily: HEAD, fontWeight: 700, fontSize: 34, padding: '8px 18px', borderRadius: 12, whiteSpace: 'nowrap' }}>{v.marker.label}</div>
              <div style={{ width: 0, height: 0, margin: '0 auto', borderLeft: '16px solid transparent', borderRight: '16px solid transparent', borderTop: `20px solid ${fg}` }} />
              <div style={{ width: 6, height: 90, background: fg, margin: '0 auto' }} />
            </div>
          ) : null}
        </div>
        <div style={{ position: 'relative', height: 120, marginTop: 14 }}>
          {v.zones.map((z, i) => (
            <div key={i} style={{ position: 'absolute', left: `${pos(z.from)}%`, width: `${pos(z.to) - pos(z.from)}%`, textAlign: 'center', opacity: kz }}>
              <div style={{ fontFamily: HEAD, fontWeight: 700, fontSize: 30, color: TONE[z.tone] }}>{z.label}</div>
              <div style={{ fontSize: 26, color: mut, marginTop: 4 }}>{z.from}–{z.to}{u}</div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (v.kind === 'timeline') {
    const max = Math.max(...v.points.map(x => x.at), v.span?.to ?? 0) || 1; const n = v.points.length; const u = v.unit ?? 'd';
    const pos = (x: number) => (x / max) * 100;
    return (
      <div style={{ width: w, fontFamily: BODY, padding: '0 30px', boxSizing: 'border-box' }}>
        {v.span ? (
          <div style={{ position: 'relative', height: 100, opacity: ease(p, n, n + 1) }}>
            <div style={{ position: 'absolute', left: `${pos(v.span.from)}%`, width: `${pos(v.span.to) - pos(v.span.from)}%`, top: 0, textAlign: 'center' }}>
              <div style={{ fontFamily: HEAD, fontWeight: 700, fontSize: 38, color: RED }}>{v.span.label}</div>
              <div style={{ height: 22, borderLeft: `4px solid ${RED}`, borderRight: `4px solid ${RED}`, borderTop: `4px solid ${RED}`, marginTop: 12 }} />
            </div>
          </div>
        ) : null}
        <div style={{ position: 'relative', height: 8, background: track, borderRadius: 4, marginTop: 20 }}>
          <div style={{ width: `${p * 100}%`, height: 8, background: fg, borderRadius: 4 }} />
          {v.points.map((pt, i) => { const k = ease(p, i, n); return (
            <div key={i} style={{ position: 'absolute', left: `${pos(pt.at)}%`, top: -18, transform: 'translateX(-50%)', opacity: k }}>
              <div style={{ width: 44, height: 44, borderRadius: 22, background: pt.money === 'in' ? t.accent : pt.money === 'out' ? RED : fg, border: `6px solid ${dark ? t.ink : t.bg}` }} />
            </div>); })}
        </div>
        <div style={{ position: 'relative', height: 220, marginTop: 40 }}>
          {v.points.map((pt, i) => { const k = ease(p, i, n); return (
            <div key={i} style={{ position: 'absolute', left: `${pos(pt.at)}%`, transform: pos(pt.at) > 85 ? 'translateX(-100%)' : pos(pt.at) < 15 ? 'translateX(-20px)' : 'translateX(-50%)', width: 210, textAlign: pos(pt.at) > 85 ? 'right' : pos(pt.at) < 15 ? 'left' : 'center', opacity: k, top: i % 2 ? 110 : 0 }}>
              <div style={{ fontFamily: HEAD, fontWeight: 700, fontSize: 32, color: pt.money === 'in' ? t.accent : pt.money === 'out' ? RED : fg }}>{u === 'd' ? `Day ${pt.at}` : `${pt.at}${u}`}</div>
              <div style={{ fontSize: 27, lineHeight: 1.2, color: mut, marginTop: 4 }}>{pt.label}</div>
            </div>); })}
        </div>
      </div>
    );
  }

  if (v.kind === 'dots') {
    const per = v.total <= 10 ? v.total : v.total <= 30 ? 10 : 20; const size = Math.floor((w - (per - 1) * 14) / per);
    const shown = Math.round(v.total * Math.min(1, p * 1.6)); const hlShown = Math.round(v.hl * interpolate(p, [0.5, 1], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }));
    return (
      <div style={{ width: w, fontFamily: BODY }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14 }}>
          {Array.from({ length: v.total }).map((_, i) => (
            <div key={i} style={{ width: size, height: size, borderRadius: size / 2, background: i < hlShown ? t.accent : track, opacity: i < shown ? 1 : 0 }} />
          ))}
        </div>
        <div style={{ display: 'flex', gap: 30, marginTop: 26, fontSize: 32, color: mut }}>
          <span><b style={{ color: t.accent, fontFamily: HEAD, fontSize: 44 }}>{v.hl}</b> {v.hlLabel ?? ''}</span>
          <span>of {v.total} {v.label}</span>
        </div>
      </div>
    );
  }

  // compare
  const box = (s: { title: string; value: string; note?: string }, hl: boolean, i: number) => (
    <div style={{ flex: 1, padding: 36, borderRadius: 22, background: hl ? t.accent : track, color: hl ? '#fff' : fg, opacity: ease(p, i, 2), transform: `translateY(${(1 - ease(p, i, 2)) * 30}px)` }}>
      <div style={{ fontFamily: BODY, fontSize: 32, opacity: 0.9 }}>{s.title}</div>
      <div style={{ fontFamily: HEAD, fontWeight: 700, fontSize: s.value.length > 5 ? 70 : 96, lineHeight: 1, margin: '18px 0', whiteSpace: 'nowrap' }}>{s.value}</div>
      {s.note ? <div style={{ fontFamily: BODY, fontSize: 28, lineHeight: 1.3, opacity: 0.9 }}>{s.note}</div> : null}
    </div>
  );
  return <div style={{ width: w, display: 'flex', gap: 24 }}>{box(v.left, false, 0)}{box(v.right, true, 1)}</div>;
};
