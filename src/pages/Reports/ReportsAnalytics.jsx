import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useCyberState } from '../../context/CyberStateContext';
import { BarChart, LineChart, PieChart } from '../../components/Reports/AnalyticsCharts';
import {
    DocumentChartBarIcon, ShieldExclamationIcon, CpuChipIcon,
    ArrowTrendingUpIcon, SparklesIcon, ArrowDownTrayIcon,
    DocumentTextIcon, CodeBracketIcon, PrinterIcon, FunnelIcon
} from '@heroicons/react/24/outline';

// ── Static Analytics Data ─────────────────────────────────────────────────────
const RISK_BAR_DATA = [
    { label: 'Low', value: 42, risk: 'Low' },
    { label: 'Medium', value: 31, risk: 'Medium' },
    { label: 'High', value: 18, risk: 'High' },
    { label: 'Critical', value: 9, risk: 'Critical' },
];

const PIE_DATA = [
    { label: 'Port Scan', value: 38 },
    { label: 'Brute Force', value: 27 },
    { label: 'Data Exfil', value: 19 },
    { label: 'Lateral Mvmt', value: 11 },
    { label: 'Zero-Day', value: 5 },
];

const AI_INSIGHT = `NEURALSHIELD AI — MONTHLY EXECUTIVE BRIEF

System observed a 14.2% increase in high-severity events compared to the previous 30-day period. The primary threat vector remains port scanning (38%), originating predominantly from subnet 203.0.113.x. A notable uptick in brute-force authentication attempts (27% of events) correlates with the expansion of externally exposed IoT sensors deployed in Phase 3.

NODE-003 and NODE-007 are the most frequently targeted assets, accounting for 47% of all critical-level incidents. Both devices have breached the trust threshold multiple times, triggering automated quarantine protocols. Policy enforcement delay (avg. 4.2s) resulted in a drift rate of 37% — above the acceptable SLA threshold of 15%.

Trust score trajectory shows a downward 7-day trend (−12.4 points). If this degradation continues at the current rate, the system is projected to enter a Critical risk posture within 9 days.

Recommendations:
  · Patch NODE-003 firmware and reassign to isolated VLAN
  · Increase polling frequency for policy enforcement (5s → 1s)
  · Review external-facing authentication rate limits
  · Schedule full red-team exercise for infrastructure validation`;

const DEVICES = ['All Devices', 'NODE-001', 'NODE-002', 'NODE-003', 'NODE-004', 'NODE-005', 'NODE-006', 'NODE-007', 'NODE-008'];
const RISKS = ['All Risks', 'Low', 'Medium', 'High', 'Critical'];

// Generate 30 days of trust score data
const gen30DayTrust = (base, variance) =>
    Array.from({ length: 30 }, (_, i) => {
        const trend = base - (i * 0.4);
        const noise = (Math.random() - 0.5) * variance;
        return Math.max(5, Math.min(100, Math.round(trend + noise)));
    }).reverse();

// ── Summary Card ─────────────────────────────────────────────────────────────
const SummaryCard = ({ icon: Icon, label, value, sub, color, delay }) => (
    <motion.div
        initial={{ opacity: 0, y: -16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay }}
        className={`glass rounded-2xl border border-[var(--border-color)] p-6 relative overflow-hidden hover:shadow-[0_0_30px_rgba(0,246,255,0.08)] transition-all duration-300`}
    >
        <div className={`absolute inset-0 pointer-events-none opacity-5 rounded-2xl`}
            style={{ background: `radial-gradient(circle at top right, ${color}, transparent 70%)` }} />
        <div className="flex items-start justify-between">
            <div>
                <p className="text-[9px] font-black uppercase tracking-[0.22em] text-[var(--text-secondary)]">{label}</p>
                <p className={`mt-1 text-3xl font-black tabular-nums`} style={{ color }}>{value}</p>
                <p className="mt-0.5 text-[10px] font-mono text-[var(--text-secondary)] opacity-80">{sub}</p>
            </div>
            <div className="rounded-xl p-2.5" style={{ background: color + '18' }}>
                <Icon className="h-6 w-6" style={{ color }} />
            </div>
        </div>
    </motion.div>
);

// ── Chart Panel wrapper ───────────────────────────────────────────────────────
const ChartPanel = ({ title, subtitle, children, delay = 0, glowColor = 'var(--chart-primary)' }) => (
    <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay }}
        className="glass rounded-2xl border border-white/10 overflow-hidden"
        style={{ boxShadow: `0 0 40px ${glowColor}08` }}
    >
        <div className="flex items-center gap-3 border-b border-[var(--border-color)] bg-[var(--text-primary)]/5 px-6 py-4">
            <div className="h-2 w-2 rounded-full animate-pulse" style={{ backgroundColor: glowColor }} />
            <div>
                <h3 className="text-[10px] font-black uppercase tracking-[0.22em] text-[var(--text-primary)]">{title}</h3>
                {subtitle && <p className="text-[9px] font-mono text-[var(--text-secondary)] mt-0.5">{subtitle}</p>}
            </div>
        </div>
        <div className="p-5">{children}</div>
    </motion.div>
);

