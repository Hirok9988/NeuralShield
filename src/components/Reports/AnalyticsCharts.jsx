import React, { useEffect, useRef } from 'react';

// ── Color helpers ──────────────────────────────────────────────────────────────
const RISK_COLORS = {
    Low: '#10b981',
    Medium: '#f59e0b',
    High: '#f97316',
    Critical: '#ff003c',
};

const THREAT_COLORS = ['var(--chart-primary)', '#f59e0b', '#ff003c', '#7c3aed', '#10b981'];

// ── Bar Chart ─────────────────────────────────────────────────────────────────
export const BarChart = ({ data }) => {
    // data: [{ label, value, risk }]
    const maxVal = Math.max(...data.map(d => d.value), 1);
    const w = 480, h = 200;
    const padL = 40, padB = 32, padT = 16, padR = 16;
    const chartW = w - padL - padR;
    const chartH = h - padT - padB;
    const barW = (chartW / data.length) * 0.65;
    const gap = chartW / data.length;

    return (
        <svg viewBox={`0 0 ${w} ${h}`} className="w-full" style={{ height: 210 }}>
            <defs>
                {data.map((d, i) => (
                    <linearGradient key={i} id={`barGrad${i}`} x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor={RISK_COLORS[d.risk] ?? 'var(--chart-primary)'} stopOpacity="0.9" />
                        <stop offset="100%" stopColor={RISK_COLORS[d.risk] ?? 'var(--chart-primary)'} stopOpacity="0.3" />
                    </linearGradient>
                ))}
                <filter id="barGlow">
                    <feGaussianBlur stdDeviation="2" result="blur" />
                    <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
                </filter>
            </defs>

            {/* Grid lines */}
            {[0, 25, 50, 75, 100].map(p => {
                const y = padT + chartH - (p / 100) * chartH;
                return (
                    <g key={p}>
                        <line x1={padL} y1={y} x2={w - padR} y2={y} stroke="var(--text-primary)" strokeOpacity="0.05" strokeWidth="1" />
                        <text x={padL - 6} y={y + 4} fill="var(--text-secondary)" fillOpacity="0.6" fontSize="9" textAnchor="end">{Math.round((p / 100) * maxVal)}</text>
                    </g>
                );
            })}

            {/* Bars */}
            {data.map((d, i) => {
                const barH = (d.value / maxVal) * chartH;
                const x = padL + i * gap + (gap - barW) / 2;
                const y = padT + chartH - barH;
                return (
                    <g key={d.label}>
                        <rect
                            x={x} y={y} width={barW} height={barH}
                            rx="4" fill={`url(#barGrad${i})`}
                            filter="url(#barGlow)"
                            style={{ transition: 'all 0.6s ease' }}
                        />
                        {/* Value label */}
                        <text x={x + barW / 2} y={y - 5} fill="var(--text-primary)" fontSize="10" textAnchor="middle" fontWeight="bold">
                            {d.value}
                        </text>
                        {/* X label */}
                        <text x={x + barW / 2} y={h - 10} fill="var(--text-secondary)" fontSize="9" textAnchor="middle">
                            {d.label}
                        </text>
                    </g>
                );
            })}
        </svg>
    );
};

