import React from 'react';
import { motion } from 'framer-motion';
import { ArrowsRightLeftIcon } from '@heroicons/react/24/outline';
import { useCyberState } from '../../context/CyberStateContext';

const PacketMonitor = () => {
    const { networkStats } = useCyberState();
    const { inbound, outbound } = networkStats;

    return (
        <div className="glass rounded-2xl border border-[var(--border-color)] p-6">
            <div className="flex items-center gap-2 mb-6">
                <ArrowsRightLeftIcon className="h-4 w-4 text-cyber-blue" />
                <h3 className="text-[10px] font-bold text-[var(--text-primary)] uppercase tracking-widest">Packet Flow Monitor</h3>
            </div>

            <div className="space-y-6">
                {/* Inbound */}
                <div className="space-y-2">
                    <div className="flex justify-between text-[10px] font-mono tracking-tighter">
                        <span className="text-emerald-500 uppercase">Input Stream</span>
                        <span className="text-[var(--text-primary)]">{inbound} req/s</span>
                    </div>
                    <div className="h-2 w-full bg-[var(--text-primary)]/5 rounded-full overflow-hidden">
                        <motion.div
                            animate={{ width: `${inbound}%` }}
                            className="h-full bg-gradient-to-r from-emerald-500/50 to-emerald-500"
                        />
                    </div>
                </div>

                {/* Outbound */}
                <div className="space-y-2">
                    <div className="flex justify-between text-[10px] font-mono tracking-tighter">
                        <span className="text-cyber-blue uppercase">Output Stream</span>
                        <span className="text-[var(--text-primary)]">{outbound} req/s</span>
                    </div>
                    <div className="h-2 w-full bg-[var(--text-primary)]/5 rounded-full overflow-hidden">
                        <motion.div
                            animate={{ width: `${outbound}%` }}
                            className="h-full bg-gradient-to-r from-cyber-blue/50 to-cyber-blue"
                        />
                    </div>
                </div>
            </div>

            <div className="mt-6 pt-4 border-t border-[var(--border-color)]/30 flex justify-between">
                <div className="text-center">
                    <p className="text-[10px] text-[var(--text-secondary)] opacity-60 font-mono uppercase">Loss Rate</p>
                    <p className="text-xs font-bold text-[var(--text-primary)] uppercase italic">0.00%</p>
                </div>
                <div className="text-center">
                    <p className="text-[10px] text-[var(--text-secondary)] opacity-60 font-mono uppercase">Latency</p>
                    <p className="text-xs font-bold text-emerald-500 uppercase italic">12ms</p>
                </div>
                <div className="text-center">
                    <p className="text-[10px] text-[var(--text-secondary)] opacity-60 font-mono uppercase">Jitter</p>
                    <p className="text-xs font-bold text-amber-500 uppercase italic">2ms</p>
                </div>
            </div>
        </div>
    );
};

export default PacketMonitor;
