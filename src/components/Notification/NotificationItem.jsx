import React from 'react';
import { motion } from 'framer-motion';
import {
    ShieldExclamationIcon,
    ExclamationTriangleIcon,
    InformationCircleIcon,
    CheckIcon
} from '@heroicons/react/24/outline';

const severityConfig = {
    critical: {
        icon: ShieldExclamationIcon,
        color: 'text-cyber-red',
        bg: 'bg-cyber-red/10',
        border: 'border-cyber-red/30',
        glow: 'shadow-[0_0_10px_rgba(255,0,60,0.3)]',
        pulse: 'animate-pulse'
    },
    warning: {
        icon: ExclamationTriangleIcon,
        color: 'text-amber-500',
        bg: 'bg-amber-500/10',
        border: 'border-amber-500/30',
        glow: '',
        pulse: ''
    },
    info: {
        icon: InformationCircleIcon,
        color: 'text-cyber-blue',
        bg: 'bg-cyber-blue/10',
        border: 'border-cyber-blue/30',
        glow: '',
        pulse: ''
    }
};

const NotificationItem = ({ notification, onMarkRead }) => {
    const config = severityConfig[notification.type] || severityConfig.info;
    const Icon = config.icon;

    return (
        <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            className={`group relative flex gap-4 rounded-xl border p-4 transition-all duration-300 hover:brightness-125 ${config.bg} ${config.border} ${config.glow} ${notification.read ? 'opacity-50' : ''}`}
        >
            <div className={`mt-1 shrink-0 ${config.color} ${config.pulse}`}>
                <Icon className="h-6 w-6" />
            </div>

            <div className="flex-1 space-y-1">
                <div className="flex items-start justify-between">
                    <h4 className="font-bold text-[var(--text-primary)] uppercase text-xs tracking-wider">{notification.title}</h4>
                    <span className="text-[10px] text-[var(--text-secondary)] opacity-60 font-mono">
                        {new Date(notification.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                </div>
                <p className="text-sm text-[var(--text-secondary)] opacity-80 leading-relaxed">{notification.description}</p>

                {!notification.read && (
                    <button
                        onClick={() => onMarkRead(notification.id)}
                        className="mt-2 flex items-center gap-1 text-[10px] font-bold text-cyber-blue uppercase tracking-widest hover:underline"
                    >
                        <CheckIcon className="h-3 w-3" />
                        Mark as read
                    </button>
                )}
            </div>

            {!notification.read && notification.type === 'critical' && (
                <div className="absolute top-0 right-0 h-2 w-2 rounded-bl-lg bg-cyber-red" />
            )}
        </motion.div>
    );
};

export default NotificationItem;
