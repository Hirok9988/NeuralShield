import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { XMarkIcon, CpuChipIcon } from '@heroicons/react/24/outline';

// ── Edge node data ─────────────────────────────────────────────────────────────
const DEVICES = [
    {
        id: 'EN-PG-01',
        label: 'Edge Node – Perimeter Gate',
        score: 94,
        status: 'Active',
        updated: '2m ago',
        domain: 'Physical',
        ip: '192.168.1.10',
        sensors: [
            { name: 'PIR Motion Sensor', value: '0.08', unit: 'anomaly', ok: true },
            { name: 'Reed Switch', value: '0.03', unit: 'anomaly', ok: true },
            { name: 'Vibration Sensor', value: '0.05', unit: 'anomaly', ok: true },
        ],
    },
    {
        id: 'EN-SR-02',
        label: 'Edge Node – Server Rack',
        score: 82,
        status: 'Active',
        updated: '5m ago',
        domain: 'Electrical',
        ip: '192.168.1.22',
        sensors: [
            { name: 'Current Sensor', value: '0.14', unit: 'drift', ok: true },
            { name: 'Temperature Sensor', value: '0.18', unit: 'drift', ok: true },
            { name: 'Sound Sensor', value: '0.09', unit: 'anomaly', ok: true },
        ],
    },
    {
        id: 'EN-NR-03',
        label: 'Edge Node – Network Gateway',
        score: 34,
        status: 'Compromised',
        updated: '12s ago',
        domain: 'Network',
        ip: '10.0.0.45',
        sensors: [
            { name: 'Packet Monitor', value: '0.72', unit: 'anomaly', ok: false },
            { name: 'Latency Monitor', value: '0.61', unit: 'ms', ok: false },
            { name: 'Login Attempt Monitor', value: '0.88', unit: 'anomaly', ok: false },
        ],
    },
    {
        id: 'EN-CP-04',
        label: 'Edge Node – Control Panel',
        score: 68,
        status: 'Warning',
        updated: '1h ago',
        domain: 'Physical',
        ip: '10.0.0.57',
        sensors: [
            { name: 'Tamper Alert', value: '0.41', unit: 'anomaly', ok: false },
            { name: 'IR Beam Sensor', value: '0.22', unit: 'anomaly', ok: true },
            { name: 'RFID Reader', value: '0.15', unit: 'anomaly', ok: true },
        ],
    },
    {
        id: 'EN-DV-05',
        label: 'Edge Node – Data Vault',
        score: 91,
        status: 'Active',
        updated: '8m ago',
        domain: 'Network',
        ip: '192.168.2.99',
        sensors: [
            { name: 'Modbus Monitor', value: '0.06', unit: 'anomaly', ok: true },
            { name: 'Command Logger', value: '0.04', unit: 'anomaly', ok: true },
            { name: 'Intrusion Detector', value: '0.07', unit: 'anomaly', ok: true },
        ],
    },
];

