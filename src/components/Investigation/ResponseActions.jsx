import React from 'react';
import { motion } from 'framer-motion';
import {
    ShieldCheckIcon,
    LockClosedIcon,
    MagnifyingGlassIcon,
    CloudArrowUpIcon,
    CheckBadgeIcon,
    LockClosedIcon as LockIcon
} from '@heroicons/react/24/outline';
import { useAuth } from '../../context/AuthContext';

const ResponseActions = ({ onAction, status }) => {
    const { hasAccess } = useAuth();
    const isResolved = status === 'Resolved';

    // Gate all response protocol actions on this permission
    const canResolve = hasAccess('resolve_incident');

    const actions = [
        { id: 'isolate', label: 'Isolate Device', icon: LockClosedIcon, color: 'text-cyber-red', glow: 'shadow-neon-red/20', border: 'border-cyber-red/30' },
        { id: 'audit', label: 'Security Audit', icon: MagnifyingGlassIcon, color: 'text-amber-500', glow: 'shadow-amber-500/20', border: 'border-amber-500/30' },
        { id: 'monitor', label: 'Increase Logs', icon: ShieldCheckIcon, color: 'text-cyber-blue', glow: 'shadow-neon-blue/20', border: 'border-cyber-blue/30' },
        { id: 'patch', label: 'Deploy Patch', icon: CloudArrowUpIcon, color: 'text-emerald-500', glow: 'shadow-emerald-500/20', border: 'border-emerald-500/30' },
    ];

    if (isResolved) {
        return (
            <div className="glass rounded-2xl border border-emerald-500/30 bg-emerald-500/5 p-8 flex flex-col items-center justify-center text-center space-y-4">
                <div className="rounded-full bg-emerald-500/20 p-4">
                    <CheckBadgeIcon className="h-12 w-12 text-emerald-500" />
                </div>
                <h3 className="text-xl font-black text-[var(--text-primary)] uppercase italic">Incident Resolved</h3>
                <p className="text-xs text-[var(--text-secondary)] opacity-80 max-w-xs">All response protocols were successfully executed. Threat neutralized and node integrity restored.</p>

                {/* Re-open — also gated on resolve_incident permission */}
                <button
                    onClick={() => canResolve && onAction('reopen')}
                    disabled={!canResolve}
                    title={!canResolve ? 'Insufficient permissions' : undefined}
                    className={`text-[10px] font-bold uppercase tracking-[0.2em] transition-colors
                         ${canResolve
                            ? 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer'
                            : 'text-[var(--text-secondary)] opacity-30 cursor-not-allowed'
                        }`}
                >
                    {!canResolve && <LockIcon className="inline h-3 w-3 mr-1" />}
                    Re-open Investigation?
                </button>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Permission notice banner */}
            {!canResolve && (
                <div className="flex items-center gap-2 rounded-xl border border-amber-500/20 bg-amber-500/5 px-4 py-2.5">
                    <LockClosedIcon className="h-3.5 w-3.5 text-amber-500 shrink-0" />
                    <p className="text-[10px] font-mono text-amber-500 uppercase tracking-widest">
                        View-only — insufficient permissions to execute protocols
                    </p>
                </div>
            )}

            <h4 className="text-[10px] font-bold text-[var(--text-secondary)] opacity-60 uppercase tracking-[0.2em]">Response Protocols</h4>

            <div className="grid grid-cols-2 gap-4">
                {actions.map((action) => (
                    <div key={action.id} className="relative group/tip">
                        <motion.button
                            whileHover={canResolve ? { scale: 1.05, y: -2 } : {}}
                            whileTap={canResolve ? { scale: 0.95 } : {}}
                            onClick={() => canResolve && onAction(action.id)}
                            disabled={!canResolve}
                            className={`w-full flex flex-col items-center justify-center p-6 rounded-2xl glass border transition-all duration-300
                                 ${canResolve
                                    ? `${action.border} hover:${action.glow} group`
                                    : 'border-[var(--border-color)]/20 opacity-50 cursor-not-allowed brightness-75'
                                }`}
                        >
                            <action.icon className={`h-8 w-8 mb-3 transition-transform ${canResolve ? 'group-hover:scale-110' : ''} ${canResolve ? action.color : 'text-[var(--text-secondary)]'}`} />
                            <span className={`text-[10px] font-black uppercase tracking-widest ${canResolve ? 'text-[var(--text-primary)]' : 'text-[var(--text-secondary)]'}`}>
                                {action.label}
                            </span>
                        </motion.button>

                        {/* Tooltip shown on hover when disabled */}
                        {!canResolve && (
                            <div className="pointer-events-none absolute -top-8 left-1/2 -translate-x-1/2 z-50 hidden group-hover/tip:block">
                                <div className="rounded-lg border border-amber-500/30 bg-[#0b0f1a] px-2.5 py-1 text-[9px] font-black uppercase tracking-widest text-amber-400 whitespace-nowrap">
                                    Insufficient permissions
                                </div>
                            </div>
                        )}
                    </div>
                ))}
            </div>

            <div className="p-4 rounded-xl border border-[var(--border-color)]/30 bg-[var(--text-primary)]/5">
                <div className="flex items-center gap-2 mb-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-amber-500 animate-pulse" />
                    <span className="text-[10px] font-bold text-[var(--text-primary)] uppercase tracking-widest">Protocol Recommendation</span>
                </div>
                <p className="text-[10px] text-[var(--text-secondary)] opacity-60 italic">"Based on current risk escalation, device isolation is heavily recommended to prevent lateral movement."</p>
            </div>
        </div>
    );
};

export default ResponseActions;
