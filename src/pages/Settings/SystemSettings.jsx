import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    ShieldCheckIcon, BellIcon, KeyIcon, SwatchIcon, CogIcon,
    ArrowPathIcon, CloudArrowUpIcon, CloudArrowDownIcon,
    QuestionMarkCircleIcon, EyeIcon, EyeSlashIcon,
    ExclamationTriangleIcon, CheckCircleIcon, LockClosedIcon
} from '@heroicons/react/24/outline';
import { useAuth } from '../../context/AuthContext';
import useAuditLog from '../../hooks/useAuditLog';

// ─── Reusable Primitives ───────────────────────────────────────────────────────

/** Animated toggle switch — accepts disabled prop */
const Toggle = ({ enabled, onChange, id, disabled }) => (
    <button
        id={id}
        role="switch"
        aria-checked={enabled}
        onClick={() => !disabled && onChange(!enabled)}
        disabled={disabled}
        className={`relative inline-flex h-6 w-11 shrink-0 rounded-full border-2 transition-colors duration-300 focus:outline-none
            ${disabled ? 'cursor-not-allowed opacity-40' : 'cursor-pointer'}
            ${enabled && !disabled ? 'border-cyber-blue bg-cyber-blue/20' : 'border-[var(--border-color)] bg-[var(--text-primary)]/5'}`}
    >
        <motion.span
            layout
            transition={{ type: 'spring', stiffness: 400, damping: 28 }}
            className={`inline-block h-4 w-4 self-center rounded-full transition-colors duration-300
                ${enabled && !disabled ? 'bg-cyber-blue shadow-[0_0_10px_rgba(0,246,255,0.8)]' : 'bg-slate-600'}`}
            style={{ translateX: enabled ? 20 : 2 }}
        />
    </button>
);

/** Section card wrapper */
const Section = ({ icon: Icon, title, children, iconColor = 'text-cyber-blue', delay = 0 }) => (
    <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay }}
        className="glass rounded-2xl border border-white/10 overflow-hidden"
    >
        <div className="flex items-center gap-3 border-b border-[var(--border-color)] bg-[var(--text-primary)]/5 px-6 py-4">
            <Icon className={`h-4 w-4 ${iconColor}`} />
            <h3 className="text-[10px] font-black uppercase tracking-[0.22em] text-[var(--text-primary)]">{title}</h3>
        </div>
        <div className="p-6">{children}</div>
    </motion.div>
);

/** Styled field label */
const Label = ({ children }) => (
    <p className="mb-2 text-[9px] font-black uppercase tracking-[0.2em] text-[var(--text-secondary)]">{children}</p>
);

/** Risk threshold slider row — accepts disabled prop */
const RiskSlider = ({ label, value, onChange, color, disabled }) => (
    <div className={`space-y-2 ${disabled ? 'opacity-50' : ''}`}>
        <div className="flex items-center justify-between">
            <Label>{label}</Label>
            <span className="text-xs font-black tabular-nums" style={{ color }}>{value}</span>
        </div>
        <div className="relative h-2 rounded-full bg-[var(--text-primary)]/5">
            <div className="absolute left-0 top-0 h-2 rounded-full transition-all duration-200"
                style={{ width: `${value}%`, background: `linear-gradient(to right, ${color}40, ${color})` }} />
            <input
                type="range" min={0} max={100} value={value}
                onChange={e => !disabled && onChange(Number(e.target.value))}
                disabled={disabled}
                className={`absolute inset-0 h-full w-full opacity-0 ${disabled ? 'cursor-not-allowed' : 'cursor-pointer'}`}
            />
            {/* Thumb */}
            <div className="absolute top-1/2 -translate-y-1/2 h-4 w-4 rounded-full border-2 shadow-lg transition-all duration-200 pointer-events-none"
                style={{ left: `calc(${value}% - 8px)`, borderColor: disabled ? 'var(--text-secondary)' : color, background: 'var(--bg-main)', boxShadow: disabled ? 'none' : `0 0 8px ${color}` }} />
        </div>
    </div>
);

// AI Sensitivity config
const AI_LEVELS = {
    Conservative: 'Low detection rate. Minimizes false positives. Recommended for stable production environments.',
    Balanced: 'Standard detection rate. Optimized for typical enterprise threat profiles. (Default)',
    Aggressive: 'Maximum detection. High sensitivity. May increase false positives. Use during active incident response.',
};

