import React, { useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { useCyberState } from '../../context/CyberStateContext';
import { useNotifications } from '../../context/NotificationContext';
import DeviceControlCard from '../../components/Management/DeviceControlCard';
import PolicyRuleBuilder from '../../components/Management/PolicyRuleBuilder';
import DriftDetection from '../../components/Management/DriftDetection';
import useAuditLog from '../../hooks/useAuditLog';
import { ShieldExclamationIcon, ArrowPathIcon } from '@heroicons/react/24/outline';

// ── Seed device definitions ──────────────────────────────────────────────────
const DEVICE_SEEDS = [
    { name: 'Edge Router Alpha', id: 'NODE-001', ip: '192.168.1.10', type: 'Router', trustScore: 82, riskLevel: 'Low' },
    { name: 'Camera Unit East', id: 'NODE-003', ip: '10.0.0.45', type: 'Camera', trustScore: 22, riskLevel: 'Critical' },
    { name: 'Auth Gateway', id: 'NODE-004', ip: '10.0.0.57', type: 'Auth', trustScore: 61, riskLevel: 'Medium' },
    { name: 'SCADA Controller', id: 'NODE-007', ip: '192.168.2.4', type: 'SCADA', trustScore: 14, riskLevel: 'Critical' },
    { name: 'IoT Sensor Grid', id: 'NODE-002', ip: '192.168.1.22', type: 'IoT', trustScore: 47, riskLevel: 'Medium' },
    { name: 'Data Vault Node', id: 'NODE-005', ip: '172.16.0.8', type: 'Storage', trustScore: 75, riskLevel: 'Low' },
    { name: 'Perimeter Switch', id: 'NODE-008', ip: '192.168.2.99', type: 'Switch', trustScore: 33, riskLevel: 'High' },
    { name: 'Control Node', id: 'NODE-006', ip: '172.16.0.19', type: 'Controller', trustScore: 59, riskLevel: 'Medium' },
];

const getLogs = (id) => [
    `[13:02:11] ${id} – Auth attempt from 203.0.113.7 blocked`,
    `[13:02:45] ${id} – Trust score updated: 22 (−8 drift)`,
    `[13:03:01] ${id} – Anomalous outbound packet detected, size: 64KB`,
    `[13:03:12] ${id} – Policy engine queried rule set`,
    `[13:04:00] ${id} – Missed heartbeat. Retry 1/3`,
];

// ── Main Page ─────────────────────────────────────────────────────────────────
const DeviceManagement = () => {
    const { trustScore } = useCyberState();
    const { addNotification } = useNotifications();
    const { logAction } = useAuditLog();          // ← audit trail hook

    const [devices, setDevices] = useState(() =>
        DEVICE_SEEDS.map(d => ({ ...d, state: 'normal' }))
    );
    const [logModal, setLogModal] = useState(null); // { deviceId, logs }

    const handleAction = useCallback((deviceId, action) => {
        if (action === 'logs') {
            setLogModal({ deviceId, logs: getLogs(deviceId) });
            return;
        }

        setDevices(prev => prev.map(d => {
            if (d.id !== deviceId) return d;

            if (action === 'quarantine') {
                addNotification({ type: 'critical', title: 'DEVICE QUARANTINED', description: `${d.name} (${d.id}) has been isolated from all network segments.` });
                logAction('Quarantine', d.name);  // ← audit entry
                return { ...d, state: 'quarantined', trustScore: d.trustScore };
            }
            if (action === 'block') {
                addNotification({ type: 'critical', title: 'NETWORK BLOCKED', description: `All traffic for ${d.name} has been terminated at the perimeter.` });
                // Block does not change trust — no audit log needed beyond notification
                return { ...d, state: 'blocked' };
            }
            if (action === 'reset') {
                addNotification({ type: 'info', title: 'TRUST RESET', description: `Trust score for ${d.name} has been reset to baseline (50).` });
                logAction('Reset Trust', d.name); // ← audit entry
                setTimeout(() => {
                    setDevices(prev2 => prev2.map(d2 =>
                        d2.id === deviceId ? { ...d2, state: 'normal', trustScore: 50, riskLevel: 'Medium' } : d2
                    ));
                }, 2000);
                return { ...d, state: 'restored', trustScore: 50, riskLevel: 'Medium' };
            }
            return d;
        }));
    }, [addNotification, logAction]);

    const driftPercent = Math.round(
        (devices.filter(d => d.riskLevel === 'Critical' || d.riskLevel === 'High').length / devices.length) * 100
    );

    return (
        <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
            className="space-y-8"
        >
            {/* Page Header */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div>
                    <div className="flex items-center gap-3 mb-1">
                        <ShieldExclamationIcon className="h-5 w-5" style={{ color: 'var(--highlight-accent)' }} />
                        <h1 className="text-3xl font-black tracking-tight text-[var(--text-primary)] uppercase italic">
                            Device <span style={{ color: 'var(--highlight-accent)' }}>Management</span>
                        </h1>
                    </div>
                    <p className="text-[var(--text-secondary)] font-mono text-sm max-w-xl">
                        SOC control plane — quarantine, block, remediate, and enforce policy across all edge nodes.
                    </p>
                </div>

                <div className="flex items-center gap-2 glass border border-[var(--border-color)] rounded-xl px-4 py-2.5">
                    <ArrowPathIcon className="h-3.5 w-3.5 text-emerald-500 animate-spin" style={{ animationDuration: '3s' }} />
                    <span className="text-[10px] font-mono uppercase tracking-widest text-emerald-500">SOC Active · Global Trust {trustScore}</span>
                </div>
            </div>

            {/* === DEVICE CONTROL GRID === */}
            <section>
                <h2 className="text-[10px] font-black uppercase tracking-[0.25em] text-[var(--text-secondary)] mb-4 flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-cyber-blue" />
                    Device Control Grid
                </h2>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    {devices.map(device => (
                        <DeviceControlCard
                            key={device.id}
                            device={device}
                            onAction={handleAction}
                        />
                    ))}
                </div>
            </section>

            {/* === POLICY RULE BUILDER === */}
            <section>
                <h2 className="text-[10px] font-black uppercase tracking-[0.25em] text-[var(--text-secondary)] mb-4 flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
                    Policy Management
                </h2>
                <PolicyRuleBuilder />
            </section>

            {/* === DRIFT DETECTION === */}
            <section>
                <h2 className="text-[10px] font-black uppercase tracking-[0.25em] text-slate-500 mb-4 flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-cyber-red" />
                    Drift Detection
                </h2>
                <DriftDetection driftPercent={driftPercent} />
            </section>

            {/* === LOG VIEWER MODAL === */}
            {logModal && (
                <div className="fixed inset-0 z-[200] flex items-center justify-center">
                    <div className="absolute inset-0 bg-black/70 backdrop-blur-md" onClick={() => setLogModal(null)} />
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.9 }}
                        className="relative z-10 w-full max-w-lg mx-4 glass rounded-2xl border border-[var(--border-color)] overflow-hidden shadow-2xl"
                    >
                        <div className="border-b border-[var(--border-color)] bg-[var(--text-primary)]/5 px-6 py-4 flex items-center justify-between">
                            <h3 className="text-[10px] font-black uppercase tracking-widest text-[var(--text-primary)]">
                                Log Stream — {logModal.deviceId}
                            </h3>
                            <button
                                onClick={() => setLogModal(null)}
                                className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] text-xs font-bold px-2 transition-colors"
                            >
                                ✕
                            </button>
                        </div>
                        <div className="p-6 space-y-2 font-mono text-[11px] bg-black/30">
                            {logModal.logs.map((log, i) => (
                                <motion.p
                                    key={i}
                                    initial={{ opacity: 0, x: -10 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: i * 0.07 }}
                                    className={i % 2 === 0 ? 'text-cyber-red' : 'text-[var(--text-primary)] opacity-80'}
                                >
                                    {log}
                                </motion.p>
                            ))}
                        </div>
                    </motion.div>
                </div>
            )}
        </motion.div>
    );
};

export default DeviceManagement;
