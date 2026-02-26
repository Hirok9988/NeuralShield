import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { PlusIcon, TrashIcon, PowerIcon } from '@heroicons/react/24/outline';

const CONDITIONS = ['Trust Score < 30', 'Trust Score < 50', 'Risk Level = Critical', 'Risk Level = High', 'Device Type = IoT', 'Location = External'];
const BEHAVIORS = ['AND Traffic Spike Detected', 'AND Port Scan Detected', 'AND Auth Failures > 5', 'AND Unusual Hours Login', 'AND Payload Anomaly', 'AND Lateral Movement'];
const ACTIONS = ['THEN Quarantine Device', 'THEN Block Network', 'THEN Alert SOC Team', 'THEN Reset Trust Score', 'THEN Log & Monitor', 'THEN Revoke Credentials'];

const makeRule = () => ({
    id: Date.now() + Math.random(),
    condition: CONDITIONS[0],
    behavior: BEHAVIORS[0],
    action: ACTIONS[0],
    active: true,
});

const SelectField = ({ value, onChange, options, colorClass }) => (
    <select
        value={value}
        onChange={e => onChange(e.target.value)}
        className={`flex-1 min-w-0 rounded-xl border border-white/10 bg-[#0b0f1a] px-3 py-2 text-[11px] font-mono tracking-wide cursor-pointer outline-none transition-all hover:border-cyber-blue/30 focus:border-cyber-blue/50 ${colorClass}`}
    >
        {options.map(o => <option key={o} value={o}>{o}</option>)}
    </select>
);

const PolicyRuleBuilder = () => {
    const [rules, setRules] = useState([makeRule()]);

    const addRule = () => setRules(prev => [...prev, makeRule()]);
    const deleteRule = (id) => setRules(prev => prev.filter(r => r.id !== id));
    const toggleRule = (id) => setRules(prev => prev.map(r => r.id === id ? { ...r, active: !r.active } : r));
    const updateRule = (id, field, val) => setRules(prev => prev.map(r => r.id === id ? { ...r, [field]: val } : r));

    return (
        <div className="glass rounded-2xl border border-white/10 overflow-hidden">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-white/10 bg-white/5 px-6 py-4">
                <div>
                    <h3 className="text-[10px] font-black uppercase tracking-[0.25em] text-slate-100">Policy Rule Engine</h3>
                    <p className="text-[9px] font-mono text-slate-500 mt-0.5">Visual IF / AND / THEN rule builder</p>
                </div>
                <button
                    onClick={addRule}
                    className="flex items-center gap-2 rounded-xl border border-cyber-blue/30 bg-cyber-blue/10 px-4 py-2 text-[10px] font-black uppercase tracking-wider text-cyber-blue transition-all hover:bg-cyber-blue/20 hover:shadow-[0_0_15px_rgba(0,246,255,0.15)]"
                >
                    <PlusIcon className="h-4 w-4" /> Add Rule
                </button>
            </div>

            {/* Rules */}
            <div className="p-6 space-y-3">
                <AnimatePresence initial={false}>
                    {rules.map(rule => (
                        <motion.div
                            key={rule.id}
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: 20, height: 0, marginBottom: 0 }}
                            transition={{ duration: 0.25 }}
                            className={`rounded-xl border p-4 transition-all duration-300 ${rule.active
                                    ? 'border-white/10 bg-white/[0.02]'
                                    : 'border-white/5 bg-transparent opacity-50'
                                }`}
                        >
                            {/* Rule chain layout */}
                            <div className="flex flex-wrap items-center gap-2">
                                {/* IF */}
                                <span className="text-[9px] font-black uppercase tracking-widest text-cyber-blue w-6 shrink-0">IF</span>
                                <SelectField
                                    value={rule.condition}
                                    onChange={v => updateRule(rule.id, 'condition', v)}
                                    options={CONDITIONS}
                                    colorClass="text-cyber-blue"
                                />

                                {/* AND */}
                                <span className="text-[9px] font-black uppercase tracking-widest text-amber-400 w-8 shrink-0">AND</span>
                                <SelectField
                                    value={rule.behavior}
                                    onChange={v => updateRule(rule.id, 'behavior', v)}
                                    options={BEHAVIORS}
                                    colorClass="text-amber-400"
                                />

                                {/* THEN */}
                                <span className="text-[9px] font-black uppercase tracking-widest text-cyber-red w-10 shrink-0">THEN</span>
                                <SelectField
                                    value={rule.action}
                                    onChange={v => updateRule(rule.id, 'action', v)}
                                    options={ACTIONS}
                                    colorClass="text-cyber-red"
                                />

                                {/* Controls */}
                                <div className="flex items-center gap-2 ml-auto shrink-0">
                                    {/* Active toggle */}
                                    <button
                                        onClick={() => toggleRule(rule.id)}
                                        title={rule.active ? 'Disable' : 'Enable'}
                                        className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[9px] font-black uppercase tracking-wider transition-all duration-200
                                            ${rule.active
                                                ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20'
                                                : 'border-white/10 text-slate-500 hover:text-white hover:border-white/20'
                                            }`}
                                    >
                                        <PowerIcon className="h-3 w-3" />
                                        {rule.active ? 'Active' : 'Off'}
                                    </button>

                                    {/* Delete */}
                                    <button
                                        onClick={() => deleteRule(rule.id)}
                                        className="rounded-lg border border-white/10 p-1.5 text-slate-500 transition-all hover:border-cyber-red/30 hover:bg-cyber-red/10 hover:text-cyber-red"
                                    >
                                        <TrashIcon className="h-3.5 w-3.5" />
                                    </button>
                                </div>
                            </div>
                        </motion.div>
                    ))}
                </AnimatePresence>

                {rules.length === 0 && (
                    <div className="py-12 text-center font-mono text-[11px] uppercase tracking-widest text-slate-600">
                        No active rules. Click "Add Rule" to define a policy.
                    </div>
                )}
            </div>

            {/* Footer summary */}
            <div className="border-t border-white/5 bg-black/20 px-6 py-3 flex items-center justify-between">
                <span className="text-[9px] font-mono text-slate-500 uppercase tracking-widest">
                    {rules.filter(r => r.active).length} active / {rules.length} total rules
                </span>
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
            </div>
        </div>
    );
};

export default PolicyRuleBuilder;
