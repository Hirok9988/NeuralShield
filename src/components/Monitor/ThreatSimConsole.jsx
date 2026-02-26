import React, { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    BeakerIcon,
    ChevronDownIcon,
    SignalIcon,
    LockClosedIcon,
    BoltIcon,
    CheckCircleIcon,
} from '@heroicons/react/24/outline';
import { useCyberState } from '../../context/CyberStateContext';

// ── Log entry helper ───────────────────────────────────────────────────────────
const ts = () => new Date().toLocaleTimeString([], { hour12: false });

// ── Simulation definitions ─────────────────────────────────────────────────────
const SIMULATIONS = [
    {
        key: 'portScan',
        label: 'Simulate Port Scan',
        icon: SignalIcon,
        severity: 'medium',
        severityColor: '#f59e0b',
        description: '↑ Network Anomaly +0.25 · Wn escalates if >0.6',
    },
    {
        key: 'physicalBreach',
        label: 'Simulate Physical Breach',
        icon: LockClosedIcon,
        severity: 'critical',
        severityColor: '#ff003c',
        description: '↑ Physical Intrusion +0.40 · Wp escalates · Incident generated',
    },
    {
        key: 'powerAnomaly',
        label: 'Simulate Power Anomaly',
        icon: BoltIcon,
        severity: 'high',
        severityColor: '#f97316',
        description: '↑ Electrical Drift +0.22 · Trust decays via formula',
    },
];

