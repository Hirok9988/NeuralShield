import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { XMarkIcon, BoltIcon } from '@heroicons/react/24/outline';

const SEVERITY_CONFIG = {
    critical: { label: 'Critical', textColor: 'text-cyber-red', bg: 'bg-cyber-red/10', border: 'border-cyber-red/30', pulse: true },
    high: { label: 'High', textColor: 'text-orange-400', bg: 'bg-orange-500/10', border: 'border-orange-500/30', pulse: false },
    medium: { label: 'Medium', textColor: 'text-amber-400', bg: 'bg-amber-500/10', border: 'border-amber-500/30', pulse: false },
    low: { label: 'Low', textColor: 'text-emerald-400', bg: 'bg-emerald-500/10', border: 'border-emerald-500/30', pulse: false },
};

const AlertsPanel = ({ isOpen, onClose, alerts }) => {
    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm"
                        onClick={onClose}
                    />

                    {/* Panel */}
                    <motion.div
                        initial={{ x: '100%' }}
                        animate={{ x: 0 }}
                        exit={{ x: '100%' }}
                        transition={{ type: 'spring', damping: 28, stiffness: 260 }}
                        className="fixed right-0 top-0 bottom-0 z-50 w-full max-w-md glass border-l border-[var(--border-color)] flex flex-col"
                    >
                        {/* Panel Header */}
                        <div className="flex items-center justify-between border-b border-[var(--border-color)] bg-[var(--text-primary)]/5 px-6 py-5">
                            <div className="flex items-center gap-3">
                                <BoltIcon className="h-5 w-5 text-cyber-red animate-pulse" />
                                <h2 className="text-sm font-black uppercase tracking-widest text-[var(--text-primary)]">
                                    Threat Alerts
                                </h2>
                                <span className="rounded-full bg-cyber-red/20 px-2.5 py-0.5 text-[10px] font-black text-cyber-red border border-cyber-red/30">
                                    {alerts.length}
                                </span>
                            </div>
                            <button
                                onClick={onClose}
                                className="rounded-lg p-1.5 text-[var(--text-secondary)] hover:bg-[var(--text-primary)]/10 hover:text-[var(--text-primary)] transition-all"
                            >
                                <XMarkIcon className="h-5 w-5" />
                            </button>
                        </div>

                        {/* Alert List */}
                        <div className="flex-1 overflow-y-auto p-4 space-y-3 custom-scrollbar">
                            <AnimatePresence initial={false}>
                                {alerts.length === 0 ? (
                                    <motion.div
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        className="flex h-full items-center justify-center text-[var(--text-secondary)] opacity-60 font-mono text-xs uppercase tracking-widest text-center"
                                    >
                                        No active alerts.<br />System nominal.
                                    </motion.div>
                                ) : (
                                    alerts.map((alert) => {
                                        const sev = SEVERITY_CONFIG[alert.severity] || SEVERITY_CONFIG.medium;
                                        return (
                                            <motion.div
                                                key={alert.id}
                                                initial={{ opacity: 0, x: 30 }}
                                                animate={{ opacity: 1, x: 0 }}
                                                exit={{ opacity: 0, x: 30 }}
                                                className={`relative overflow-hidden rounded-xl border p-4 transition-all duration-300 ${sev.bg} ${sev.border} ${sev.pulse ? 'shadow-[0_0_20px_rgba(255,0,60,0.15)]' : ''}`}
                                            >
                                                {/* Glow strip for critical */}
                                                {sev.pulse && (
                                                    <div className="absolute left-0 top-0 bottom-0 w-1 bg-cyber-red rounded-l-xl animate-pulse" />
                                                )}

                                                <div className="flex items-start justify-between gap-2 pl-2">
                                                    <div className="flex-1 min-w-0">
                                                        {/* Threat Type */}
                                                        <p className={`text-xs font-black uppercase tracking-wide ${sev.textColor}`}>
                                                            {alert.threatType}
                                                        </p>
                                                        {/* Device ID */}
                                                        <p className="mt-0.5 text-[11px] font-mono text-[var(--text-primary)]">
                                                            {alert.deviceId}
                                                        </p>
                                                        {/* Timestamp */}
                                                        <p className="mt-2 text-[10px] font-mono text-[var(--text-secondary)] opacity-60">
                                                            {alert.timestamp}
                                                        </p>
                                                    </div>

                                                    {/* Severity Badge */}
                                                    <span className={`shrink-0 rounded-full border px-2 py-0.5 text-[9px] font-black uppercase tracking-wider ${sev.textColor} ${sev.bg} ${sev.border}`}>
                                                        {sev.label}
                                                    </span>
                                                </div>
                                            </motion.div>
                                        );
                                    })
                                )}
                            </AnimatePresence>
                        </div>

                        {/* Panel Footer */}
                        <div className="border-t border-[var(--border-color)] px-6 py-4">
                            <p className="text-[10px] font-mono uppercase tracking-widest text-[var(--text-secondary)] opacity-60 text-center">
                                Auto-refreshing every 5s
                                <span className="ml-2 inline-block h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse align-middle" />
                            </p>
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
};

export default AlertsPanel;
