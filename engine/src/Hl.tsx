import React from 'react';
// *từ* = highlight màu nhấn
export const Hl: React.FC<{ text: string; color: string }> = ({ text, color }) => (
  <>{text.split(/(\*[^*]+\*)/g).map((p, i) => p.startsWith('*') && p.endsWith('*')
    ? <span key={i} style={{ color }}>{p.slice(1, -1)}</span> : <span key={i}>{p}</span>)}</>
);
