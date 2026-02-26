import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    LockClosedIcon, NoSymbolIcon, ArrowPathIcon,
    DocumentTextIcon, ShieldCheckIcon
} from '@heroicons/react/24/outline';
import ConfirmModal from './ConfirmModal';
import { useAuth } from '../../context/AuthContext';

const RISK_STYLE = {
    Low: { text: 'text-emerald-400', badge: 'bg-emerald-500/10 border-emerald-500/30', dot: 'bg-emerald-500' },
    Medium: { text: 'text-amber-400', badge: 'bg-amber-500/10 border-amber-500/30', dot: 'bg-amber-500' },
    High: { text: 'text-orange-400', badge: 'bg-orange-500/10 border-orange-500/30', dot: 'bg-orange-500' },
    Critical: { text: 'text-cyber-red', badge: 'bg-cyber-red/10 border-cyber-red/30', dot: 'bg-cyber-red' },
};

const DeviceControlCard = ({ device, onAction }) => {
    const [modal, setModal] = useState(null);
    const { hasAccess } = useAuth();
    const risk = RISK_STYLE[device.riskLevel] || RISK_STYLE.Low;

    // Permission flags — checked once and passed to each action button
    const canModify = hasAccess('modify_device');     // block + reset
    const canQuarantine = hasAccess('quarantine_device'); // quarantine specifically

    const actions = [
        {
            id: 'quarantine',
            label: 'Quarantine',
            icon: LockClosedIcon,
            color: 'text-cyber-red hover:bg-cyber-red/10 hover:border-cyber-red/40',
            destructive: true,
            permitted: canQuarantine,
            description: `Isolate ${device.name} from all network segments. This will terminate active sessions.`,
        },
        {
            id: 'block',
            label: 'Block Network',
            icon: NoSymbolIcon,
            color: 'text-orange-400 hover:bg-orange-500/10 hover:border-orange-500/40',
            destructive: true,
            permitted: canModify,
            description: `Block all inbound/outbound traffic for ${device.name}. Existing connections will be dropped immediately.`,
        },
        {
            id: 'reset',
            label: 'Reset Trust',
            icon: ArrowPathIcon,
            color: 'text-cyber-blue hover:bg-cyber-blue/10 hover:border-cyber-blue/40',
            destructive: false,
            permitted: canModify,
            description: `Reset the trust score for ${device.name} to the baseline value (50). This cannot be undone automatically.`,
        },
        {
            id: 'logs',
            label: 'View Logs',
            icon: DocumentTextIcon,
            color: 'text-[var(--text-primary)] hover:bg-[var(--text-primary)]/10 hover:border-[var(--text-primary)]/30',
            destructive: false,
            permitted: true, // everyone can view logs
            description: null,
        },
    ];

    const handleActionClick = (action) => {
        if (action.id === 'logs') {
            onAction(device.id, 'logs');
            return;
        }
        setModal({
            action: action.id,
            label: action.label,
            description: action.description,
            isDestructive: action.destructive,
        });
    };

    const handleConfirm = () => {
        onAction(device.id, modal.action);
        setModal(null);
    };

    // Card border and glow based on state
    const cardStyle =
        device.state === 'quarantined'
            ? 'border-cyber-red/60 shadow-[0_0_30px_rgba(255,0,60,0.25)] bg-cyber-red/5'
            : device.state === 'blocked'
                ? 'border-orange-500/50 shadow-[0_0_20px_rgba(249,115,22,0.15)] bg-orange-500/5'
                : device.state === 'restored'
                    ? 'border-emerald-500/50 shadow-[0_0_20px_rgba(16,185,129,0.2)] bg-emerald-500/5'
                    : 'border-[var(--border-color)]';

    const shakeAnim =
        device.state === 'quarantined'
            ? { x: [0, -6, 6, -6, 6, -4, 4, 0] }
            : {};

    return (
        <>
            <motion.div
                layout
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{
                    opacity: 1,
                    scale: 1,
                    ...shakeAnim,
                }}
                transition={
                    device.state === 'quarantined'
                        ? { type: 'tween', duration: 0.5, times: [0, .1, .2, .3, .4, .5, .6, .7] }
                        : { duration: 0.3 }
                }
                className={`glass rounded-2xl border p-5 flex flex-col gap-4 transition-all duration-500 ${cardStyle}`}
            >
                {/* Header */}
                <div className="flex items-start justify-between gap-2">
                    <div>
                        <div className="flex items-center gap-2">
                            <span className={`h-2 w-2 rounded-full ${risk.dot} ${device.state !== 'offline' ? 'animate-pulse' : ''}`} />
                            <h3 className="text-sm font-black text-[var(--text-primary)] tracking-wide">{device.name}</h3>
                        </div>
                        <p className="mt-0.5 text-[10px] font-mono text-[var(--text-secondary)]">{device.id} · {device.ip}</p>
                    </div>

                    {/* State badge */}
                    {device.state && device.state !== 'normal' && (
                        <motion.span
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            className={`shrink-0 rounded-full border px-2 py-0.5 text-[9px] font-black uppercase tracking-widest
                                ${device.state === 'quarantined' ? 'text-cyber-red bg-cyber-red/10 border-cyber-red/30' :
                                    device.state === 'blocked' ? 'text-orange-400 bg-orange-500/10 border-orange-500/30' :
                                        device.state === 'restored' ? 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30' : ''
                                }`}
                        >
                            {device.state === 'quarantined' ? '⚠ Quarantined' :
                                device.state === 'blocked' ? '⛔ Blocked' :
                                    device.state === 'restored' ? '✓ Restored' : ''}
                        </motion.span>
                    )}
                </div>

                {/* Trust Score Bar */}
                <div>
                    <div className="flex justify-between items-center mb-1.5">
                        <span className="text-[9px] font-mono uppercase tracking-[0.2em] text-[var(--text-secondary)]">Trust Score</span>
                        <span className={`text-sm font-black tabular-nums ${risk.text}`}>{device.trustScore}</span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-[var(--text-primary)]/5 overflow-hidden">
                        <motion.div
                            className={`h-full rounded-full ${device.trustScore >= 70 ? 'bg-emerald-500' :
                                device.trustScore >= 40 ? 'bg-amber-500' :
                                    'bg-cyber-red'
                                }`}
                            animate={{ width: `${device.trustScore}%` }}
                            transition={{ duration: 0.8, ease: 'easeOut' }}
                        />
                    </div>
                </div>

                {/* Risk Level */}
                <div className="flex items-center gap-2">
                    <span className="text-[9px] font-mono uppercase tracking-widest text-[var(--text-secondary)]">Risk:</span>
                    <span className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[9px] font-black uppercase tracking-widest ${risk.badge} ${risk.text}`}>
                        {device.riskLevel === 'Critical' && <span className="h-1.5 w-1.5 rounded-full bg-cyber-red animate-ping" />}
                        {device.riskLevel}
                    </span>
                    <span className="text-[9px] font-mono text-[var(--text-secondary)] opacity-60 ml-auto">{device.type}</span>
                </div>

                {/* Action Buttons */}
                <div className="grid grid-cols-2 gap-2 pt-1 border-t border-[var(--border-color)]/10">
                    {actions.map(action => {
                        // Combine device-state disable + RBAC permission disable
                        const stateDisabled = device.state === 'quarantined' && action.id !== 'logs';
                        const isDisabled = stateDisabled || !action.permitted;

                        return (
                            <div key={action.id} className="relative group/tip">
                                <button
                                    onClick={() => !isDisabled && handleActionClick(action)}
                                    disabled={isDisabled}
                                    className={`w-full flex items-center gap-1.5 rounded-xl border border-[var(--border-color)] px-3 py-2 text-[10px] font-black uppercase tracking-wider transition-all duration-200
                                        ${isDisabled
                                            ? 'opacity-40 cursor-not-allowed brightness-75 text-[var(--text-secondary)]'
                                            : action.color
                                        }`}
                                >
                                    <action.icon className="h-3.5 w-3.5 shrink-0" />
                                    {action.label}
                                </button>

                                {/* Hover tooltip when permission-denied */}
                                {!action.permitted && (
                                    <div className="pointer-events-none absolute -top-8 left-1/2 -translate-x-1/2 z-50 hidden group-hover/tip:block">
                                        <div className="rounded-lg border border-amber-500/30 bg-[#0b0f1a] px-2.5 py-1 text-[9px] font-black uppercase tracking-widest text-amber-400 whitespace-nowrap shadow-lg">
                                            Insufficient permissions
                                        </div>
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            </motion.div>

            {/* Confirmation Modal */}
            <ConfirmModal
                isOpen={!!modal}
                onCancel={() => setModal(null)}
                onConfirm={handleConfirm}
                title={modal?.label ?? ''}
                description={modal?.description ?? ''}
                confirmLabel={modal?.label ?? 'Confirm'}
                isDestructive={modal?.isDestructive ?? false}
            />
        </>
    );
};

export default DeviceControlCard;
