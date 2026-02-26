import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    ShieldExclamationIcon,
    ExclamationTriangleIcon,
    InformationCircleIcon,
    ClockIcon,
    ComputerDesktopIcon
} from '@heroicons/react/24/outline';

const severityConfig = {
    critical: { color: 'text-cyber-red', border: 'border-cyber-red/50', bg: 'bg-cyber-red/5', glow: 'shadow-neon-red/10', icon: ShieldExclamationIcon },
    high: { color: 'text-orange-500', border: 'border-orange-500/50', bg: 'bg-orange-500/5', glow: 'shadow-orange-500/10', icon: ExclamationTriangleIcon },
    medium: { color: 'text-amber-500', border: 'border-amber-500/50', bg: 'bg-amber-500/5', glow: 'shadow-amber-500/10', icon: ExclamationTriangleIcon },
    low: { color: 'text-cyber-blue', border: 'border-cyber-blue/50', bg: 'bg-cyber-blue/5', glow: 'shadow-neon-blue/10', icon: InformationCircleIcon },
};

const statusColors = {
    'open': 'text-cyber-red bg-cyber-red/10 border-cyber-red/20',
    'investigating': 'text-amber-500 bg-amber-500/10 border-amber-500/20',
    'resolved': 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20',
};

const IncidentList = ({ incidents, onSelect, activeId }) => {
    return (
        <div className="space-y-4">
            <AnimatePresence mode="popLayout">
                {incidents.map((incident) => {
                    const config = severityConfig[incident.severity.toLowerCase()] || severityConfig.low;
                    const Icon = config.icon;
                    const isActive = activeId === incident.id;

                    return (
                        <motion.div
                            key={incident.id}
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            whileHover={{ x: 8 }}
                            onClick={() => onSelect(incident)}
                            className={`group relative cursor-pointer overflow-hidden rounded-xl border p-5 transition-all duration-300 glass ${isActive ? 'ring-2 ring-cyber-blue/50 bg-[var(--text-primary)]/10' : 'hover:bg-[var(--text-primary)]/5'} ${config.border} ${config.glow}`}
                        >
                            {/* Severity Side Bar */}
                            <div className={`absolute left-0 top-0 bottom-0 w-1 ${config.color.replace('text', 'bg')}`} />

                            <div className="flex items-start justify-between">
                                <div className="space-y-3 flex-1">
                                    <div className="flex items-center gap-3">
                                        <div className={`rounded-lg p-2 ${config.bg} ${config.color}`}>
                                            <Icon className="h-5 w-5" />
                                        </div>
                                        <div>
                                            <h3 className="font-bold text-[var(--text-primary)] uppercase tracking-wider text-sm">{incident.title}</h3>
                                            <p className="text-[10px] font-mono text-[var(--text-secondary)] uppercase tracking-tighter">ID: {incident.id}</p>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="flex items-center gap-2 text-[10px] text-[var(--text-secondary)] opacity-80">
                                            <ComputerDesktopIcon className="h-3.5 w-3.5 text-cyber-blue" />
                                            <span className="font-mono">{incident.device}</span>
                                        </div>
                                        <div className="flex items-center gap-2 text-[10px] text-[var(--text-secondary)] opacity-80">
                                            <ClockIcon className="h-3.5 w-3.5 text-[var(--text-secondary)]" />
                                            <span className="font-mono">{incident.timestamp}</span>
                                        </div>
                                    </div>
                                </div>

                                <div className="flex flex-col items-end gap-3">
                                    <span className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-widest ${statusColors[incident.status.toLowerCase()]}`}>
                                        {incident.status}
                                    </span>
                                    <div className={`text-[10px] font-black uppercase tracking-[0.2em] ${config.color}`}>
                                        {incident.severity}
                                    </div>
                                </div>
                            </div>

                            {/* Action Hint */}
                            <div className="mt-4 flex items-center justify-end overflow-hidden">
                                <motion.span
                                    initial={{ x: 20, opacity: 0 }}
                                    whileHover={{ x: 0, opacity: 1 }}
                                    className="text-[10px] font-bold text-cyber-blue uppercase tracking-widest flex items-center gap-1"
                                >
                                    Analyze Case →
                                </motion.span>
                            </div>
                        </motion.div>
                    );
                })}
            </AnimatePresence>
        </div>
    );
};

export default IncidentList;
