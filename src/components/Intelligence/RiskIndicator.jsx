import React from 'react';
import { motion, useMotionValue, useTransform } from 'framer-motion';

const RiskIndicator = ({ score }) => {
    const x = useMotionValue(0);
    const y = useMotionValue(0);

    const rotateX = useTransform(y, [-100, 100], [10, -10]);
    const rotateY = useTransform(x, [-100, 100], [-10, 10]);

    function handleMouse(event) {
        const rect = event.currentTarget.getBoundingClientRect();
        const width = rect.width;
        const height = rect.height;
        const mouseX = event.clientX - rect.left;
        const mouseY = event.clientY - rect.top;

        x.set(mouseX - width / 2);
        y.set(mouseY - height / 2);
    }

    function handleMouseLeave() {
        x.set(0);
        y.set(0);
    }

    const getRiskLevel = (val) => {
        if (val >= 80) return { label: 'Low', color: 'text-emerald-500', bg: 'bg-emerald-500/10', border: 'border-emerald-500/30' };
        if (val >= 60) return { label: 'Medium', color: 'text-amber-500', bg: 'bg-amber-500/10', border: 'border-amber-500/30' };
        if (val >= 40) return { label: 'High', color: 'text-orange-500', bg: 'bg-orange-500/10', border: 'border-orange-500/30', pulse: true };
        return { label: 'Critical', color: 'text-cyber-red', bg: 'bg-cyber-red/10', border: 'border-cyber-red/30', pulse: true };
    };

    const risk = getRiskLevel(score);

    return (
        <motion.div
            style={{
                rotateX,
                rotateY,
                perspective: 1000
            }}
            onMouseMove={handleMouse}
            onMouseLeave={handleMouseLeave}
            whileHover={{ scale: 1.02 }}
            className={`relative overflow-hidden rounded-2xl border p-6 glass transition-colors duration-500 ${risk.border} ${risk.bg}`}
        >
            <div className="flex items-center justify-between">
                <div>
                    <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Current Risk Profile</p>
                    <motion.h3
                        key={risk.label}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        className={`mt-1 text-3xl font-black uppercase italic ${risk.color}`}
                    >
                        {risk.label}
                    </motion.h3>
                </div>

                {risk.pulse && (
                    <div className="flex h-12 w-12 items-center justify-center">
                        <div className={`absolute h-10 w-10 animate-ping rounded-full opacity-20 ${risk.color.replace('text', 'bg')}`} />
                        <div className={`relative h-4 w-4 rounded-full ${risk.color.replace('text', 'bg')}`} />
                    </div>
                )}
            </div>

            <div className="mt-4 flex gap-2">
                <div className="h-1 flex-1 rounded-full bg-white/5 overflow-hidden">
                    <motion.div
                        className={`h-full ${risk.color.replace('text', 'bg')}`}
                        initial={{ width: 0 }}
                        animate={{ width: `${Math.max(0, 100 - score)}%` }}
                        transition={{ type: "spring", damping: 20 }}
                    />
                </div>
            </div>
            <p className="mt-2 text-[10px] font-mono text-slate-500 uppercase tracking-tighter">
                Threat Vector Analysis: <span className="text-slate-300">Active</span>
            </p>

            <div className="absolute -bottom-4 -right-4 h-20 w-20 rounded-full bg-current opacity-5 blur-2xl" />
        </motion.div>
    );
};

export default RiskIndicator;
