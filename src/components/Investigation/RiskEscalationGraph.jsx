import React from 'react';
import { motion } from 'framer-motion';

const RiskEscalationGraph = ({ data }) => {
    const width = 400;
    const height = 150;
    const padding = 20;

    // data = Array of numbers (trust scores)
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
        <div className="glass rounded-2xl border border-white/10 p-6 flex flex-col h-full">
            <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em] mb-4">Trust Escalation Vector</h4>

            <div className="flex-1 relative">
                <svg className="w-full h-full overflow-visible" viewBox={`0 0 ${width} ${height}`}>
                    {/* Critical Zone Highlight */}
                    <rect
                        x={padding}
                        y={height - padding - (40 / 100) * (height - padding * 2)}
                        width={width - padding * 2}
                        height={(40 / 100) * (height - padding * 2)}
                        fill="rgba(255, 0, 60, 0.05)"
                    />
                    <line
                        x1={padding}
                        y1={height - padding - (40 / 100) * (height - padding * 2)}
                        x2={width - padding}
                        y2={height - padding - (40 / 100) * (height - padding * 2)}
                        stroke="rgba(255, 0, 60, 0.2)"
                        strokeDasharray="4 2"
                    />
                    <text
                        x={width - padding - 5}
                        y={height - padding - (40 / 100) * (height - padding * 2) - 4}
                        fill="rgb(255, 0, 60)"
                        fontSize="8"
                        textAnchor="end"
                        className="font-mono opacity-50 uppercase"
                    >
                        Critical Threshold
                    </text>

                    {/* Grid Lines */}
                    {[0, 25, 50, 75, 100].map(val => (
                        <line
                            key={val}
                            x1={padding}
                            y1={height - padding - (val / 100) * (height - padding * 2)}
                            x2={width - padding}
                            y2={height - padding - (val / 100) * (height - padding * 2)}
                            stroke="white"
                            strokeOpacity="0.05"
                        />
                    ))}

                    {/* Actual Line */}
                    <motion.path
                        d={getPath()}
                        fill="none"
                        stroke="white"
                        strokeWidth="2"
                        initial={{ pathLength: 0, opacity: 0 }}
                        animate={{ pathLength: 1, opacity: 1 }}
                        transition={{ duration: 1.5, ease: "easeInOut" }}
                        className="drop-shadow-[0_0_5px_rgba(255,255,255,0.3)]"
                    />

                    {/* Points */}
                    {data.map((val, i) => {
                        const step = (width - padding * 2) / (data.length - 1);
                        const x = padding + i * step;
                        const y = height - padding - (val / 100) * (height - padding * 2);
                        return (
                            <motion.circle
                                key={i}
                                cx={x}
                                cy={y}
                                r="3"
                                fill={val < 40 ? '#ff003c' : 'white'}
                                initial={{ scale: 0 }}
                                animate={{ scale: 1 }}
                                transition={{ delay: i * 0.05 + 1 }}
                            />
                        );
                    })}
                </svg>
            </div>

            <div className="mt-4 flex justify-between items-end">
                <div>
                    <p className="text-[10px] text-slate-500 font-mono tracking-tighter">Initial: <span className="text-white">{data[0]}%</span></p>
                    <p className="text-[10px] text-slate-500 font-mono tracking-tighter">Current: <span className="text-cyber-red font-bold">{data[data.length - 1]}%</span></p>
                </div>
                <div className="text-right">
                    <span className="text-xs font-black text-cyber-red uppercase tracking-widest italic">Rapid Decay</span>
                </div>
            </div>
        </div>
    );
};

export default RiskEscalationGraph;
