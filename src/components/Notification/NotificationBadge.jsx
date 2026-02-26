import React from 'react';
import { BellIcon } from '@heroicons/react/24/outline';
import { motion, AnimatePresence } from 'framer-motion';

const NotificationBadge = ({ count, onClick }) => {
    return (
        <button
            onClick={onClick}
            className="relative group p-2 text-[var(--text-secondary)] transition-colors hover:text-cyber-blue"
        >
            <BellIcon className="h-6 w-6" />

            <AnimatePresence>
                {count > 0 && (
                    <motion.span
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        exit={{ scale: 0 }}
                        key={count} // Re-animate on count change
                        className="absolute top-1 right-1 flex h-4 w-4 items-center justify-center"
                    >
                        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-cyber-red opacity-75"></span>
                        <span className="relative inline-flex h-4 w-4 items-center justify-center rounded-full bg-cyber-red text-[10px] font-bold text-white">
                            {count > 9 ? '9+' : count}
                        </span>
                    </motion.span>
                )}
            </AnimatePresence>
        </button>
    );
};

export default NotificationBadge;
