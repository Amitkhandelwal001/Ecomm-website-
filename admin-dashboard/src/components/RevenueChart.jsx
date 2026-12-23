import { useEffect, useRef, useState } from 'react';
import { DAY, fmtDay, money } from '../lib/format';

const M = { l: 48, r: 12, t: 12, b: 28 };

const niceStep = (raw) => {
  const p = 10 ** Math.floor(Math.log10(raw || 1));
  const n = raw / p;
  return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10) * p;
};
const short = (v) => (v >= 1000 ? `$${(v / 1000).toFixed(v % 1000 ? 1 : 0)}k` : `$${v}`);

function RevenueChart({ cur, prev, from }) {
  const box = useRef(null);
  const [{ w: W, h: H }, setSize] = useState({ w: 0, h: 0 });
  const [hover, setHover] = useState(null);

  useEffect(() => {
    const ro = new ResizeObserver(([e]) => setSize({ w: e.contentRect.width, h: e.contentRect.height }));
    ro.observe(box.current);
    return () => ro.disconnect();
  }, []);

  const last = cur.length - 1;
  const top = Math.max(...cur, ...prev, 100);
  const step = niceStep(top / 4);
  const max = Math.ceil(top / step) * step;
  const x = (i) => M.l + ((W - M.l - M.r) * i) / last;
  const y = (v) => M.t + (H - M.t - M.b) * (1 - v / max);
  const path = (series) => series.map((v, i) => (i ? `H${x(i)}V${y(v)}` : `M${x(0)},${y(v)}`)).join('');

  const lines = Array.from({ length: Math.round(max / step) + 1 }, (_, i) => i * step);
  const tickCount = W < 520 ? 3 : 5;
  const ticks = Array.from({ length: tickCount }, (_, k) => Math.round((k * last) / (tickCount - 1)));

  const onMove = (e) => {
    const px = e.clientX - box.current.getBoundingClientRect().left;
    setHover(Math.max(0, Math.min(last, Math.round(((px - M.l) / (W - M.l - M.r)) * last))));
  };
  const at = hover === null ? null : Math.min(hover, last);

  return (
    <div className="fig" ref={box}>
      {W > 0 && (
        <svg role="img" aria-label={`Cumulative revenue ${money(cur[last])} this period versus ${money(prev[last])} previous period`}>
          {lines.map((v) => (
            <g key={v}>
              <line x1={M.l} x2={W - M.r} y1={y(v)} y2={y(v)} stroke="var(--divider)" />
              <text x={M.l - 8} y={y(v) + 4} textAnchor="end">{short(v)}</text>
            </g>
          ))}
          {ticks.map((i, k) => (
            <text key={i} x={x(i)} y={H - 8} textAnchor={k === 0 ? 'start' : k === tickCount - 1 ? 'end' : 'middle'}>{fmtDay(from + i * DAY)}</text>
          ))}
          <path d={`${path(cur)}V${y(0)}H${x(0)}Z`} fill="var(--primary-main)" fillOpacity=".08" />
          <path d={path(prev)} fill="none" stroke="var(--text-disabled)" strokeWidth="1.5" strokeDasharray="4 4" />
          <path d={path(cur)} fill="none" stroke="var(--primary-main)" strokeWidth="2" strokeLinejoin="round" />
          <circle cx={x(last)} cy={y(cur[last])} r="4" fill="var(--primary-main)" stroke="var(--bg-paper)" strokeWidth="2" />
          <text x={x(last) - 8} y={Math.max(M.t + 12, y(cur[last]) - 10)} textAnchor="end" style={{ fill: 'var(--text-primary)', fontWeight: 600, paintOrder: 'stroke', stroke: 'var(--bg-paper)', strokeWidth: 4 }}>{money(cur[last])}</text>
          {at !== null && (
            <g>
              <line x1={x(at)} x2={x(at)} y1={M.t} y2={H - M.b} stroke="var(--border-input)" />
              <circle cx={x(at)} cy={y(cur[at])} r="4" fill="var(--primary-main)" stroke="var(--bg-paper)" strokeWidth="2" />
              <circle cx={x(at)} cy={y(prev[at])} r="3.5" fill="var(--text-disabled)" stroke="var(--bg-paper)" strokeWidth="2" />
            </g>
          )}
          <rect x={M.l} y={M.t} width={Math.max(0, W - M.l - M.r)} height={Math.max(0, H - M.t - M.b)} fill="transparent" onMouseMove={onMove} onMouseLeave={() => setHover(null)} />
        </svg>
      )}
      {at !== null && (
        <div className="ctip" style={{ display: 'block', top: M.t + 8, left: x(at) + 182 > W ? x(at) - 182 : x(at) + 12 }}>
          <b>{fmtDay(from + at * DAY)}</b>
          <div className="row between g12"><span className="row g4"><i className="dotc" style={{ background: 'var(--primary-main)' }} />This period</span><b className="num">{money(cur[at])}</b></div>
          <div className="row between g12"><span className="row g4"><i className="dotc" style={{ background: 'var(--text-disabled)' }} />Previous</span><span className="num">{money(prev[at])}</span></div>
        </div>
      )}
    </div>
  );
}

export default RevenueChart;
