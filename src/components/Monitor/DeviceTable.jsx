import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const RISK_CONFIG = {
    Low: { text: 'text-emerald-400', bg: 'bg-emerald-500/10', border: 'border-emerald-500/30', bar: 'bg-emerald-500' },
    Medium: { text: 'text-amber-400', bg: 'bg-amber-500/10', border: 'border-amber-500/30', bar: 'bg-amber-500' },
    High: { text: 'text-orange-400', bg: 'bg-orange-500/10', border: 'border-orange-500/30', bar: 'bg-orange-500' },
    Critical: { text: 'text-cyber-red', bg: 'bg-cyber-red/10', border: 'border-cyber-red/30', bar: 'bg-cyber-red' },
};

const DOMAIN_CONFIG = {
    physical: { label: 'Physical', color: '#f59e0b' },
    electrical: { label: 'Electrical', color: 'var(--chart-primary)' },
    network: { label: 'Network', color: '#7c3aed' },
    environmental: { label: 'Environmental', color: '#10b981' },
};

const getTrustColor = (score) => {
    if (score >= 70) return 'bg-emerald-500';
    if (score >= 40) return 'bg-amber-500';
    if (score >= 20) return 'bg-orange-500';
    return 'bg-cyber-red';
};

const DeviceTable = ({ devices }) => {
    return (
        <div className="glass rounded-2xl border border-[var(--border-color)] overflow-hidden">
            {/* Table Header */}
            <div className="border-b border-[var(--border-color)] bg-[var(--text-primary)]/5 px-6 py-4 flex items-center gap-3">
                <span className="block h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                <h3 className="text-[10px] font-black uppercase tracking-[0.25em] text-[var(--text-primary)]">
                    Live Device Feed
                </h3>
                <span className="ml-auto text-[9px] font-mono text-[var(--text-secondary)] opacity-60 uppercase tracking-widest">
                    {devices.length} nodes online
                </span>
            </div>

            {/* Scrollable table */}
            <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                    <thead>
                        <tr className="border-b border-[var(--border-color)]/30 text-[9px] uppercase tracking-[0.2em] text-[var(--text-secondary)]">
                            <th className="px-6 py-3">Status</th>
                            <th className="px-6 py-3">Edge Node</th>
                            <th className="px-6 py-3">Domain</th>
                            <th className="px-6 py-3">IP Address</th>
                            <th className="px-6 py-3">Trust Score</th>
                            <th className="px-6 py-3">Risk</th>
                            <th className="px-6 py-3">Last Active</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--border-color)]/30 font-mono">
                        <AnimatePresence>
                            {devices.map((device) => {
                                const risk = RISK_CONFIG[device.riskLevel] || RISK_CONFIG.Low;
                                return (
                                    <motion.tr
                                        key={device.id}
                                        initial={{ opacity: 0, x: -10 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        exit={{ opacity: 0, x: 10 }}
                                        transition={{ duration: 0.3 }}
                                        className="group transition-colors hover:bg-[var(--text-primary)]/[0.03]"
                                    >
                                        {/* Status Dot */}
                                        <td className="px-6 py-4">
                                            <span className={`block h-2.5 w-2.5 rounded-full ${device.status === 'Online'
                                                ? 'bg-emerald-500 shadow-[0_0_6px_rgba(16,185,129,1)] animate-pulse'
                                                : device.status === 'Warning'
                                                    ? 'bg-amber-500 shadow-[0_0_6px_rgba(245,158,11,1)] animate-pulse'
                                                    : 'bg-slate-600'
                                                }`} />
                                        </td>

                                        {/* Edge Node Label + ID + Sensors */}
                                        <td className="px-6 py-3 min-w-[220px]">
                                            <p className="text-[11px] font-black text-[var(--text-primary)] tracking-wide leading-tight">
                                                {device.label ?? device.id}
                                            </p>
                                            <p className="text-[9px] font-mono text-[var(--text-secondary)] opacity-70 mt-0.5">
                                                {device.id}
                                            </p>
                                            {device.sensors && (
                                                <div className="flex flex-wrap gap-1 mt-1.5">
                                                    {device.sensors.map(s => (
                                                        <span
                                                            key={s}
                                                            className="text-[8px] font-mono px-1.5 py-0.5 rounded"
                                                            style={{
                                                                background: 'var(--accent-soft)',
                                                                color: 'var(--text-secondary)',
                                                                border: '1px solid var(--border-color)',
                                                            }}
                                                        >
                                                            {s}
                                                        </span>
                                                    ))}
                                                </div>
                                            )}
                                        </td>

                                        {/* Domain Badge */}
                                        <td className="px-6 py-4">
                                            {device.domain && DOMAIN_CONFIG[device.domain] && (
                                                <span
                                                    className="text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full border"
                                                    style={{
                                                        color: DOMAIN_CONFIG[device.domain].color,
                                                        borderColor: `${DOMAIN_CONFIG[device.domain].color}40`,
                                                        background: `${DOMAIN_CONFIG[device.domain].color}10`,
                                                    }}
                                                >
                                                    {DOMAIN_CONFIG[device.domain].label}
                                                </span>
                                            )}
                                        </td>

                                        {/* IP */}
                                        <td className="px-6 py-4 text-[var(--text-secondary)] opacity-80 text-[11px] font-mono">
                                            {device.ip}
                                        </td>

                                        {/* Trust Score Bar */}
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-3">
                                                <span className={`w-8 text-right font-black text-[11px] ${device.trustScore >= 70 ? 'text-emerald-400' :
                                                    device.trustScore >= 40 ? 'text-amber-400' :
                                                        'text-cyber-red'
                                                    }`}>
                                                    {device.trustScore}
                                                </span>
                                                <div className="flex-1 h-1.5 bg-[var(--text-primary)]/10 rounded-full overflow-hidden w-24">
                                                    <motion.div
                                                        className={`h-full rounded-full ${getTrustColor(device.trustScore)}`}
                                                        animate={{ width: `${device.trustScore}%` }}
                                                        transition={{ duration: 0.6, ease: 'easeOut' }}
                                                    />
                                                </div>
                                            </div>
                                        </td>

                                        {/* Risk Badge */}
                                        <td className="px-6 py-4">
                                            <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[9px] font-black uppercase tracking-widest ${risk.text} ${risk.bg} ${risk.border}`}>
                                                {device.riskLevel === 'Critical' && (
                                                    <span className="h-1.5 w-1.5 rounded-full bg-cyber-red animate-ping" />
                                                )}
                                                {device.riskLevel}
                                            </span>
                                        </td>

                                        {/* Last Activity */}
                                        <td className="px-6 py-4 text-[11px] text-[var(--text-secondary)] opacity-60">
                                            {device.lastActivity}
                                        </td>
                                    </motion.tr>
                                );
                            })}
                        </AnimatePresence>
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default DeviceTable;