// ── Main Page ─────────────────────────────────────────────────────────────────
const ReportsAnalytics = () => {
    const { trustScore } = useCyberState();
    const trustHistory30 = gen30DayTrust(trustScore + 12, 18);

    const [dateFrom, setDateFrom] = useState('2026-01-26');
    const [dateTo, setDateTo] = useState('2026-02-26');
    const [device, setDevice] = useState('All Devices');
    const [risk, setRisk] = useState('All Risks');
    const [aiOpen, setAiOpen] = useState(false);
    const [generating, setGenerating] = useState(false);
    const [exported, setExported] = useState(null);

    const handleGenerate = () => {
        setGenerating(true);
        setTimeout(() => { setGenerating(false); setAiOpen(true); }, 1200);
    };

    const handleExport = (type) => {
        setExported(type);
        setTimeout(() => setExported(null), 2000);
    };

    const avgTrust = Math.round(trustHistory30.reduce((a, b) => a + b, 0) / trustHistory30.length);

    return (
        <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="space-y-8"
        >
            {/* Page Header */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div>
                    <div className="flex items-center gap-3 mb-1">
                        <DocumentChartBarIcon className="h-5 w-5" style={{ color: 'var(--highlight-accent)' }} />
                        <h1 className="text-3xl font-black tracking-tight text-[var(--text-primary)] uppercase italic">
                            Reports & <span style={{ color: 'var(--highlight-accent)' }}>Analytics</span>
                        </h1>
                    </div>
                    <p className="text-slate-400 font-mono text-sm">
                        30-day threat intelligence & trust posture analysis
                    </p>
                </div>
                <span className="text-[10px] font-mono px-4 py-2 glass border border-[var(--border-color)] rounded-xl text-[var(--text-secondary)] uppercase tracking-widest">
                    Period: Jan 26 – Feb 26, 2026
                </span>
            </div>

            {/* ── Summary Cards ── */}
            <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
                <SummaryCard icon={ShieldExclamationIcon} label="Total Incidents" value="247" sub="↑ 14.2% vs last period" color="#ff003c" delay={0} />
                <SummaryCard icon={ArrowTrendingUpIcon} label="Avg Trust Score" value={avgTrust} sub="30-day rolling average" color="var(--chart-primary)" delay={0.08} />
                <SummaryCard icon={CpuChipIcon} label="Most Targeted" value="NODE-003" sub="47% of critical events" color="#f97316" delay={0.16} />
                <SummaryCard icon={DocumentChartBarIcon} label="Drift Rate" value="37%" sub="↑ above 15% SLA threshold" color="#f59e0b" delay={0.24} />
            </div>

            {/* ── Charts Row 1: Bar + Pie ── */}
            <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
                <ChartPanel title="Risk Distribution" subtitle="Incidents by severity level — current period" glowColor="#f97316" delay={0.1}>
                    <BarChart data={RISK_BAR_DATA} />
                </ChartPanel>
                <ChartPanel title="Threat Type Breakdown" subtitle="Event classification — all devices" glowColor="#7c3aed" delay={0.15}>
                    <PieChart data={PIE_DATA} />
                </ChartPanel>
            </div>

            {/* ── Chart Row 2: Line (full width) ── */}
            <ChartPanel title="Trust Score Trend — 30 Days" subtitle="Daily trust index across all monitored nodes" glowColor="var(--chart-primary)" delay={0.2}>
                <LineChart data={trustHistory30} color="var(--chart-primary)" />
            </ChartPanel>

            {/* ── Report Generator ── */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.25 }}
                className="glass rounded-2xl border border-white/10 overflow-hidden"
            >
                <div className="flex items-center gap-3 border-b border-[var(--border-color)] bg-[var(--text-primary)]/5 px-6 py-4">
                    <FunnelIcon className="h-4 w-4" style={{ color: 'var(--highlight-accent)' }} />
                    <h3 className="text-[10px] font-black uppercase tracking-[0.22em] text-[var(--text-primary)]">Report Generator</h3>
                </div>
                <div className="p-6">
                    <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
                        {/* Date From */}
                        <div>
                            <label className="mb-1.5 block text-[9px] font-black uppercase tracking-widest text-[var(--text-secondary)]">From Date</label>
                            <input type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)}
                                className="w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-main)] px-3 py-2.5 text-xs font-mono text-[var(--text-secondary)] outline-none transition-all hover:border-cyber-blue/30 focus:border-cyber-blue/50" />
                        </div>
                        {/* Date To */}
                        <div>
                            <label className="mb-1.5 block text-[9px] font-black uppercase tracking-widest text-[var(--text-secondary)]">To Date</label>
                            <input type="date" value={dateTo} onChange={e => setDateTo(e.target.value)}
                                className="w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-main)] px-3 py-2.5 text-xs font-mono text-[var(--text-secondary)] outline-none transition-all hover:border-cyber-blue/30 focus:border-cyber-blue/50" />
                        </div>
                        {/* Device filter */}
                        <div>
                            <label className="mb-1.5 block text-[9px] font-black uppercase tracking-widest text-[var(--text-secondary)]">Device</label>
                            <select value={device} onChange={e => setDevice(e.target.value)}
                                className="w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-main)] px-3 py-2.5 text-xs font-mono text-[var(--text-secondary)] outline-none cursor-pointer">
                                {DEVICES.map(d => <option key={d} className="bg-[var(--bg-main)]">{d}</option>)}
                            </select>
                        </div>
                        {/* Risk filter */}
                        <div>
                            <label className="mb-1.5 block text-[9px] font-black uppercase tracking-widest text-[var(--text-secondary)]">Risk Level</label>
                            <select value={risk} onChange={e => setRisk(e.target.value)}
                                className="w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-main)] px-3 py-2.5 text-xs font-mono text-[var(--text-secondary)] outline-none cursor-pointer">
                                {RISKS.map(r => <option key={r} className="bg-[var(--bg-main)]">{r}</option>)}
                            </select>
                        </div>
                    </div>

                    {/* Generate + Export row */}
                    <div className="mt-6 flex flex-wrap items-center gap-3">
                        {/* Generate */}
                        <motion.button
                            whileTap={{ scale: 0.97 }}
                            onClick={handleGenerate}
                            disabled={generating}
                            className="flex items-center gap-2 rounded-xl border px-6 py-2.5 text-[11px] font-black uppercase tracking-widest transition-all disabled:opacity-50"
                            style={{
                                borderColor: 'var(--accent-border)',
                                background: 'var(--accent-soft)',
                                color: 'var(--accent-primary)',
                                boxShadow: 'var(--accent-glow)',
                            }}
                        >
                            {generating ? (
                                <>
                                    <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                        <circle cx="12" cy="12" r="10" strokeOpacity="0.25" />
                                        <path d="M12 2a10 10 0 0 1 10 10" />
                                    </svg>
                                    Generating...
                                </>
                            ) : (
                                <><SparklesIcon className="h-4 w-4" /> Generate AI Report</>
                            )}
                        </motion.button>

                        <div className="h-6 w-px bg-[var(--border-color)]" />

                        {/* Export buttons */}
                        {[
                            { type: 'pdf', label: 'Export PDF', icon: PrinterIcon },
                            { type: 'csv', label: 'Export CSV', icon: DocumentTextIcon },
                            { type: 'json', label: 'Export JSON', icon: CodeBracketIcon },
                        ].map(({ type, label, icon: Icon }) => (
                            <motion.button
                                key={type}
                                whileTap={{ scale: 0.95 }}
                                onClick={() => handleExport(type)}
                                className={`flex items-center gap-2 rounded-xl border px-4 py-2.5 text-[10px] font-black uppercase tracking-widest transition-all duration-200
                                    ${exported === type
                                        ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.2)]'
                                        : 'border-[var(--border-color)] text-[var(--text-secondary)] hover:border-[var(--text-primary)]/20 hover:text-[var(--text-primary)]'
                                    }`}
                            >
                                {exported === type ? (
                                    <><ArrowDownTrayIcon className="h-3.5 w-3.5" /> Downloaded!</>
                                ) : (
                                    <><Icon className="h-3.5 w-3.5" />{label}</>
                                )}
                            </motion.button>
                        ))}
                    </div>
                </div>
            </motion.div>

            {/* ── AI Insights ── */}
            <AnimatePresence>
                {aiOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: 20, height: 0 }}
                        animate={{ opacity: 1, y: 0, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="glass rounded-2xl border border-cyber-blue/25 overflow-hidden shadow-[0_0_50px_rgba(0,246,255,0.07)]"
                    >
                        <div className="flex items-center gap-3 border-b border-cyber-blue/20 bg-cyber-blue/5 px-6 py-4">
                            <SparklesIcon className="h-4 w-4 animate-pulse" style={{ color: 'var(--highlight-accent)' }} />
                            <div>
                                <h3 className="text-[10px] font-black uppercase tracking-[0.22em]" style={{ color: 'var(--highlight-accent)' }}>NeuralShield AI Insights</h3>
                                <p className="text-[9px] font-mono text-slate-500 mt-0.5">Auto-generated based on selected filters · {dateFrom} to {dateTo}</p>
                            </div>
                            <button onClick={() => setAiOpen(false)} className="ml-auto text-[var(--text-secondary)] hover:text-[var(--text-primary)] text-xs px-2 font-bold transition-colors">✕</button>
                        </div>
                        <div className="p-6 bg-[var(--bg-main)]/40">
                            <pre className="font-mono text-[11px] text-[var(--text-primary)] opacity-80 leading-relaxed whitespace-pre-wrap">
                                {AI_INSIGHT}
                            </pre>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </motion.div>
    );
};

export default ReportsAnalytics;
