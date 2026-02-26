import React from 'react';
import { motion } from 'framer-motion';

const TrustBar = ({ label, percentage, color = "bg-cyber-blue" }) => {
    return (
        <div className="space-y-2">
            <div className="flex justify-between items-center px-1">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{label}</span>
                <span className="text-[10px] font-mono text-white tabular-nums">{percentage}%</span>
            </div>

            <div className="relative h-2 w-full overflow-hidden rounded-full bg-white/5">
                {/* Fill */}
                <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${percentage}%` }}
                    transition={{ duration: 1, ease: "easeOut" }}
                    className={`h-full ${color} relative`}
                >
                    {/* Neon Glow */}
                    <div className={`absolute inset-0 blur-sm opacity-50 ${color}`} />
                </motion.div>
            </div>
        </div>
    );
};

export default TrustBar;
