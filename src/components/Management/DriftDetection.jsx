import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDownIcon, SparklesIcon, ExclamationTriangleIcon } from '@heroicons/react/24/outline';

const MISMATCHES = [
    {
        id: 1,
        device: 'Edge Node – Network Gateway',
        nodeId: 'EN-NR-03',
        rule: 'Trust Score < 30 → Quarantine',
        expected: 'Quarantined',
        actual: 'Online',
        drift: 'Policy not enforced. EN-NR-03 remains reachable via 10.0.0.45 despite Login Attempt Monitor reporting anomaly score 0.88 and trust score of 22.',
    },
    {
        id: 2,
        device: 'Edge Node – Server Rack',
        nodeId: 'EN-SR-02',
        rule: 'Risk Level = Critical → Alert SOC',
        expected: 'Alert Sent',
        actual: 'No Alert',
        drift: 'Alert suppression detected on EN-SR-02. Current Sensor and Temperature Sensor both flagged Critical. Notification webhook timed out (>30s) on 3 consecutive attempts.',
    },
    {
        id: 3,
        device: 'Edge Node – Perimeter Gate',
        nodeId: 'EN-PG-01',
        rule: 'Auth Failures > 5 → Revoke Credentials',
        expected: 'Credentials Revoked',
        actual: 'Credentials Active',
        drift: 'EN-PG-01 RFID Reader and Biometric Scanner logged 8 failed auth events over 4 minutes. Credential revocation invoked but IAM cache invalidation packet was dropped. Manual flush required.',
    },
];

const AI_EXPLANATION = `ANALYSIS SUMMARY — Policy Drift Engine v2.1

The system has detected 3 active policy mismatches across the monitored edge cluster. The primary cause is a combination of enforcement latency and stale configuration state on downstream nodes.

Root Cause Analysis:
  1. EN-NR-03 (Edge Node – Network Gateway / 10.0.0.45) has been below the trust threshold for 6 consecutive ticks without automated quarantine triggering. Packet Monitor anomaly score: 0.72, Login Attempt Monitor: 0.88. Suspected race condition in the orchestration layer.

  2. EN-SR-02 (Edge Node – Server Rack / 192.168.1.22) generated 4 Critical-level events in the past 60 seconds via Current Sensor and Temperature Sensor. The SOC notification webhook responded with HTTP 408 (Request Timeout) on 3 attempts. Likely cause: notification relay experiencing high queue pressure.

  3. EN-PG-01 (Edge Node – Perimeter Gate / 192.168.1.10) accumulated 8 failed authentication attempts over 4 minutes via RFID Reader and Biometric Scanner. Credential revocation workflow was invoked but the cache invalidation packet was dropped. A manual IAM cache flush is recommended.

Recommendation: Run enforcement cycle now and verify webhook health. Estimated remediation time: 3–5 minutes.`;

