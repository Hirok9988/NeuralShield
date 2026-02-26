import React from 'react';
import { motion } from 'framer-motion';
import {
    BellAlertIcon,
    ArrowTrendingUpIcon,
    ShieldExclamationIcon,
    FireIcon
} from '@heroicons/react/24/outline';

const eventIcons = {
    'anomaly': ShieldExclamationIcon,
    'spike': ArrowTrendingUpIcon,
    'trigger': FireIcon,
    'notification': BellAlertIcon,
};

const TimelineView = ({ events }) => {
    return (
        <div className="relative pl-8 space-y-8">
            {/* Vertical Line */}
            <div className="absolute left-[11px] top-2 bottom-2 w-0.5 bg-gradient-to-b from-cyber-blue via-cyber-red to-cyber-blue/20" />

            {events.map((event, i) => {
                const Icon = eventIcons[event.type] || BellAlertIcon;
                const isCritical = event.severity === 'critical';

                return (
                    <motion.div
                        key={i}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.1 }}
                        className="relative"
                    >
                        {/* Dot */}
                        <div className={`absolute -left-[30px] top-1 h-3.5 w-3.5 rounded-full border-2 border-slate-900 z-10 
              ${isCritical ? 'bg-cyber-red shadow-neon-red' : 'bg-cyber-blue shadow-neon-blue'}`}
                        />

                        <div className="glass rounded-xl border border-[var(--border-color)] p-4 hover:border-[var(--text-primary)]/20 transition-colors">
                            <div className="flex items-center justify-between mb-2">
                                <div className="flex items-center gap-2">
                                    <Icon className={`h-4 w-4 ${isCritical ? 'text-cyber-red' : 'text-cyber-blue'}`} />
                                    <span className="text-[10px] font-bold text-[var(--text-primary)] uppercase tracking-widest">{event.title}</span>
                                </div>
                                <span className="text-[10px] font-mono text-[var(--text-secondary)] opacity-60">{event.time}</span>
                            </div>
                            <p className="text-xs text-[var(--text-secondary)] opacity-80 italic">"{event.description}"</p>
                        </div>
                    </motion.div>
                );
            })}
        </div>
    );
};

export default TimelineView;
