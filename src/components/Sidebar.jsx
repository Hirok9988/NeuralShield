import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Square2StackIcon,
    CpuChipIcon,
    ExclamationTriangleIcon,
    GlobeAltIcon,
    UsersIcon,
    ChartBarIcon,
    Cog6ToothIcon,
    ChevronRightIcon,
} from '@heroicons/react/24/outline';
import { useAuth } from '../context/AuthContext';

// All possible sidebar items — filtered at render time by RBAC
const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: Square2StackIcon },
    { id: 'monitoring', label: 'Monitoring', icon: CpuChipIcon },
    { id: 'investigation', label: 'Investigation', icon: ExclamationTriangleIcon },
    { id: 'intelligence', label: 'Intelligence', icon: GlobeAltIcon },
    { id: 'management', label: 'Management', icon: UsersIcon },
    { id: 'reports', label: 'Reports', icon: ChartBarIcon },
    { id: 'settings', label: 'Settings', icon: Cog6ToothIcon },
];

const Sidebar = ({ activeItem, onNavigate, theme = 'dark' }) => {
    const [isExpanded, setIsExpanded] = useState(false);
    const { hasAccess } = useAuth();
    const isDark = theme !== 'light';

    // Active button style — fully driven by CSS variables set in index.css
    const activeStyle = {
        background: 'var(--sidebar-active-bg)',
        color: 'var(--sidebar-active-text)',
        boxShadow: 'var(--sidebar-active-glow)',
        transition: 'all 0.3s ease',
    };

    // Active indicator bar (left accent line)
    const barStyle = {
        background: 'var(--sidebar-active-text)',     // matches text color
        boxShadow: isDark ? 'var(--sidebar-active-glow)' : 'none',
    };

    // Active icon glow — only in dark mode
    const activeIconStyle = isDark
        ? { filter: 'drop-shadow(0 0 8px var(--sidebar-active-text))' }
        : { filter: 'none' };

    const visibleItems = menuItems.filter(item => hasAccess(item.id));

    return (
        <motion.aside
            initial={false}
            animate={{ width: isExpanded ? 260 : 80 }}
            onMouseEnter={() => setIsExpanded(true)}
            onMouseLeave={() => setIsExpanded(false)}
            transition={{ duration: 0.4, ease: 'easeInOut' }}
            className="fixed left-0 top-16 z-40 h-[calc(100vh-64px)] overflow-hidden border-r border-[var(--border-color)] glass transition-all duration-500"
        >
            <div className="flex h-full flex-col py-6">
                <nav className="flex-1 space-y-2 px-3">
                    {visibleItems.map((item) => {
                        const isActive = activeItem === item.id;
                        return (
                            <button
                                key={item.id}
                                onClick={() => onNavigate(item.id)}
                                className="group relative flex w-full items-center rounded-xl p-3 transition-all duration-300"
                                style={
                                    isActive
                                        ? activeStyle
                                        : undefined
                                }
                                // Inactive state uses Tailwind (hover untouched)
                                data-inactive={!isActive || undefined}
                            >
                                {/* Inactive state class applied via className only when not active */}
                                {!isActive && (
                                    <style>{`
                                        button[data-inactive]:hover {
                                            background: rgba(var(--text-primary-rgb, 30,41,59), 0.05);
                                        }
                                    `}</style>
                                )}

                                {/* Icon */}
                                <div
                                    className={`flex shrink-0 items-center justify-center ${!isActive ? 'text-[var(--text-secondary)]' : ''}`}
                                >
                                    <item.icon
                                        className="h-6 w-6"
                                        style={isActive ? activeIconStyle : undefined}
                                    />
                                </div>

                                {/* Label */}
                                <AnimatePresence>
                                    {isExpanded && (
                                        <motion.span
                                            initial={{ opacity: 0, x: -10 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            exit={{ opacity: 0, x: -10 }}
                                            className={`ml-4 whitespace-nowrap font-medium ${!isActive ? 'text-[var(--text-secondary)] group-hover:text-[var(--text-primary)]' : ''}`}
                                        >
                                            {item.label}
                                        </motion.span>
                                    )}
                                </AnimatePresence>

                                {/* Active indicator bar */}
                                {isActive && (
                                    <div
                                        className="absolute left-0 h-6 w-[2px]"
                                        style={barStyle}
                                    />
                                )}

                                {/* Expand chevron (inactive only) */}
                                {isExpanded && !isActive && (
                                    <ChevronRightIcon className="ml-auto h-4 w-4 text-[var(--text-secondary)] opacity-0 transition-opacity group-hover:opacity-100" />
                                )}
                            </button>
                        );
                    })}
                </nav>

                {/* Footer */}
                {isExpanded && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="mt-auto px-6 py-4 text-xs font-mono tracking-tighter text-slate-500 uppercase"
                    >
                        System Status: <span className="text-emerald-500">Secure</span>
                    </motion.div>
                )}
            </div>
        </motion.aside>
    );
};

export default Sidebar;