const DriftDetection = ({ driftPercent = 37 }) => {
    const [expandedId, setExpandedId] = useState(null);
    const [showAI, setShowAI] = useState(false);

    const toggleExpand = (id) => setExpandedId(prev => (prev === id ? null : id));

    return (
        <div className="glass rounded-2xl border border-white/10 overflow-hidden">
            {/* Header */}
            <div className="border-b border-white/10 bg-white/5 px-6 py-4 flex items-center gap-4">
                <div className="flex items-center gap-2">
                    <ExclamationTriangleIcon className="h-4 w-4 text-amber-400" />
                    <h3 className="text-[10px] font-black uppercase tracking-[0.25em] text-slate-100">Policy Drift Detection</h3>
                </div>
                <div className="ml-auto flex items-center gap-4">
                    {/* Drift gauge */}
                    <div className="flex items-center gap-2">
                        <span className="text-[9px] font-mono uppercase tracking-widest text-slate-500">Drift</span>
                        <span className={`text-xl font-black tabular-nums ${driftPercent >= 50 ? 'text-cyber-red' : driftPercent >= 25 ? 'text-amber-400' : 'text-emerald-400'}`}>
                            {driftPercent}%
                        </span>
                    </div>
                    {/* Bar */}
                    <div className="h-2 w-32 rounded-full bg-white/5 overflow-hidden">
                        <motion.div
                            className={`h-full rounded-full ${driftPercent >= 50 ? 'bg-cyber-red' : driftPercent >= 25 ? 'bg-amber-500' : 'bg-emerald-500'}`}
                            animate={{ width: `${driftPercent}%` }}
                            transition={{ duration: 1, ease: 'easeOut' }}
                        />
                    </div>
                </div>
            </div>

            <div className="p-6 space-y-3">
                {/* Mismatch rows */}
                {MISMATCHES.map(m => (
                    <div key={m.id} className="rounded-xl border border-cyber-red/25 bg-cyber-red/5 overflow-hidden">
                        {/* Row */}
                        <button
                            onClick={() => toggleExpand(m.id)}
                            className="w-full flex items-center gap-4 px-4 py-3 text-left hover:bg-white/[0.02] transition-colors"
                        >
                            <span className="h-2 w-2 rounded-full bg-cyber-red animate-pulse shrink-0" />
                            <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2 flex-wrap">
                                    <span className="text-[10px] font-black text-white">{m.device}</span>
                                    <span className="text-[9px] font-mono text-slate-500 opacity-60">{m.nodeId}</span>
                                    <span className="text-[9px] font-mono text-slate-500">·</span>
                                    <span className="text-[9px] font-mono text-slate-400 truncate">{m.rule}</span>
                                </div>
                                <div className="mt-1 flex items-center gap-3 text-[9px] font-mono">
                                    <span className="text-slate-500">Expected: <span className="text-emerald-400">{m.expected}</span></span>
                                    <span className="text-slate-500">Actual: <span className="text-cyber-red">{m.actual}</span></span>
                                </div>
                            </div>
                            <span className="shrink-0 text-[9px] font-black uppercase tracking-wider text-cyber-blue hover:underline flex items-center gap-1">
                                Explain Why
                                <ChevronDownIcon className={`h-3 w-3 transition-transform ${expandedId === m.id ? 'rotate-180' : ''}`} />
                            </span>
                        </button>

                        {/* Expanded drift explanation */}
                        <AnimatePresence>
                            {expandedId === m.id && (
                                <motion.div
                                    initial={{ height: 0, opacity: 0 }}
                                    animate={{ height: 'auto', opacity: 1 }}
                                    exit={{ height: 0, opacity: 0 }}
                                    transition={{ duration: 0.25 }}
                                    className="overflow-hidden border-t border-cyber-red/20"
                                >
                                    <div className="px-4 py-3 bg-black/30">
                                        <p className="text-[10px] font-mono leading-relaxed text-slate-400">
                                            {m.drift}
                                        </p>
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                ))}

                {/* AI Analysis Button */}
                <button
                    onClick={() => setShowAI(prev => !prev)}
                    className="w-full flex items-center justify-center gap-2 rounded-xl border border-cyber-blue/30 bg-cyber-blue/5 py-3 text-[10px] font-black uppercase tracking-widest text-cyber-blue transition-all hover:bg-cyber-blue/10 hover:shadow-[0_0_20px_rgba(0,246,255,0.1)]"
                >
                    <SparklesIcon className="h-4 w-4" />
                    {showAI ? 'Hide' : 'View'} AI Root Cause Analysis
                </button>

                {/* AI Explanation Box */}
                <AnimatePresence>
                    {showAI && (
                        <motion.div
                            initial={{ opacity: 0, y: -10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            className="rounded-xl border border-cyber-blue/20 bg-cyber-blue/5 p-5"
                        >
                            <div className="flex items-center gap-2 mb-3">
                                <SparklesIcon className="h-4 w-4 text-cyber-blue" />
                                <span className="text-[9px] font-black uppercase tracking-widest text-cyber-blue">
                                    NeuralShield AI · Threat Analyst
                                </span>
                                <span className="ml-auto h-1.5 w-1.5 rounded-full bg-cyber-blue animate-pulse" />
                            </div>
                            <pre className="font-mono text-[10px] text-slate-400 leading-relaxed whitespace-pre-wrap">
                                {AI_EXPLANATION}
                            </pre>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </div>
    );
};

export default DriftDetection;
