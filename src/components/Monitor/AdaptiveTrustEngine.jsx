import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { CpuChipIcon } from '@heroicons/react/24/outline';
import { useCyberState } from '../../context/CyberStateContext';

// ── Domain definitions ─────────────────────────────────────────────────────────
const DOMAINS = [
    { key: 'network', label: 'Network Anomaly Score', icon: '📡', baseMin: 0.05, baseMax: 0.55 },
    { key: 'physical', label: 'Physical Intrusion Score', icon: '🔒', baseMin: 0.02, baseMax: 0.35 },
    { key: 'electrical', label: 'Electrical Drift Score', icon: '⚡', baseMin: 0.01, baseMax: 0.45 },
    { key: 'environment', label: 'Environmental Stability Score', icon: '🌡️', baseMin: 0.03, baseMax: 0.40 },
];

// Derive a score in [0,1] range from trust + random domain drift
const deriveScore = (trustScore, min, max) => {
    // Higher trust → lower anomaly scores
    const trustFactor = 1 - (trustScore / 100);
    const base = min + trustFactor * (max - min);
    const jitter = (Math.random() - 0.5) * 0.06;
    return Math.max(0, Math.min(1, base + jitter));
};

// Color the bar based on anomaly score value
const barColor = (score) => {
    if (score > 0.65) return { bar: '#ff003c', glow: 'rgba(255,0,60,0.4)' };   // critical
    if (score > 0.40) return { bar: '#f97316', glow: 'rgba(249,115,22,0.4)' }; // high
    if (score > 0.20) return { bar: '#f59e0b', glow: 'rgba(245,158,11,0.4)' }; // medium
    return { bar: 'var(--chart-primary)', glow: 'var(--accent-glow)' };          // low — theme aware
};

// ── Component ──────────────────────────────────────────────────────────────────
const AdaptiveTrustEngine = () => {
    const { trustScore } = useCyberState();

    const [scores, setScores] = useState(() =>
        Object.fromEntries(
            DOMAINS.map(d => [d.key, deriveScore(trustScore, d.baseMin, d.baseMax)])
        )
    );

    // Animate scores every 2 seconds, anchored to live trust score
    useEffect(() => {
        const interval = setInterval(() => {
            setScores(
                Object.fromEntries(
                    DOMAINS.map(d => [d.key, deriveScore(trustScore, d.baseMin, d.baseMax)])
                )
            );
        }, 2000);
        return () => clearInterval(interval);
    }, [trustScore]);

    return (
        <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1, ease: 'easeOut' }}
            className="glass rounded-2xl border border-[var(--border-color)] overflow-hidden"
        >
            {/* ── Header ── */}
            <div
                className="flex items-center gap-3 border-b border-[var(--border-color)] px-6 py-4"
                style={{ background: 'var(--accent-soft)' }}
            >
                <CpuChipIcon
                    className="h-4 w-4 shrink-0 animate-pulse"
                    style={{ color: 'var(--highlight-accent)' }}
                />
                <div className="flex-1 min-w-0">
                    <h3
                        className="text-[10px] font-black uppercase tracking-[0.22em]"
                        style={{ color: 'var(--highlight-accent)' }}
                    >
                        Adaptive Trust Intelligence Engine
                    </h3>
                    <p className="text-[9px] font-mono text-[var(--text-secondary)] mt-0.5 truncate">
                        AI Fusion Layer · Multi-Domain Sensor Aggregation
                    </p>
                </div>
                {/* Live badge */}
                <div className="flex items-center gap-1.5 rounded-md border border-emerald-500/20 bg-emerald-500/5 px-2 py-1 shrink-0">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    <span className="text-[9px] font-mono uppercase tracking-widest text-emerald-500">Live</span>
                </div>
            </div>

            {/* ── Domain Scores ── */}
            <div className="px-6 py-5 space-y-5">
                {DOMAINS.map((domain, i) => {
                    const score = scores[domain.key] ?? 0;
                    const { bar, glow } = barColor(score);
                    const pct = Math.round(score * 100);

                    return (
                        <motion.div
                            key={domain.key}
                            initial={{ opacity: 0, x: -8 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: i * 0.07, duration: 0.35 }}
                        >
                            {/* Row header */}
                            <div className="flex items-center justify-between mb-1.5">
                                <span className="text-[11px] font-semibold text-[var(--text-primary)] flex items-center gap-1.5">
                                    <span>{domain.icon}</span>
                                    {domain.label}
                                </span>
                                <span
                                    className="text-[11px] font-black tabular-nums"
                                    style={{ color: bar }}
                                >
                                    {score.toFixed(3)}
                                </span>
                            </div>

                            {/* Progress track */}
                            <div
                                className="h-1.5 w-full rounded-full overflow-hidden"
                                style={{ background: 'var(--accent-soft)' }}
                            >
                                <motion.div
                                    className="h-full rounded-full"
                                    initial={{ width: 0 }}
                                    animate={{ width: `${pct}%` }}
                                    transition={{ duration: 0.6, ease: 'easeOut' }}
                                    style={{
                                        background: bar,
                                        boxShadow: `0 0 6px ${glow}`,
                                    }}
                                />
                            </div>
                        </motion.div>
                    );
                })}
            </div>

            {/* ── Footer ── */}
            <div
                className="flex items-center justify-between border-t border-[var(--border-color)] px-6 py-3"
            >
                <span className="text-[9px] font-mono uppercase tracking-[0.2em] text-[var(--text-secondary)]">
                    Dynamic Weight Profile:
                </span>
                <span
                    className="text-[10px] font-black uppercase tracking-widest"
                    style={{ color: 'var(--highlight-accent)' }}
                >
                    Adaptive
                </span>
            </div>
        </motion.div>
    );
};

export default AdaptiveTrustEngine;
