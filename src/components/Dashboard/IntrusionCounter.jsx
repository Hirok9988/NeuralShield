import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ShieldExclamationIcon } from '@heroicons/react/24/outline';
import { useCyberState } from '../../context/CyberStateContext';

const IntrusionCounter = () => {
    const { intrusionCount: count } = useCyberState();
    const [isFlashing, setIsFlashing] = useState(false);

    // Trigger flash animation when count increments
    useEffect(() => {
        setIsFlashing(true);
        const timer = setTimeout(() => setIsFlashing(false), 800);
        return () => clearTimeout(timer);
    }, [count]);

    return (
        <motion.div
            animate={isFlashing ? {
                backgroundColor: 'rgba(255, 0, 60, 0.15)',
                borderColor: 'rgba(255, 0, 60, 0.5)',
                boxShadow: '0 0 30px rgba(255, 0, 60, 0.2)'
            } : {
                backgroundColor: 'transparent',
                borderColor: 'var(--border-color)',
                boxShadow: '0 0 0px rgba(0, 0, 0, 0)'
            }}
            className="relative overflow-hidden rounded-2xl border p-6 transition-colors duration-300"
        >
            <div className="flex items-center justify-between">
                <div>
                    <h3 className="text-[10px] font-bold text-[var(--text-secondary)] opacity-60 uppercase tracking-widest">Intrusion Attempts</h3>
                    <div className="mt-2 flex items-end gap-2">
                        <AnimatePresence mode="popLayout">
                            <motion.span
                                key={count}
                                initial={{ y: 10, opacity: 0 }}
                                animate={{ y: 0, opacity: 1 }}
                                exit={{ y: -10, opacity: 0 }}
                                className="text-4xl font-black text-[var(--text-primary)] tabular-nums"
                            >
                                {count.toLocaleString()}
                            </motion.span>
                        </AnimatePresence>
                        <span className="mb-1 text-[10px] font-bold text-[var(--text-secondary)] uppercase tracking-tighter">Total Detected</span>
                    </div>
                </div>

                <div className={`rounded-xl p-3 transition-colors ${isFlashing ? 'bg-cyber-red/20 text-cyber-red' : 'bg-[var(--text-primary)]/5 text-[var(--text-secondary)]'}`}>
                    <ShieldExclamationIcon className={`h-8 w-8 ${isFlashing ? 'animate-bounce' : ''}`} />
                </div>
            </div>

            {isFlashing && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="mt-4 flex items-center gap-2 text-[10px] font-black text-cyber-red uppercase tracking-widest"
                >
                    <span className="h-2 w-2 rounded-full bg-cyber-red animate-ping" />
                    Unauthorized Access Attempt Intercepted
                </motion.div>
            )}

            {/* Decorative scan line */}
            <div className="absolute inset-0 pointer-events-none opacity-5">
                <div className="h-full w-full bg-gradient-to-b from-transparent via-[var(--text-primary)] to-transparent animate-scan-line" />
            </div>
        </motion.div>
    );
};

export default IntrusionCounter;
