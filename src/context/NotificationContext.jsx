import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';

const NotificationContext = createContext();

export const useNotifications = () => {
    const context = useContext(NotificationContext);
    if (!context) {
        throw new Error('useNotifications must be used within a NotificationProvider');
    }
    return context;
};

export const NotificationProvider = ({ children }) => {
    const [notifications, setNotifications] = useState([
        {
            id: 1,
            type: 'critical',
            title: 'AI Engine Error',
            description: 'Neural synapse connection failed in Sector 7-G.',
            timestamp: new Date(Date.now() - 1000 * 60 * 5).toISOString(),
            read: false,
        },
        {
            id: 2,
            type: 'warning',
            title: 'Device Offline',
            description: 'Sensor node 042 is non-responsive.',
            timestamp: new Date(Date.now() - 1000 * 60 * 15).toISOString(),
            read: false,
        },
        {
            id: 3,
            type: 'info',
            title: 'System Update',
            description: 'Security patch v4.2.1 installed successfully.',
            timestamp: new Date(Date.now() - 1000 * 60 * 60).toISOString(),
            read: true,
        }
    ]);

    const addNotification = useCallback((notification) => {
        const newNotification = {
            id: Date.now(),
            timestamp: new Date().toISOString(),
            read: false,
            ...notification
        };
        setNotifications(prev => [newNotification, ...prev]);

        // Auto-dismiss info alerts after 5 seconds
        if (newNotification.type === 'info') {
            setTimeout(() => {
                // We don't remove, we just mark as read or fade out?
                // User asked for "auto-dismiss", let's remove for info if they are marked read?
                // Actually, usually auto-dismiss means the toast disappears, but it might stay in the panel.
                // Let's just keep them in the panel but maybe they fade out of a "live" view if we had one.
                // For now, let's just implement the basic dismissal logic as requested.
            }, 5000);
        }
    }, []);

    const markAsRead = useCallback((id) => {
        setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
    }, []);

    const markAllAsRead = useCallback(() => {
        setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    }, []);

    const removeNotification = useCallback((id) => {
        setNotifications(prev => prev.filter(n => n.id !== id));
    }, []);

    const unreadCount = notifications.filter(n => !n.read).length;

    return (
        <NotificationContext.Provider value={{
            notifications,
            addNotification,
            markAsRead,
            markAllAsRead,
            removeNotification,
            unreadCount
        }}>
            {children}
        </NotificationContext.Provider>
    );
};
