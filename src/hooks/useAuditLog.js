import { useState, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNotifications } from '../context/NotificationContext';

/**
 * useAuditLog — Audit trail hook for Admin-level destructive actions.
 *
 * When an Admin performs a significant action (quarantine, reset trust,
 * change setting), this hook pushes a structured log entry into both:
 *  - The notifications panel (as an 'info' notification)
 *  - A local audit log array (accessible via `auditEntries`)
 *
 * Usage: const { logAction } = useAuditLog();
 *        logAction('Quarantine', 'NODE-003');
 */
const useAuditLog = () => {
    const { currentRole } = useAuth();
    const { addNotification } = useNotifications();
    const [auditEntries, setAuditEntries] = useState([]);

    /**
     * Push a structured audit entry.
     * @param {string} action  – Human-readable action label (e.g. 'Quarantine')
     * @param {string} target  – What the action was performed on (e.g. 'NODE-003')
     */
    const logAction = useCallback((action, target = '') => {
        const timestamp = new Date().toISOString().replace('T', ' ').slice(0, 19);
        const entry = {
            id: Date.now(),
            message: `ADMIN ACTION: ${action}${target ? ` on ${target}` : ''} performed by ${currentRole}`,
            timestamp,
            role: currentRole,
            action,
            target,
        };

        // Append to local log (most recent first)
        setAuditEntries(prev => [entry, ...prev].slice(0, 100));

        // Also surface in the notification panel so it's visible in the UI
        addNotification({
            type: 'info',
            title: `AUDIT: ${action.toUpperCase()}`,
            description: `${entry.message} at ${timestamp}`,
        });
    }, [currentRole, addNotification]);

    return { logAction, auditEntries };
};

export default useAuditLog;
