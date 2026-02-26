import React, { useEffect, useRef } from 'react';
import { useCyberState } from '../../context/CyberStateContext';

/**
 * TrustScoreChart: Pure SVG line chart showing trust score history.
 * Animates on each data update. No external charting lib needed.
 */
const TrustScoreChart = ({ history }) => {
    const { trustScore, riskLevel } = useCyberState();
    const pathRef = useRef(null);

    const width = 800;
    const height = 180;
    const padding = { top: 16, right: 16, bottom: 32, left: 40 };
    const chartW = width - padding.left - padding.right;
    const chartH = height - padding.top - padding.bottom;

    const getLineColor = () => {
        switch (riskLevel) {
            case 'Low': return 'var(--chart-primary)';  // from CSS vars: slate light / cyan dark
            case 'Medium': return '#f59e0b';
            case 'High': return '#f97316';
            case 'Critical': return '#ff003c';
            default: return 'var(--chart-primary)';
        }
    };
    const lineColor = getLineColor();

    // Map data points to SVG coordinates
    const toPoint = (val, i, arr) => {
        const x = padding.left + (i / (arr.length - 1)) * chartW;
        const y = padding.top + chartH - (val / 100) * chartH;
        return `${x},${y}`;
    };

    const points = history.map(toPoint);
    const linePath = `M ${points.join(' L ')}`;

    // Filled area under the line
    const firstX = padding.left;
    const lastX = padding.left + chartW;
    const bottomY = padding.top + chartH;
    const areaPath = `M ${firstX},${bottomY} L ${points.join(' L ')} L ${lastX},${bottomY} Z`;

    // Y-axis grid lines at 0, 25, 50, 75, 100
    const gridLines = [0, 25, 50, 75, 100];

    return (
        <div className="glass rounded-2xl border border-white/10 overflow-hidden">
            {/* Header */}
            <div className="border-b border-white/10 bg-white/5 px-6 py-4 flex items-center gap-3">
                <div className="h-2 w-2 rounded-full animate-pulse" style={{ backgroundColor: lineColor }} />
                <h3 className="text-[10px] font-black uppercase tracking-[0.25em] text-slate-100">
                    Trust Score Fluctuation
                </h3>
                <div className="ml-auto flex items-center gap-4">
                    <span className="text-[10px] font-mono text-slate-500 uppercase">Live Index</span>
                    <span className="text-lg font-black tabular-nums" style={{ color: lineColor }}>
                        {trustScore}
                    </span>
                </div>
            </div>

            {/* SVG Chart */}
            <div className="px-2 py-4">
                <svg
                    viewBox={`0 0 ${width} ${height}`}
                    className="w-full"
                    preserveAspectRatio="none"
                    style={{ height: '180px' }}
                >
                    <defs>
                        <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor={lineColor} stopOpacity="0.25" />
                            <stop offset="100%" stopColor={lineColor} stopOpacity="0" />
                        </linearGradient>
                        <filter id="glow">
                            <feGaussianBlur stdDeviation="2" result="coloredBlur" />
                            <feMerge>
                                <feMergeNode in="coloredBlur" />
                                <feMergeNode in="SourceGraphic" />
                            </feMerge>
                        </filter>
                    </defs>

                    {/* Grid */}
                    {gridLines.map(val => {
                        const y = padding.top + chartH - (val / 100) * chartH;
                        return (
                            <g key={val}>
                                <line
                                    x1={padding.left} y1={y}
                                    x2={width - padding.right} y2={y}
                                    stroke="rgba(255,255,255,0.05)"
                                    strokeWidth="1"
                                />
                                <text x={padding.left - 6} y={y + 4} fill="#475569" fontSize="10" textAnchor="end">
                                    {val}
                                </text>
                            </g>
                        );
                    })}

                    {/* 100-score anomaly threshold line */}
                    <line
                        x1={padding.left} y1={padding.top + chartH * 0.1}
                        x2={width - padding.right} y2={padding.top + chartH * 0.1}
                        stroke="#ff003c" strokeWidth="0.5" strokeDasharray="4 4"
                        opacity="0.3"
                    />

                    {/* Area fill */}
                    {history.length > 1 && (
                        <path d={areaPath} fill="url(#areaGrad)" />
                    )}

                    {/* Line */}
                    {history.length > 1 && (
                        <path
                            ref={pathRef}
                            d={linePath}
                            fill="none"
                            stroke={lineColor}
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            filter="url(#glow)"
                            style={{ transition: 'd 0.4s ease' }}
                        />
                    )}

                    {/* Latest point dot */}
                    {history.length > 0 && (() => {
                        const lastIdx = history.length - 1;
                        const lastVal = history[lastIdx];
                        const x = padding.left + chartW;
                        const y = padding.top + chartH - (lastVal / 100) * chartH;
                        return (
                            <g>
                                <circle cx={x} cy={y} r="6" fill={lineColor} opacity="0.2" />
                                <circle cx={x} cy={y} r="3" fill={lineColor} filter="url(#glow)" />
                            </g>
                        );
                    })()}
                </svg>
            </div>

            {/* Legend */}
            <div className="flex items-center gap-6 border-t border-white/5 px-6 py-3">
                <div className="flex items-center gap-2">
                    <div className="h-0.5 w-6" style={{ backgroundColor: lineColor }} />
                    <span className="text-[9px] font-mono uppercase tracking-widest text-slate-500">Trust Index</span>
                </div>
                <div className="flex items-center gap-2">
                    <div className="h-0.5 w-4 bg-cyber-red opacity-50" style={{ borderTop: '1px dashed #ff003c' }} />
                    <span className="text-[9px] font-mono uppercase tracking-widest text-slate-500">Anomaly Threshold</span>
                </div>
            </div>
        </div>
    );
};

export default TrustScoreChart;
