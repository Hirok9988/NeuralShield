import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useCyberState } from '../../context/CyberStateContext';
import {
    ServerIcon, ShieldCheckIcon, ExclamationTriangleIcon, BoltIcon
} from '@heroicons/react/24/outline';

const DeviceStatusBar = ({ devices }) => {
    const { riskLevel } = useCyberState();

    const total = devices.length;
    const active = devices.filter(d => d.status === 'Online').length;
    const suspicious = devices.filter(d => d.riskLevel === 'High' || d.riskLevel === 'Medium').length;
    const critical = devices.filter(d => d.riskLevel === 'Critical').length;

    const stats = [
        {
            id: 'total',
            label: 'Total Devices',
            value: total,
            icon: ServerIcon,
            color: 'text-slate-300',
            border: 'border-white/10',
            glow: '',
        },
        {
            id: 'active',
            label: 'Active Devices',
            value: active,
            icon: ShieldCheckIcon,
            color: 'text-emerald-400',
            border: 'border-emerald-500/20',
            glow: 'shadow-[0_0_20px_rgba(16,185,129,0.1)]',
        },
        {
            id: 'suspicious',
            label: 'Suspicious',
            value: suspicious,
            icon: ExclamationTriangleIcon,
            color: 'text-amber-400',
            border: 'border-amber-500/20',
            glow: suspicious > 0 ? 'shadow-[0_0_20px_rgba(245,158,11,0.15)]' : '',
        },
        {
            id: 'critical',
            label: 'Critical Alerts',
            value: critical,
            icon: BoltIcon,
            color: 'text-cyber-red',
            border: critical > 0 ? 'border-cyber-red/50' : 'border-white/10',
            glow: critical > 0 ? 'shadow-[0_0_30px_rgba(255,0,60,0.2)]' : '',
        },
    ];

    return (
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {stats.map((stat, i) => (
                <motion.div
                    key={stat.id}
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.08 }}
                    className={`glass relative overflow-hidden rounded-2xl border p-5 transition-all duration-500 ${stat.border} ${stat.glow}`}
                >
                    {/* Animated gradient border for critical */}
                    {stat.id === 'critical' && stat.value > 0 && (
                        <div className="absolute inset-0 rounded-2xl pointer-events-none"
                            style={{ background: 'linear-gradient(135deg, rgba(255,0,60,0.05) 0%, transparent 60%)' }}
                        />
                    )}

                    <div className="flex items-start justify-between">
                        <div>
                            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500">{stat.label}</p>
                            <AnimatePresence mode="popLayout">
                                <motion.p
                                    key={stat.value}
                                    initial={{ opacity: 0, y: 6 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className={`mt-1 text-3xl font-black tabular-nums ${stat.color}`}
                                >
                                    {stat.value}
                                </motion.p>
                            </AnimatePresence>
                        </div>
                        <div className={`rounded-xl p-2.5 ${stat.id === 'critical' && stat.value > 0 ? 'bg-cyber-red/10' : 'bg-white/5'}`}>
                            <stat.icon className={`h-6 w-6 ${stat.color} ${stat.id === 'critical' && stat.value > 0 ? 'animate-pulse' : ''}`} />
                        </div>
                    </div>

                    {/* Bottom progress bar */}
                    <div className="mt-3 h-1 w-full rounded-full bg-white/5 overflow-hidden">
                        <motion.div
                            className={`h-full rounded-full ${stat.id === 'active' ? 'bg-emerald-500' :
                                    stat.id === 'suspicious' ? 'bg-amber-500' :
                                        stat.id === 'critical' ? 'bg-cyber-red' :
                                            'bg-cyber-blue'
                                }`}
                            animate={{ width: total > 0 ? `${(stat.value / total) * 100}%` : '0%' }}
                            transition={{ duration: 0.8, ease: 'easeOut' }}
                        />
                    </div>
                </motion.div>
            ))}
        </div>
    );
};

export default DeviceStatusBar;
