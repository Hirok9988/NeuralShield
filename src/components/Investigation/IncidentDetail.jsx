import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { XMarkIcon, ChevronLeftIcon } from '@heroicons/react/24/outline';
import TimelineView from './TimelineView';
import CorrelationPanel from './CorrelationPanel';
import RiskEscalationGraph from './RiskEscalationGraph';
import ResponseActions from './ResponseActions';

// Status options with semantic accent colors
const STATUS_OPTIONS = [
    { value: 'Open', label: 'Open', dot: '#f59e0b' },
    { value: 'Investigating', label: 'Investigating', dot: 'var(--chart-primary)' },
    { value: 'Resolved', label: 'Resolved', dot: '#10b981' },
];

// Custom theme-safe status dropdown
const StatusDropdown = ({ value, onChange }) => {
    const [open, setOpen] = useState(false);
    const ref = useRef(null);

    // Close on outside click
    useEffect(() => {
        const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
        document.addEventListener('mousedown', handler);
        return () => document.removeEventListener('mousedown', handler);
    }, []);

    const current = STATUS_OPTIONS.find(o => o.value === value) ?? STATUS_OPTIONS[0];

    return (
        <div ref={ref} className="relative" style={{ zIndex: 50 }}>
            {/* Trigger */}
            <button
                onClick={() => setOpen(o => !o)}
                className="flex items-center gap-2 rounded-lg border px-4 py-2 text-xs font-bold uppercase tracking-widest transition-all duration-200"
                style={{
                    background: 'var(--bg-surface)',
                    borderColor: open ? 'var(--accent-border)' : 'var(--border-color)',
                    color: 'var(--text-primary)',
                    boxShadow: open ? 'var(--accent-glow)' : 'none',
                }}
            >
                <span className="h-1.5 w-1.5 rounded-full" style={{ background: current.dot }} />
                {current.label}
                <svg className={`ml-1 h-3 w-3 transition-transform ${open ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                </svg>
            </button>

            {/* Menu */}
            {open && (
                <div
                    className="absolute right-0 mt-1.5 w-44 rounded-xl border overflow-hidden"
                    style={{
                        background: 'var(--bg-surface)',
                        borderColor: 'var(--border-color)',
                        boxShadow: '0 8px 32px rgba(0,0,0,0.18)',
                        zIndex: 50,
                        backdropFilter: 'blur(16px)',
                    }}
                >
                    {STATUS_OPTIONS.map(opt => {
                        const isActive = opt.value === value;
                        return (
                            <button
                                key={opt.value}
                                onClick={() => { onChange(opt.value); setOpen(false); }}
                                className="w-full flex items-center gap-2.5 px-4 py-2.5 text-xs font-bold uppercase tracking-widest text-left transition-colors duration-150"
                                style={{
                                    color: isActive ? opt.dot : 'var(--text-primary)',
                                    background: isActive ? 'var(--accent-soft)' : 'transparent',
                                }}
                                onMouseEnter={e => { if (!isActive) e.currentTarget.style.background = 'var(--accent-soft)'; }}
                                onMouseLeave={e => { if (!isActive) e.currentTarget.style.background = 'transparent'; }}
                            >
                                <span className="h-1.5 w-1.5 rounded-full shrink-0" style={{ background: opt.dot }} />
                                {opt.label}
                                {isActive && (
                                    <svg className="ml-auto h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                                    </svg>
                                )}
                            </button>
                        );
                    })}
                </div>
            )}
        </div>
    );
};

const IncidentDetail = ({ incident, onBack, onStatusChange, onActionTrigger }) => {
    if (!incident) return null;

    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="space-y-8"
        >
            {/* Detail Header */}
            <div className="flex items-center justify-between">
                <button
                    onClick={onBack}
                    className="flex items-center gap-2 text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors group"
                >
                    <ChevronLeftIcon className="h-5 w-5 transition-transform group-hover:-translate-x-1" />
                    <span className="text-xs font-bold uppercase tracking-widest">Return to List</span>
                </button>

                <div className="flex items-center gap-4">
                    <StatusDropdown
                        value={incident.status}
                        onChange={(val) => onStatusChange(incident.id, val)}
                    />
                </div>
            </div>

            <div className="flex flex-col lg:flex-row gap-8">
                {/* Case Info Banner */}
                <div className="flex-1 glass rounded-2xl border border-[var(--border-color)] p-8 relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-8 opacity-5">
                        <h2 className="text-8xl font-black italic">CASE-{incident.id.split('-')[1]}</h2>
                    </div>

                    <div className="relative z-10">
                        <div className="flex items-center gap-4 mb-4">
                            <span className={`h-2 w-2 rounded-full animate-pulse ${incident.severity === 'Critical' ? 'bg-cyber-red' : 'bg-cyber-blue'}`} />
                            <h2 className="text-4xl font-black text-[var(--text-primary)] uppercase italic tracking-tighter">
                                {incident.title}
                            </h2>
                        </div>

                        <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 pt-6 border-t border-[var(--border-color)]/30">
                            <div>
                                <p className="text-[10px] text-[var(--text-secondary)] opacity-60 uppercase tracking-widest font-bold">Affected Identity</p>
                                <p className="text-sm text-[var(--text-primary)] font-mono mt-1">{incident.device}</p>
                            </div>
                            <div>
                                <p className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">Severity Matrix</p>
                                <p className={`text-sm font-black mt-1 uppercase italic ${incident.severity === 'Critical' ? 'text-cyber-red' : 'text-cyber-blue'}`}>
                                    {incident.severity}
                                </p>
                            </div>
                            <div>
                                <p className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">Initial Detection</p>
                                <p className="text-sm text-white font-mono mt-1">{incident.timestamp}</p>
                            </div>
                            <div>
                                <p className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">Status Phase</p>
                                <p className="text-sm text-emerald-500 font-black mt-1 uppercase italic tracking-widest">{incident.status}</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
                {/* Timeline (Left) */}
                <div className="lg:col-span-4 space-y-6">
                    <h4 className="text-[10px] font-bold text-slate-100 uppercase tracking-[0.2em] px-2 flex items-center justify-between">
                        Sequence of Events
                        <span className="text-[8px] text-slate-500 font-mono tracking-tighter italic">Live Reconstruction</span>
                    </h4>
                    <TimelineView events={incident.details.events} />
                </div>

                {/* Analytics (Center) */}
                <div className="lg:col-span-4 space-y-8">
                    <CorrelationPanel data={incident.details.correlation} />
                    <div className="h-[250px]">
                        <RiskEscalationGraph data={incident.details.history} />
                    </div>
                </div>

                {/* Actions (Right) */}
                <div className="lg:col-span-4">
                    <ResponseActions
                        status={incident.status}
                        onAction={(actionId) => onActionTrigger(incident, actionId)}
                    />
                </div>
            </div>
        </motion.div>
    );
};

export default IncidentDetail;
