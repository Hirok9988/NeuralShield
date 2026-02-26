import React, { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CommandLineIcon } from '@heroicons/react/24/outline';
import { useCyberState } from '../../context/CyberStateContext';

const LiveLogStream = () => {
    const { logs } = useCyberState();
    const scrollRef = useRef(null);

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [logs]);

    return (
        <div className="glass flex flex-col rounded-2xl border border-white/10 overflow-hidden h-full">
            <div className="flex items-center gap-2 border-b border-white/10 bg-white/5 px-4 py-3">
                <CommandLineIcon className="h-4 w-4 text-cyber-blue" />
                <h3 className="text-[10px] font-bold text-slate-100 uppercase tracking-widest">Live Security Log</h3>
                <div className="ml-auto flex items-center gap-2">
                    <span className="block h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    <span className="text-[8px] font-mono text-slate-500">LISTENING</span>
                </div>
            </div>

            <div
                ref={scrollRef}
                className="flex-1 overflow-y-auto p-4 font-mono text-[10px] space-y-1 custom-scrollbar"
            >
                <AnimatePresence initial={false}>
                    {logs.map((log) => (
                        <motion.div
                            key={log.id}
                            initial={{ opacity: 0, x: -5 }}
                            animate={{ opacity: 1, x: 0 }}
                            className="flex gap-4"
                        >
                            <span className="text-slate-600 shrink-0">[{log.time}]</span>
                            <span className={log.type === 'event' ? 'text-cyber-red break-all' : 'text-emerald-500/80 break-all'}>
                                {log.text}
                            </span>
                        </motion.div>
                    ))}
                </AnimatePresence>
            </div>

            <div className="bg-black/40 px-4 py-2 border-t border-white/5">
                <p className="text-[10px] text-slate-600 uppercase tracking-widest text-right">UTF-8 Encrypted Channel</p>
            </div>
        </div>
    );
};

export default LiveLogStream;
