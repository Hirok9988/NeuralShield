import React from 'react';
import { motion } from 'framer-motion';
import { ShieldExclamationIcon } from '@heroicons/react/24/outline';
import { useAuth } from '../context/AuthContext';

/**
 * ProtectedRoute – wraps a page and shows the AccessDenied view if the
 * current role does not have the required permission.
 *
 * @prop {string}      permission – the page/tab id to check (e.g. 'settings')
 * @prop {JSX.Element} children   – the actual page component to render
 */
const ProtectedRoute = ({ permission, children }) => {
    const { hasAccess, currentRole } = useAuth();

    // If access is granted, render the page normally.
    if (hasAccess(permission)) {
        return (
            <motion.div
                key={permission}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 14 }}
                transition={{ duration: 0.35, ease: 'easeOut' }}
            >
                {children}
            </motion.div>
        );
    }

    // ── Access Denied View ────────────────────────────────────────────────────
    return (
        <motion.div
            key="access-denied"
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.4, ease: 'easeOut' }}
            className="flex min-h-[60vh] flex-col items-center justify-center text-center gap-6"
        >
            {/* Pulsing icon with red glow rings */}
            <div className="relative flex items-center justify-center">
                {/* Outer glow ring — slowest pulse */}
                <motion.div
                    animate={{ scale: [1, 1.35, 1], opacity: [0.15, 0, 0.15] }}
                    transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
                    className="absolute h-32 w-32 rounded-full bg-cyber-red"
                />
                {/* Middle glow ring */}
                <motion.div
                    animate={{ scale: [1, 1.22, 1], opacity: [0.25, 0, 0.25] }}
                    transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut', delay: 0.4 }}
                    className="absolute h-24 w-24 rounded-full bg-cyber-red"
                />
                {/* Icon container */}
                <div className="relative flex h-20 w-20 items-center justify-center rounded-full border border-cyber-red/40 bg-cyber-red/10">
                    <motion.div
                        animate={{ rotate: [0, -6, 6, -6, 0] }}
                        transition={{ duration: 0.6, repeat: Infinity, repeatDelay: 2.5 }}
                    >
                        <ShieldExclamationIcon className="h-10 w-10 text-cyber-red" />
                    </motion.div>
                </div>
            </div>

            {/* Text block */}
            <div className="space-y-2">
                <h2 className="text-4xl font-black uppercase tracking-widest text-cyber-red">
                    Access Denied
                </h2>
                <p className="font-mono text-sm text-slate-500 max-w-sm">
                    Your current role <span className="text-white font-bold">({currentRole})</span> does not have permission to view this section.
                </p>
                <p className="font-mono text-xs text-slate-600 uppercase tracking-widest mt-1">
                    Contact your system administrator to request access.
                </p>
            </div>

            {/* Scanning line animation */}
            <div className="relative w-64 overflow-hidden rounded-full">
                <div className="h-px w-full bg-white/10" />
                <motion.div
                    animate={{ x: ['-100%', '200%'] }}
                    transition={{ duration: 1.8, repeat: Infinity, ease: 'linear' }}
                    className="absolute top-0 h-px w-1/3 bg-gradient-to-r from-transparent via-cyber-red to-transparent"
                />
            </div>

            {/* Error code block */}
            <p className="rounded-xl border border-cyber-red/20 bg-cyber-red/5 px-6 py-2 font-mono text-[10px] uppercase tracking-[0.2em] text-cyber-red">
                ERR_PERMISSION_DENIED · {permission.toUpperCase()} · ROLE:{currentRole.toUpperCase()}
            </p>
        </motion.div>
    );
};

export default ProtectedRoute;
