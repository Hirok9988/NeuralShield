import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ExclamationTriangleIcon, XMarkIcon, ShieldExclamationIcon } from '@heroicons/react/24/outline';

/**
 * ConfirmModal – Cyber-themed glassmorphism confirmation dialog.
 * Props:
 *   isOpen, onConfirm, onCancel, title, description, confirmLabel, isDestructive
 */
const ConfirmModal = ({ isOpen, onConfirm, onCancel, title, description, confirmLabel = 'Confirm', isDestructive = false }) => {
    // Close on Escape key
    useEffect(() => {
        const handler = (e) => { if (e.key === 'Escape') onCancel?.(); };
        if (isOpen) document.addEventListener('keydown', handler);
        return () => document.removeEventListener('keydown', handler);
    }, [isOpen, onCancel]);

    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-[200] flex items-center justify-center">
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="absolute inset-0 bg-black/70 backdrop-blur-md"
                        onClick={onCancel}
                    />

                    {/* Modal Card */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.85, y: 30 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.85, y: 30 }}
                        transition={{ type: 'spring', damping: 22, stiffness: 280 }}
                        className={`relative z-10 w-full max-w-sm mx-4 glass rounded-2xl border overflow-hidden
                            ${isDestructive
                                ? 'border-cyber-red/40 shadow-[0_0_60px_rgba(255,0,60,0.2)]'
                                : 'border-[var(--border-color)] shadow-[0_0_40px_rgba(0,246,255,0.1)]'
                            }`}
                    >
                        {/* Top warning pulse strip */}
                        {isDestructive && (
                            <div className="absolute top-0 left-0 right-0 h-0.5 bg-cyber-red animate-pulse" />
                        )}

                        <div className="p-8">
                            {/* Icon */}
                            <div className={`mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full
                                ${isDestructive ? 'bg-cyber-red/10 ring-1 ring-cyber-red/30' : 'bg-cyber-blue/10 ring-1 ring-cyber-blue/30'}`}>
                                {isDestructive ? (
                                    <motion.div
                                        animate={{ rotate: [0, -8, 8, -8, 0] }}
                                        transition={{ repeat: Infinity, repeatDelay: 2, duration: 0.5 }}
                                    >
                                        <ExclamationTriangleIcon className="h-8 w-8 text-cyber-red" />
                                    </motion.div>
                                ) : (
                                    <ShieldExclamationIcon className="h-8 w-8 text-cyber-blue" />
                                )}
                            </div>

                            {/* Title */}
                            <h3 className={`text-center text-lg font-black uppercase tracking-widest
                                ${isDestructive ? 'text-cyber-red' : 'text-[var(--text-primary)]'}`}>
                                {title}
                            </h3>

                            {/* Description */}
                            <p className="mt-3 text-center text-sm text-[var(--text-secondary)] leading-relaxed font-mono">
                                {description}
                            </p>

                            {/* Actions */}
                            <div className="mt-8 flex gap-3">
                                <button
                                    onClick={onCancel}
                                    className="flex-1 rounded-xl border border-[var(--border-color)] py-2.5 text-xs font-black uppercase tracking-widest text-[var(--text-secondary)] glass transition-all hover:border-[var(--text-primary)]/20 hover:text-[var(--text-primary)]"
                                >
                                    Cancel
                                </button>
                                <motion.button
                                    whileTap={{ scale: 0.96 }}
                                    onClick={onConfirm}
                                    className={`flex-1 rounded-xl py-2.5 text-xs font-black uppercase tracking-widest transition-all
                                        ${isDestructive
                                            ? 'bg-cyber-red/20 text-cyber-red border border-cyber-red/40 hover:bg-cyber-red/30 shadow-[0_0_20px_rgba(255,0,60,0.2)]'
                                            : 'bg-cyber-blue/20 text-cyber-blue border border-cyber-blue/40 hover:bg-cyber-blue/30 shadow-[0_0_20px_rgba(0,246,255,0.15)]'
                                        }`}
                                >
                                    {confirmLabel}
                                </motion.button>
                            </div>
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
};

export default ConfirmModal;