// Theme options
const THEMES = [
    { id: 'dark', label: 'Dark', preview: 'bg-[#0b0f1a] border-white/10', text: 'text-slate-300' },
    { id: 'cyber', label: 'Ultra Cyber', preview: 'bg-[#040d1a] border-cyber-blue/40', text: 'text-cyber-blue' },
    { id: 'minimal', label: 'Minimal', preview: 'bg-[#111827] border-white/5', text: 'text-slate-400' },
];

// ─── Main Page ─────────────────────────────────────────────────────────────────
const SystemSettings = () => {
    const { hasAccess, currentRole } = useAuth();
    const { logAction } = useAuditLog();

    // Only Admin can modify settings
    const canModify = hasAccess('change_settings');

    // Risk thresholds
    const [lowThreshold, setLowThreshold] = useState(70);
    const [medThreshold, setMedThreshold] = useState(40);
    const [highThreshold, setHighThreshold] = useState(20);

    // AI sensitivity
    const [aiLevel, setAiLevel] = useState('Balanced');
    const [tooltipOpen, setTooltipOpen] = useState(false);

    // Notifications
    const [emailAlerts, setEmailAlerts] = useState(true);
    const [smsAlerts, setSmsAlerts] = useState(false);
    const [pushNotifs, setPushNotifs] = useState(true);

    // API
    const [apiKeyVisible, setApiKeyVisible] = useState(false);
    const [apiKey] = useState('nc_sk_2026_a8f3d1k9m2p7q4r6s5t0u3v1w8x2y9z');
    const [webhookUrl, setWebhookUrl] = useState('https://hooks.neuralshield.io/ingest/xyz123');
    const [keyCopied, setKeyCopied] = useState(false);
    const [keyRegenerated, setKeyRegenerated] = useState(false);

    // Theme
    const [theme, setTheme] = useState('cyber');

    // Advanced action feedback
    const [actionFeedback, setActionFeedback] = useState(null);

    const maskedKey = apiKey.slice(0, 10) + '•'.repeat(24) + apiKey.slice(-4);

    const handleCopyKey = () => { setKeyCopied(true); setTimeout(() => setKeyCopied(false), 2000); };
    const handleRegenerate = () => {
        if (!canModify) return;
        setKeyRegenerated(true);
        logAction('Regenerate API Key');
        setTimeout(() => setKeyRegenerated(false), 2000);
    };
    const handleAdvancedAction = (label) => {
        if (!canModify) return;
        logAction(label); // audit trail
        setActionFeedback(label);
        setTimeout(() => setActionFeedback(null), 2500);
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="space-y-6 max-w-4xl"
        >
            {/* Page Header */}
            <div className="flex items-center gap-3 mb-2">
                <CogIcon className="h-5 w-5" style={{ color: 'var(--highlight-accent)' }} />
                <h1 className="text-3xl font-black tracking-tight text-[var(--text-primary)] uppercase italic">
                    System <span style={{ color: 'var(--highlight-accent)' }}>Settings</span>
                </h1>
            </div>
            <p className="text-[var(--text-secondary)] font-mono text-sm -mt-4 mb-2">
                Configure risk posture, AI sensitivity, notifications, and integration settings.
            </p>

            {/* Read-only banner for non-Admin roles */}
            {!canModify && (
                <div className="flex items-center gap-3 rounded-xl border border-amber-500/30 bg-amber-500/5 px-4 py-3">
                    <LockClosedIcon className="h-4 w-4 text-amber-400 shrink-0" />
                    <div>
                        <p className="text-[10px] font-black uppercase tracking-widest text-amber-400">Read-Only Mode</p>
                        <p className="text-[10px] font-mono text-[var(--text-secondary)] mt-0.5">
                            {currentRole} role does not have permission to modify settings. Contact an Admin.
                        </p>
                    </div>
                </div>
            )}

            {/* ═══ 1. Risk Threshold Controls ═══════════════════════════════════ */}
            <Section icon={ShieldCheckIcon} title="Risk Threshold Controls" iconColor="text-emerald-400" delay={0}>
                <div className="space-y-6">
                    <RiskSlider label="Low Risk Threshold" value={lowThreshold} onChange={setLowThreshold} color="#10b981" disabled={!canModify} />
                    <RiskSlider label="Medium Risk Threshold" value={medThreshold} onChange={setMedThreshold} color="#f59e0b" disabled={!canModify} />
                    <RiskSlider label="High Risk Threshold" value={highThreshold} onChange={setHighThreshold} color="#ff003c" disabled={!canModify} />

                    {/* Live Preview Indicator */}
                    <div className="mt-4 rounded-xl border border-white/10 bg-black/20 p-4">
                        <p className="mb-3 text-[9px] font-black uppercase tracking-widest text-[var(--text-secondary)]">Live Preview</p>
                        <div className="flex items-center gap-1 h-3 rounded-full overflow-hidden">
                            <div className="h-full rounded-l-full bg-cyber-red/80 transition-all duration-500"
                                style={{ width: `${highThreshold}%` }} />
                            <div className="h-full bg-orange-500/80 transition-all duration-500"
                                style={{ width: `${medThreshold - highThreshold}%` }} />
                            <div className="h-full bg-amber-500/80 transition-all duration-500"
                                style={{ width: `${lowThreshold - medThreshold}%` }} />
                            <div className="h-full rounded-r-full bg-emerald-500/80 flex-1 transition-all duration-500" />
                        </div>
                        <div className="mt-2 flex justify-between text-[8px] font-mono text-[var(--text-secondary)]">
                            <span>Critical ≤ {highThreshold}</span>
                            <span>High ≤ {medThreshold}</span>
                            <span>Medium ≤ {lowThreshold}</span>
                            <span>Low &gt; {lowThreshold}</span>
                        </div>
                    </div>
                </div>
            </Section>

            {/* ═══ 2. AI Sensitivity ════════════════════════════════════════════ */}
            <Section icon={QuestionMarkCircleIcon} title="AI Sensitivity Configuration" iconColor="text-purple-400" delay={0.06}>
                <div className="space-y-4">
                    <div className="flex items-center gap-3">
                        <select
                            value={aiLevel}
                            onChange={e => canModify && setAiLevel(e.target.value)}
                            disabled={!canModify}
                            className={`flex-1 rounded-xl border border-[var(--border-color)] bg-[var(--bg-main)] px-4 py-3 text-sm font-mono text-[var(--text-secondary)] outline-none transition-all
                                ${canModify ? 'cursor-pointer hover:border-purple-500/30 focus:border-purple-500/50' : 'cursor-not-allowed opacity-50'}`}
                        >
                            {Object.keys(AI_LEVELS).map(l => <option key={l} className="bg-[var(--bg-main)] text-[var(--text-primary)]">{l}</option>)}
                        </select>
                        <button
                            onMouseEnter={() => setTooltipOpen(true)}
                            onMouseLeave={() => setTooltipOpen(false)}
                            className="rounded-xl border border-[var(--border-color)] p-3 text-[var(--text-secondary)] transition-all hover:border-purple-500/30 hover:text-purple-400"
                        >
                            <QuestionMarkCircleIcon className="h-5 w-5" />
                        </button>
                    </div>

                    {/* Tooltip / explanation */}
                    <AnimatePresence>
                        {tooltipOpen && (
                            <motion.div
                                initial={{ opacity: 0, y: -6 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -6 }}
                                className="rounded-xl border border-purple-500/20 bg-purple-500/5 px-4 py-3 text-xs font-mono text-[var(--text-secondary)]"
                            >
                                {AI_LEVELS[aiLevel]}
                            </motion.div>
                        )}
                    </AnimatePresence>

                    {/* Always-visible explanation ribbon */}
                    <div className="rounded-xl border border-[var(--border-color)] bg-black/20 px-4 py-3 text-[11px] font-mono text-[var(--text-secondary)]">
                        <span className="text-purple-400 font-black">{aiLevel}: </span>
                        {AI_LEVELS[aiLevel]}
                    </div>
                </div>
            </Section>

            {/* ═══ 3. Notification Settings ════════════════════════════════════ */}
            <Section icon={BellIcon} title="Notification Settings" iconColor="text-amber-400" delay={0.12}>
                <div className="space-y-5">
                    {[
                        { label: 'Email Alerts', sub: 'Send critical alerts to security@org.io', value: emailAlerts, set: setEmailAlerts, id: 'toggle-email' },
                        { label: 'SMS Alerts', sub: 'SMS to registered SOC team numbers', value: smsAlerts, set: setSmsAlerts, id: 'toggle-sms' },
                        { label: 'Push Notifications', sub: 'Browser and mobile push delivery', value: pushNotifs, set: setPushNotifs, id: 'toggle-push' },
                    ].map(({ label, sub, value, set, id }) => (
                        <div key={id} className="flex items-center justify-between gap-4 rounded-xl border border-white/5 bg-white/[0.02] px-4 py-3.5">
                            <div>
                                <p className={`text-sm font-semibold ${canModify ? 'text-[var(--text-primary)]' : 'text-[var(--text-secondary)]'}`}>{label}</p>
                                <p className="text-[10px] font-mono text-[var(--text-secondary)] mt-0.5">{sub}</p>
                            </div>
                            <Toggle id={id} enabled={value} onChange={set} disabled={!canModify} />
                        </div>
                    ))}
                </div>
            </Section>

            {/* ═══ 4. API & Integration ════════════════════════════════════════ */}
            <Section icon={KeyIcon} title="API & Integration" iconColor="" iconStyle={{ color: 'var(--highlight-accent)' }} delay={0.18}>
                <div className="space-y-5">
                    {/* API Key */}
                    <div>
                        <Label>API Key</Label>
                        <div className="flex items-center gap-2">
                            <div className="flex-1 flex items-center gap-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-main)] px-4 py-3">
                                <code className="flex-1 text-xs font-mono text-[var(--text-secondary)] truncate">
                                    {apiKeyVisible ? apiKey : maskedKey}
                                </code>
                                <button onClick={() => setApiKeyVisible(v => !v)} className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors">
                                    {apiKeyVisible ? <EyeSlashIcon className="h-4 w-4" /> : <EyeIcon className="h-4 w-4" />}
                                </button>
                            </div>
                            <button
                                onClick={handleCopyKey}
                                className={`shrink-0 rounded-xl border px-4 py-3 text-[10px] font-black uppercase tracking-wider transition-all duration-200
                                    ${keyCopied ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-400' : 'border-white/10 text-slate-400 hover:border-white/25 hover:text-white'}`}
                            >
                                {keyCopied ? '✓ Copied' : 'Copy'}
                            </button>
                            <button
                                onClick={handleRegenerate}
                                disabled={!canModify}
                                title={!canModify ? 'Insufficient permissions' : undefined}
                                className={`shrink-0 flex items-center gap-1.5 rounded-xl border px-4 py-3 text-[10px] font-black uppercase tracking-wider transition-all duration-200
                                    ${!canModify ? 'opacity-40 cursor-not-allowed border-white/5 text-slate-600' :
                                        keyRegenerated ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-400' : 'border-cyber-blue/30 bg-cyber-blue/10 text-cyber-blue hover:bg-cyber-blue/20'}`}
                            >
                                <ArrowPathIcon className={`h-3.5 w-3.5 ${keyRegenerated ? '' : 'animate-spin'}`} style={{ animationDuration: '2s' }} />
                                {keyRegenerated ? 'Regenerated!' : 'Regenerate'}
                            </button>
                        </div>
                    </div>

                    {/* Webhook */}
                    <div>
                        <Label>Webhook URL</Label>
                        <input
                            type="url"
                            value={webhookUrl}
                            onChange={e => canModify && setWebhookUrl(e.target.value)}
                            readOnly={!canModify}
                            className={`w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-main)] px-4 py-3 text-xs font-mono text-[var(--text-secondary)] outline-none transition-all
                                ${canModify ? 'hover:border-cyber-blue/30 focus:border-cyber-blue/50' : 'cursor-not-allowed opacity-50'}`}
                            placeholder="https://your-endpoint.io/webhook"
                        />
                    </div>
                </div>
            </Section>

            {/* ═══ 5. Theme Mode ═══════════════════════════════════════════════ */}
            <Section icon={SwatchIcon} title="Theme Mode" iconColor="text-violet-400" delay={0.24}>
                <div className="grid grid-cols-3 gap-3">
                    {THEMES.map(t => (
                        <button
                            key={t.id}
                            onClick={() => canModify && setTheme(t.id)}
                            disabled={!canModify}
                            className={`relative rounded-xl p-4 text-left ${!canModify ? 'opacity-50 cursor-not-allowed' : ''}`}
                            style={{
                                border: theme === t.id
                                    ? '2px solid var(--accent-border)'
                                    : '1px solid var(--border-color)',
                                boxShadow: theme === t.id ? 'var(--accent-glow)' : 'none',
                                transition: 'all 0.3s ease',
                            }}
                        >
                            <div className={`mb-3 h-10 rounded-lg border ${t.preview}`} />
                            <p
                                className="text-[10px] font-black uppercase tracking-widest"
                                style={{ color: theme === t.id ? 'var(--accent-primary)' : undefined }}
                            >
                                {theme === t.id ? t.label : <span className={t.text}>{t.label}</span>}
                            </p>
                            {theme === t.id && (
                                <div className="absolute top-2 right-2">
                                    <CheckCircleIcon className="h-4 w-4" style={{ color: 'var(--accent-primary)' }} />
                                </div>
                            )}
                        </button>
                    ))}
                </div>
            </Section>

            {/* ═══ 6. Advanced ═════════════════════════════════════════════════ */}
            <Section icon={ExclamationTriangleIcon} title="Advanced" iconColor="text-cyber-red" delay={0.30}>
                <div className="space-y-3">
                    {/* Action feedback toast */}
                    <AnimatePresence>
                        {actionFeedback && (
                            <motion.div
                                initial={{ opacity: 0, y: -10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -10 }}
                                className="flex items-center gap-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3"
                            >
                                <CheckCircleIcon className="h-4 w-4 text-emerald-400" />
                                <span className="text-xs font-mono text-emerald-400">{actionFeedback} — operation completed successfully.</span>
                            </motion.div>
                        )}
                    </AnimatePresence>

                    {[
                        { label: 'Backup Configuration', icon: CloudArrowUpIcon, desc: 'Export current settings as encrypted bundle', color: 'border-[var(--accent-border,rgba(0,229,255,0.4))] text-[var(--accent-primary)] hover:bg-[var(--accent-soft)]', action: 'Backup Configuration' },
                        { label: 'Restore Configuration', icon: CloudArrowDownIcon, desc: 'Import a previously saved settings bundle', color: 'text-amber-400 border-amber-500/30 hover:bg-amber-500/10', action: 'Restore Configuration' },
                        { label: 'Reset System', icon: ArrowPathIcon, desc: 'Revert all settings to factory defaults. Irreversible.', color: 'text-cyber-red border-cyber-red/30 hover:bg-cyber-red/10', action: 'System Reset' },
                    ].map(({ label, icon: Icon, desc, color, action }) => (
                        <div key={label} className="flex items-center gap-4 rounded-xl border border-white/5 bg-white/[0.02] px-4 py-3.5">
                            <div className="flex-1">
                                <p className={`text-sm font-semibold ${canModify ? 'text-[var(--text-primary)]' : 'text-[var(--text-secondary)]'}`}>{label}</p>
                                <p className="text-[10px] font-mono text-[var(--text-secondary)] mt-0.5">{desc}</p>
                            </div>
                            <div className="relative group/tip">
                                <motion.button
                                    whileTap={canModify ? { scale: 0.95 } : {}}
                                    onClick={() => handleAdvancedAction(action)}
                                    disabled={!canModify}
                                    className={`shrink-0 flex items-center gap-1.5 rounded-xl border px-4 py-2 text-[10px] font-black uppercase tracking-wider transition-all duration-200
                                        ${!canModify ? 'opacity-40 cursor-not-allowed border-[var(--border-color)] text-[var(--text-secondary)] brightness-75' : color}`}
                                >
                                    <Icon className="h-3.5 w-3.5" />{label}
                                </motion.button>
                                {!canModify && (
                                    <div className="pointer-events-none absolute -top-8 right-0 z-50 hidden group-hover/tip:block">
                                        <div className="rounded-lg border border-amber-500/30 bg-[var(--bg-main)] px-2.5 py-1 text-[9px] font-black uppercase tracking-widest text-amber-400 whitespace-nowrap">
                                            Insufficient permissions
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            </Section>

            {/* Save bar — only shown when user has modify permission */}
            {canModify && (
                <div className="sticky bottom-4 z-30">
                    <motion.div
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.4 }}
                        className="glass rounded-2xl px-6 py-4 flex items-center justify-between transition-all"
                        style={{
                            border: '1px solid var(--accent-border)',
                            boxShadow: 'var(--accent-glow)',
                        }}
                    >
                        <p className="text-[10px] font-mono uppercase tracking-widest text-[var(--text-secondary)]">
                            Unsaved changes — Apply to sync with policy engine
                        </p>
                        <div className="flex gap-3">
                            <button className="rounded-xl border border-white/10 px-5 py-2.5 text-[11px] font-black uppercase tracking-wider text-slate-400 hover:text-white hover:border-white/25 transition-all">
                                Discard
                            </button>
                            <motion.button
                                whileTap={{ scale: 0.96 }}
                                onClick={() => logAction('Apply Settings')}
                                className="rounded-xl px-5 py-2.5 text-[11px] font-black uppercase tracking-wider transition-all"
                                style={{
                                    border: '1px solid var(--accent-border)',
                                    background: 'var(--accent-soft)',
                                    color: 'var(--accent-primary)',
                                    boxShadow: 'var(--accent-glow)',
                                }}
                            >
                                Apply Settings
                            </motion.button>
                        </div>
                    </motion.div>
                </div>
            )}
        </motion.div>
    );
};

export default SystemSettings;
