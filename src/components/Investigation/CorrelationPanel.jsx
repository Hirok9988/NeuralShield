import React from 'react';
import { motion } from 'framer-motion';

const CorrelationPanel = ({ data }) => {
    return (
        <div className="glass rounded-2xl border border-white/10 p-6">
            <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em] mb-6">Cross-Sensor Correlation</h4>

            <div className="space-y-6">
                {data.map((sensor, i) => (
                    <div key={i} className="space-y-2">
                        <div className="flex items-center justify-between text-[10px] font-mono whitespace-nowrap overflow-hidden">
                            <span className="text-slate-300 uppercase tracking-tighter truncate mr-2">{sensor.label}</span>
                            <span className={sensor.percentage > 50 ? 'text-cyber-red' : 'text-cyber-blue'}>
                                {sensor.percentage}% Anomaly
                            </span>
                        </div>

                        <div className="relative h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                            <motion.div
                                initial={{ width: 0 }}
                                animate={{ width: `${sensor.percentage}%` }}
                                transition={{ duration: 1, ease: "easeOut", delay: i * 0.1 }}
                                className={`h-full rounded-full ${sensor.percentage > 50 ? 'bg-cyber-red shadow-neon-red' : 'bg-cyber-blue shadow-neon-blue'}`}
                            />
                        </div>
                    </div>
                ))}
            </div>

            <div className="mt-8 rounded-lg bg-black/20 p-4 border border-white/5">
                <p className="text-[10px] leading-relaxed text-slate-400">
                    <span className="text-amber-500 font-bold">ANALYST NOTE:</span> Vector analysis suggests a coordinated multi-surface penetration attempt. High correlation between Vibration and Network sensors.
                </p>
            </div>
        </div>
    );
};

export default CorrelationPanel;