// ── Line Chart ────────────────────────────────────────────────────────────────
export const LineChart = ({ data, color = 'var(--chart-primary)' }) => {
    // data: array of numbers (0–100)
    const w = 480, h = 180;
    const padL = 36, padB = 28, padT = 16, padR = 12;
    const chartW = w - padL - padR;
    const chartH = h - padT - padB;

    const points = data.map((v, i) => {
        const x = padL + (i / (data.length - 1)) * chartW;
        const y = padT + chartH - (v / 100) * chartH;
        return `${x},${y}`;
    });
    const linePath = `M ${points.join(' L ')}`;
    const firstX = padL, lastX = padL + chartW, bottomY = padT + chartH;
    const areaPath = `M ${firstX},${bottomY} L ${points.join(' L ')} L ${lastX},${bottomY} Z`;

    return (
        <svg viewBox={`0 0 ${w} ${h}`} className="w-full" style={{ height: 190 }}>
            <defs>
                <linearGradient id="lineAreaGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={color} stopOpacity="0.25" />
                    <stop offset="100%" stopColor={color} stopOpacity="0" />
                </linearGradient>
                <filter id="lineGlow">
                    <feGaussianBlur stdDeviation="2" result="blur" />
                    <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
                </filter>
            </defs>

            {/* Grid */}
            {[0, 25, 50, 75, 100].map(v => {
                const y = padT + chartH - (v / 100) * chartH;
                return (
                    <g key={v}>
                        <line x1={padL} y1={y} x2={w - padR} y2={y} stroke="var(--text-primary)" strokeOpacity="0.05" strokeWidth="1" />
                        <text x={padL - 5} y={y + 3} fill="var(--text-secondary)" fillOpacity="0.6" fontSize="8" textAnchor="end">{v}</text>
                    </g>
                );
            })}

            {/* X-axis day labels (every 5 days) */}
            {data.map((_, i) => {
                if (i % 5 !== 0) return null;
                const x = padL + (i / (data.length - 1)) * chartW;
                return <text key={i} x={x} y={h - 8} fill="var(--text-secondary)" fillOpacity="0.6" fontSize="8" textAnchor="middle">D{i + 1}</text>;
            })}

            {/* Area */}
            <path d={areaPath} fill="url(#lineAreaGrad)" />
            {/* Line */}
            <path d={linePath} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" filter="url(#lineGlow)" />
            {/* End dot */}
            {(() => {
                const last = data[data.length - 1];
                const x = padL + chartW;
                const y = padT + chartH - (last / 100) * chartH;
                return <circle cx={x} cy={y} r="4" fill={color} filter="url(#lineGlow)" />;
            })()}
        </svg>
    );
};

// ── Pie / Donut Chart ─────────────────────────────────────────────────────────
export const PieChart = ({ data }) => {
    // data: [{ label, value }]
    const total = data.reduce((s, d) => s + d.value, 0);
    const cx = 110, cy = 100, r = 75, innerR = 44;

    let cumAngle = -Math.PI / 2;
    const slices = data.map((d, i) => {
        const angle = (d.value / total) * 2 * Math.PI;
        const startAngle = cumAngle;
        cumAngle += angle;
        const endAngle = cumAngle;

        const x1 = cx + r * Math.cos(startAngle);
        const y1 = cy + r * Math.sin(startAngle);
        const x2 = cx + r * Math.cos(endAngle);
        const y2 = cy + r * Math.sin(endAngle);
        const xi1 = cx + innerR * Math.cos(endAngle);
        const yi1 = cy + innerR * Math.sin(endAngle);
        const xi2 = cx + innerR * Math.cos(startAngle);
        const yi2 = cy + innerR * Math.sin(startAngle);
        const largeArc = angle > Math.PI ? 1 : 0;

        const path = `M ${x1} ${y1} A ${r} ${r} 0 ${largeArc} 1 ${x2} ${y2} L ${xi1} ${yi1} A ${innerR} ${innerR} 0 ${largeArc} 0 ${xi2} ${yi2} Z`;
        const midAngle = startAngle + angle / 2;
        const labelR = r + 16;

        return { ...d, path, color: THREAT_COLORS[i % THREAT_COLORS.length], percent: Math.round((d.value / total) * 100), midAngle };
    });

    return (
        <svg viewBox="0 0 300 200" className="w-full" style={{ height: 200 }}>
            <defs>
                <filter id="pieGlow">
                    <feGaussianBlur stdDeviation="2" result="blur" />
                    <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
                </filter>
            </defs>
            {slices.map((s, i) => (
                <path key={i} d={s.path} fill={s.color} opacity="0.85" filter="url(#pieGlow)" />
            ))}
            {/* Center text */}
            <text x={cx} y={cy - 6} fill="var(--text-primary)" fontSize="18" fontWeight="900" textAnchor="middle">{total}</text>
            <text x={cx} y={cy + 14} fill="var(--text-secondary)" fillOpacity="0.6" fontSize="8" textAnchor="middle" letterSpacing="2">EVENTS</text>

            {/* Legend */}
            {slices.map((s, i) => (
                <g key={i} transform={`translate(230, ${24 + i * 28})`}>
                    <circle cx={0} cy={0} r={5} fill={s.color} />
                    <text x={12} y={4} fill="var(--text-secondary)" fillOpacity="0.8" fontSize="9">{s.label} ({s.percent}%)</text>
                </g>
            ))}
        </svg>
    );
};