// ── Component ──────────────────────────────────────────────────────────────────
const ThreatSimConsole = () => {
    const { domainScores, updateDomainScore, triggerIncident } = useCyberState();

    const [isOpen, setIsOpen] = useState(false);
    const [log, setLog] = useState([]);
    const [cooldowns, setCooldowns] = useState({});

    const pushLog = useCallback((text, color) => {
        setLog(prev => [{ id: Date.now(), text, color, time: ts() }, ...prev].slice(0, 8));
    }, []);

    const setCooldown = useCallback((key, ms = 3000) => {
        setCooldowns(prev => ({ ...prev, [key]: true }));
        setTimeout(() => setCooldowns(prev => ({ ...prev, [key]: false })), ms);
    }, []);

    // ── Handler map (directly mutates domain scores) ────────────────────────
    const handlers = {
        portScan: () => {
            updateDomainScore('network', (domainScores.network ?? 0) + 0.25);
            pushLog('PORT SCAN: Anomalous sweep from 10.0.0.∗ — Network Anomaly elevated. Trust decaying.', '#f59e0b');
            setCooldown('portScan');
        },
        physicalBreach: () => {
            updateDomainScore('physical', (domainScores.physical ?? 0) + 0.40);
            triggerIncident('Physical Perimeter Breach', `SECTOR-GATE-0${Math.floor(Math.random() * 4) + 1}`);
            pushLog('PHYSICAL BREACH: Perimeter sensor triggered — Physical score spiked. Incident case opened.', '#ff003c');
            setCooldown('physicalBreach', 5000);
        },
        powerAnomaly: () => {
            updateDomainScore('electrical', (domainScores.electrical ?? 0) + 0.22);
            pushLog('POWER ANOMALY: Electrical drift on PDU-B — Electrical Drift elevated. Trust decaying.', '#f97316');
            setCooldown('powerAnomaly');
        },
    };

    return (
        <div className="glass rounded-2xl border border-[var(--border-color)] overflow-hidden">

            {/* ── Collapsible Header ────────────────────────────────────────── */}
            <button
                onClick={() => setIsOpen(o => !o)}
                className="w-full flex items-center gap-3 px-6 py-4 transition-colors hover:bg-[var(--text-primary)]/[0.03]"
                style={{ background: 'var(--accent-soft)' }}
            >
                <BeakerIcon
                    className="h-4 w-4 shrink-0"
                    style={{ color: 'var(--highlight-accent)' }}
                />
                <div className="flex-1 text-left">
                    <p
                        className="text-[10px] font-black uppercase tracking-[0.22em]"
                        style={{ color: 'var(--highlight-accent)' }}
                    >
                        Threat Simulation Console
                    </p>
                    <p className="text-[9px] font-mono text-[var(--text-secondary)] mt-0.5">
                        Frontend-only · State injection · No backend
                    </p>
                </div>

                {/* Expand chevron */}
                <motion.div
                    animate={{ rotate: isOpen ? 180 : 0 }}
                    transition={{ duration: 0.25 }}
                >
                    <ChevronDownIcon
                        className="h-4 w-4"
                        style={{ color: 'var(--text-secondary)' }}
                    />
                </motion.div>
            </button>

            {/* ── Collapsible Body ──────────────────────────────────────────── */}
            <AnimatePresence initial={false}>
                {isOpen && (
                    <motion.div
                        key="body"
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.3, ease: 'easeInOut' }}
                        style={{ overflow: 'hidden' }}
                    >
                        <div className="px-6 py-5 space-y-6 border-t border-[var(--border-color)]">

                            {/* ── Simulation Buttons ─────────────────────────── */}
                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                                {SIMULATIONS.map(sim => {
                                    const Icon = sim.icon;
                                    const busy = cooldowns[sim.key];
                                    return (
                                        <motion.button
                                            key={sim.key}
                                            whileTap={!busy ? { scale: 0.96 } : {}}
                                            onClick={() => !busy && handlers[sim.key]()}
                                            disabled={busy}
                                            className="group relative flex flex-col items-start gap-2 rounded-xl border p-4 text-left transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                                            style={{
                                                borderColor: busy ? 'var(--border-color)' : `${sim.severityColor}30`,
                                                background: busy ? 'var(--accent-soft)' : `${sim.severityColor}08`,
                                            }}
                                        >
                                            {/* Icon + label row */}
                                            <div className="flex items-center gap-2">
                                                <div
                                                    className="flex items-center justify-center h-7 w-7 rounded-lg"
                                                    style={{ background: `${sim.severityColor}15` }}
                                                >
                                                    <Icon
                                                        className="h-4 w-4"
                                                        style={{ color: sim.severityColor }}
                                                    />
                                                </div>
                                                <span
                                                    className="text-[10px] font-black uppercase tracking-widest"
                                                    style={{ color: sim.severityColor }}
                                                >
                                                    {sim.label}
                                                </span>
                                            </div>

                                            {/* Description */}
                                            <p className="text-[9px] font-mono text-[var(--text-secondary)] leading-relaxed">
                                                {sim.description}
                                            </p>

                                            {/* Cooldown overlay */}
                                            <AnimatePresence>
                                                {busy && (
                                                    <motion.div
                                                        initial={{ opacity: 0 }}
                                                        animate={{ opacity: 1 }}
                                                        exit={{ opacity: 0 }}
                                                        className="absolute inset-0 flex items-center justify-center rounded-xl"
                                                        style={{ background: 'var(--bg-surface)' }}
                                                    >
                                                        <CheckCircleIcon className="h-5 w-5 text-emerald-500" />
                                                        <span className="ml-1.5 text-[9px] font-black uppercase tracking-widest text-emerald-500">
                                                            Injected
                                                        </span>
                                                    </motion.div>
                                                )}
                                            </AnimatePresence>
                                        </motion.button>
                                    );
                                })}
                            </div>

                            {/* ── Event Log ─────────────────────────────────── */}
                            {log.length > 0 && (
                                <div className="rounded-xl border border-[var(--border-color)] overflow-hidden">
                                    <div className="flex items-center gap-2 border-b border-[var(--border-color)] px-4 py-2"
                                        style={{ background: 'var(--accent-soft)' }}>
                                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                        <span className="text-[9px] font-black uppercase tracking-[0.2em] text-[var(--text-secondary)]">
                                            Simulation Event Log
                                        </span>
                                    </div>
                                    <div className="divide-y divide-[var(--border-color)]">
                                        {log.map(entry => (
                                            <motion.div
                                                key={entry.id}
                                                initial={{ opacity: 0, x: -6 }}
                                                animate={{ opacity: 1, x: 0 }}
                                                className="flex items-start gap-3 px-4 py-2.5"
                                            >
                                                <span className="text-[9px] font-mono text-[var(--text-secondary)] shrink-0 mt-0.5">
                                                    {entry.time}
                                                </span>
                                                <span
                                                    className="text-[9px] font-mono leading-relaxed"
                                                    style={{ color: entry.color }}
                                                >
                                                    {entry.text}
                                                </span>
                                            </motion.div>
                                        ))}
                                    </div>
                                </div>
                            )}

                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default ThreatSimConsole;
