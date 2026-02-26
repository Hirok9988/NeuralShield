import React from 'react';
import { motion } from 'framer-motion';
import { useCyberState } from '../../context/CyberStateContext';

const NetworkGraph = () => {
    const { networkStats } = useCyberState();
    const data = networkStats.graphData;
    const width = 400;
    const height = 150;
    const padding = 20;

    // Generate SVG path from data
    const getPath = () => {
        const step = (width - padding * 2) / (data.length - 1);
        const points = data.map((val, i) => {
            const x = padding + i * step;
            const y = height - padding - (val / 100) * (height - padding * 2);
            return `${x},${y}`;
        });
        return `M ${points.join(' L ')}`;
    };

    return (
        <div className="glass h-full rounded-2xl border border-[var(--border-color)] p-6 flex flex-col">
            <div className="flex items-center justify-between mb-4">
                <div>
                    <h3 className="text-xs font-bold text-[var(--text-secondary)] opacity-80 uppercase tracking-widest">Network Traffic</h3>
                    <p className="text-[10px] font-mono text-cyber-blue flex items-center gap-2">
                        <span className="h-1 w-1 rounded-full bg-cyber-blue animate-pulse" />
                        LIVE DATA STREAM
                    </p>
                </div>
                <div className="text-right">
                    <span className="text-xl font-black text-[var(--text-primary)] italic tabular-nums">
                        {data[data.length - 1]} <span className="text-[10px] not-italic text-[var(--text-secondary)] opacity-60">Mbps</span>
                    </span>
                </div>
            </div>

            <div className="flex-1 relative overflow-hidden">
                <svg className="w-full h-full overflow-visible" viewBox={`0 0 ${width} ${height}`}>
                    {/* Grid lines */}
                    {[0, 25, 50, 75, 100].map(val => (
                        <line
                            key={val}
                            x1={padding}
                            y1={height - padding - (val / 100) * (height - padding * 2)}
                            x2={width - padding}
                            y2={height - padding - (val / 100) * (height - padding * 2)}
                            stroke="var(--text-primary)"
                            strokeOpacity="0.05"
                            strokeWidth="1"
                        />
                    ))}

                    {/* Line Chart */}
                    <motion.path
                        d={getPath()}
                        fill="none"
                        stroke="var(--chart-primary)"
                        strokeWidth="3"
                        transition={{ type: 'spring', damping: 20, stiffness: 100 }}
                        className="drop-shadow-[0_0_8px_rgba(0,246,255,0.5)]"
                    />

                    {/* Gradient Under Area */}
                    <path
                        d={`${getPath()} L ${width - padding},${height - padding} L ${padding},${height - padding} Z`}
                        fill="url(#gradient)"
                        className="opacity-10"
                    />

                    <defs>
                        <linearGradient id="gradient" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="var(--chart-primary)" />
                            <stop offset="100%" stopColor="transparent" />
                        </linearGradient>
                    </defs>
                </svg>
            </div>
        </div>
    );
};

export default NetworkGraph;
