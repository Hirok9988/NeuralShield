import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { XMarkIcon, FunnelIcon, CheckCircleIcon } from '@heroicons/react/24/outline';
import { useNotifications } from '../../context/NotificationContext';
import NotificationItem from './NotificationItem';

const NotificationPanel = ({ isOpen, onClose }) => {
    const { notifications, markAsRead, markAllAsRead } = useNotifications();
    const [filter, setFilter] = useState('all');

    const filteredNotifications = notifications.filter(n =>
        filter === 'all' ? true : n.type === filter
    );

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="fixed inset-0 z-[60] bg-black/60 backdrop-blur-sm"
                    />

                    {/* Panel */}
                    <motion.aside
                        initial={{ x: '100%' }}
                        animate={{ x: 0 }}
                        exit={{ x: '100%' }}
                        transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                        className="fixed right-0 top-0 z-[70] h-full w-full max-w-md border-l border-cyber-blue/20 glass shadow-2xl"
                    >
                        <div className="flex h-full flex-col">
                            {/* Header */}
                            <div className="flex items-center justify-between border-b border-[var(--border-color)] p-6">
                                <div className="flex items-center gap-3">
                                    <h2 className="text-xl font-black tracking-tight text-[var(--text-primary)] uppercase">
                                        Alert <span className="text-cyber-blue">Center</span>
                                    </h2>
                                </div>
                                <button
                                    onClick={onClose}
                                    className="rounded-full p-2 text-[var(--text-secondary)] transition-colors hover:bg-[var(--text-primary)]/10 hover:text-[var(--text-primary)]"
                                >
                                    <XMarkIcon className="h-6 w-6" />
                                </button>
                            </div>

                            {/* Controls */}
                            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border-color)]/30 bg-[var(--text-primary)]/5 p-4">
                                <div className="flex items-center gap-2">
                                    <FunnelIcon className="h-4 w-4 text-slate-500" />
                                    <select
                                        value={filter}
                                        onChange={(e) => setFilter(e.target.value)}
                                        className="bg-transparent text-xs font-bold text-[var(--text-secondary)] uppercase tracking-widest outline-none cursor-pointer"
                                    >
                                        <option value="all" className="bg-[var(--bg-primary)]">All Signals</option>
                                        <option value="critical" className="bg-[var(--bg-primary)]">Critical</option>
                                        <option value="warning" className="bg-[var(--bg-primary)]">Warnings</option>
                                        <option value="info" className="bg-[var(--bg-primary)]">Intelligence</option>
                                    </select>
                                </div>

                                <button
                                    onClick={markAllAsRead}
                                    className="flex items-center gap-2 text-xs font-bold text-cyber-blue uppercase tracking-widest transition-all hover:brightness-125"
                                >
                                    <CheckCircleIcon className="h-4 w-4" />
                                    Mark all as read
                                </button>
                            </div>

                            {/* List */}
                            <div className="flex-1 overflow-y-auto p-6 space-y-4 custom-scrollbar">
                                <AnimatePresence mode="popLayout">
                                    {filteredNotifications.length > 0 ? (
                                        filteredNotifications.map((n) => (
                                            <NotificationItem
                                                key={n.id}
                                                notification={n}
                                                onMarkRead={markAsRead}
                                            />
                                        ))
                                    ) : (
                                        <motion.div
                                            initial={{ opacity: 0 }}
                                            animate={{ opacity: 1 }}
                                            className="flex flex-col items-center justify-center pt-20 text-slate-600"
                                        >
                                            <FunnelIcon className="h-12 w-12 opacity-20" />
                                            <p className="mt-4 font-mono text-sm uppercase tracking-tighter">No signals detected</p>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </div>

                            {/* Footer Stat */}
                            <div className="border-t border-[var(--border-color)] p-4 text-center">
                                <p className="font-mono text-[10px] text-[var(--text-secondary)] opacity-60 uppercase tracking-[0.2em]">
                                    Encrypted Data Stream Active
                                </p>
                            </div>
                        </div>
                    </motion.aside>
                </>
            )}
        </AnimatePresence>
    );
};

export default NotificationPanel;