// ── Sensor Detail Panel ───────────────────────────────────────────────────────
const SensorPanel = ({ device, onClose }) => (
    <motion.div
        initial={{ opacity: 0, x: 32 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: 32 }}
        transition={{ duration: 0.25, ease: 'easeOut' }}
        className="absolute inset-y-0 right-0 w-72 z-20 rounded-r-2xl border-l overflow-hidden flex flex-col"
        style={{
            background: 'var(--bg-surface)',
            borderColor: 'var(--border-color)',
            backdropFilter: 'blur(20px)',
        }}
    >
        {/* Header */}
        <div
            className="flex items-start justify-between gap-3 px-5 py-4 border-b"
            style={{ background: 'var(--accent-soft)', borderColor: 'var(--border-color)' }}
        >
            <div>
                <p className="text-[9px] font-mono text-[var(--text-secondary)] uppercase tracking-[0.18em]">
                    {device.id} · {device.domain}
                </p>
                <p className="text-[11px] font-black text-[var(--text-primary)] mt-0.5 leading-tight">
                    {device.label}
                </p>
                <p className="text-[9px] font-mono text-[var(--text-secondary)] opacity-70 mt-0.5">{device.ip}</p>
            </div>
            <button
                onClick={onClose}
                className="mt-0.5 rounded-lg p-1 transition-colors hover:bg-[var(--text-primary)]/10"
            >
                <XMarkIcon className="h-4 w-4 text-[var(--text-secondary)]" />
            </button>
        </div>

        {/* Sensor rows */}
        <div className="flex-1 overflow-y-auto divide-y" style={{ divideColor: 'var(--border-color)' }}>
            {device.sensors.map((s, i) => (
                <div key={i} className="px-5 py-3.5">
                    <div className="flex items-center justify-between mb-1.5">
                        <span className="text-[10px] font-semibold text-[var(--text-primary)]">{s.name}</span>
                        <span
                            className="text-[10px] font-black tabular-nums"
                            style={{ color: s.ok ? '#10b981' : '#ff003c' }}
                        >
                            {s.value}
                            <span className="text-[8px] font-normal ml-0.5 opacity-70">{s.unit}</span>
                        </span>
                    </div>
                    <div className="h-1 w-full rounded-full overflow-hidden" style={{ background: 'var(--accent-soft)' }}>
                        <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${Math.round(parseFloat(s.value) * 100)}%` }}
                            transition={{ delay: i * 0.08, duration: 0.5, ease: 'easeOut' }}
                            className="h-full rounded-full"
                            style={{ background: s.ok ? '#10b981' : '#ff003c' }}
                        />
                    </div>
                </div>
            ))}
        </div>

        {/* Footer */}
        <div
            className="px-5 py-3 border-t flex items-center gap-2"
            style={{ borderColor: 'var(--border-color)', background: 'var(--accent-soft)' }}
        >
            <CpuChipIcon className="h-3.5 w-3.5" style={{ color: 'var(--highlight-accent)' }} />
            <span className="text-[9px] font-mono uppercase tracking-widest text-[var(--text-secondary)]">
                Last sync · {device.updated}
            </span>
        </div>
    </motion.div>
);

// ── Main Component ─────────────────────────────────────────────────────────────
const TrustRankingTable = () => {
    const [selected, setSelected] = useState(null);

    const toggle = (device) =>
        setSelected(prev => (prev?.id === device.id ? null : device));

    return (
        <div className="glass overflow-hidden rounded-2xl border border-[var(--border-color)] relative">
            <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="border-b border-[var(--border-color)] uppercase font-mono text-[10px] tracking-widest text-[var(--text-secondary)]"
                            style={{ background: 'var(--accent-soft)' }}>
                            <th className="px-6 py-4 font-bold">Edge Node</th>
                            <th className="px-6 py-4 font-bold">Trust Score</th>
                            <th className="px-6 py-4 font-bold">Status</th>
                            <th className="px-6 py-4 font-bold">Last Synchronized</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--border-color)]">
                        {DEVICES.map((device, i) => {
                            const isActive = selected?.id === device.id;
                            return (
                                <motion.tr
                                    key={device.id}
                                    initial={{ opacity: 0, x: -8 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: i * 0.05, duration: 0.3 }}
                                    onClick={() => toggle(device)}
                                    className="group cursor-pointer transition-all duration-200"
                                    style={{
                                        background: isActive ? 'var(--accent-soft)' : 'transparent',
                                    }}
                                    onMouseEnter={e => { if (!isActive) e.currentTarget.style.background = 'var(--accent-soft)'; }}
                                    onMouseLeave={e => { if (!isActive) e.currentTarget.style.background = 'transparent'; }}
                                >
                                    {/* Edge Node Label + ID */}
                                    <td className="px-6 py-4">
                                        <p
                                            className="text-sm font-black transition-colors"
                                            style={{ color: isActive ? 'var(--highlight-accent)' : 'var(--text-primary)' }}
                                        >
                                            {device.label}
                                        </p>
                                        <p className="text-[9px] font-mono text-[var(--text-secondary)] opacity-60 mt-0.5">
                                            {device.id} · {device.ip}
                                        </p>
                                    </td>

                                    {/* Trust Score bar */}
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-3">
                                            <span className={`font-bold uppercase tabular-nums text-sm ${device.score > 70 ? 'text-emerald-400' : device.score > 40 ? 'text-amber-400' : 'text-cyber-red'}`}>
                                                {device.score}
                                            </span>
                                            <div className="h-1 w-16 rounded-full overflow-hidden" style={{ background: 'var(--accent-soft)' }}>
                                                <motion.div
                                                    animate={{ width: `${device.score}%` }}
                                                    transition={{ duration: 0.6, ease: 'easeOut' }}
                                                    className={`h-full ${device.score > 70 ? 'bg-emerald-500' : device.score > 40 ? 'bg-amber-500' : 'bg-cyber-red'}`}
                                                />
                                            </div>
                                        </div>
                                    </td>

                                    {/* Status badge */}
                                    <td className="px-6 py-4">
                                        <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-widest border ${device.status === 'Active'
                                                ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-500'
                                                : device.status === 'Warning'
                                                    ? 'border-amber-500/30 bg-amber-500/10 text-amber-500'
                                                    : 'border-cyber-red/30 bg-cyber-red/10 text-cyber-red shadow-[0_0_10px_rgba(255,0,60,0.2)]'
                                            }`}>
                                            {device.status === 'Compromised' && (
                                                <span className="mr-1 h-1.5 w-1.5 rounded-full bg-cyber-red animate-ping" />
                                            )}
                                            {device.status}
                                        </span>
                                    </td>

                                    {/* Last sync + expand hint */}
                                    <td className="px-6 py-4">
                                        <div className="flex items-center justify-between">
                                            <span className="text-xs text-[var(--text-secondary)] font-mono italic">
                                                {device.updated}
                                            </span>
                                            <span
                                                className="text-[9px] font-black uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-opacity"
                                                style={{ color: 'var(--highlight-accent)' }}
                                            >
                                                {isActive ? 'Close ×' : 'Details →'}
                                            </span>
                                        </div>
                                    </td>
                                </motion.tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>

            {/* Sensor Detail Side Panel */}
            <AnimatePresence>
                {selected && (
                    <SensorPanel device={selected} onClose={() => setSelected(null)} />
                )}
            </AnimatePresence>
        </div>
    );
};

export default TrustRankingTable;
