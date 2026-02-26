import React, { createContext, useContext, useState, useCallback } from 'react';

// ── Permission Matrix ──────────────────────────────────────────────────────────
// Maps each role to an array of accessible page/feature IDs AND action-level
// permission keys. hasAccess() checks both transparently — no logic change needed.
const PERMISSION_MATRIX = {
    Admin: [
        // ── Page Access ──
        'dashboard', 'monitoring', 'investigation', 'intelligence',
        'management', 'reports', 'settings',
        // ── Action-Level Permissions ──
        'view_management',   // can see management section
        'modify_device',     // can quarantine / block / reset devices
        'quarantine_device', // can specifically quarantine
        'change_settings',   // can modify settings fields
        'resolve_incident',  // can resolve / isolate incidents
    ],
    Analyst: [
        // ── Page Access ──
        'dashboard', 'monitoring', 'investigation', 'intelligence', 'reports',
        // ── Action-Level Permissions ──
        'view_management',   // can see management section (read-only)
        'resolve_incident',  // analysts can resolve incidents
        // (no modify_device, quarantine_device, change_settings)
    ],
    Viewer: [
        // ── Page Access ──
        'dashboard', 'monitoring', 'reports',
        // ── Action-Level Permissions ──
        // Viewers are read-only — no action permissions granted
    ],
};

// Role display metadata for UI
export const ROLES = ['Admin', 'Analyst', 'Viewer'];

export const ROLE_BADGES = {
    Admin: {
        color: 'text-cyber-blue',
        bg: 'bg-cyber-blue/10',
        border: 'border-cyber-blue/30',
        // CSS-variable overrides for theme-aware styling
        cssVars: {
            color: 'var(--accent-primary)',
            background: 'var(--accent-soft)',
            borderColor: 'var(--accent-border)',
        },
    },
    Analyst: { color: 'text-amber-400', bg: 'bg-amber-400/10', border: 'border-amber-400/30', cssVars: null },
    Viewer: { color: 'text-emerald-400', bg: 'bg-emerald-400/10', border: 'border-emerald-400/30', cssVars: null },
};

// ── Context ────────────────────────────────────────────────────────────────────
const AuthContext = createContext(null);

/**
 * AuthProvider – wraps the app and exposes role-based access helpers.
 * Does NOT touch CyberStateContext logic.
 */
export const AuthProvider = ({ children }) => {
    const [currentRole, setCurrentRole] = useState('Admin');

    /**
     * Switch the active role. Only accepts known roles.
     * Triggers instant sidebar and route permission re-evaluation.
     */
    const switchRole = useCallback((role) => {
        if (ROLES.includes(role)) setCurrentRole(role);
    }, []);

    /**
     * Check whether the current role has access to a given permission/page ID.
     * @param {string} permission – matches a sidebar tab ID (e.g. 'monitoring')
     * @returns {boolean}
     */
    const hasAccess = useCallback((permission) => {
        return (PERMISSION_MATRIX[currentRole] ?? []).includes(permission);
    }, [currentRole]);

    /** Return all permissions for the current role (used by Sidebar to filter). */
    const allPermissions = PERMISSION_MATRIX[currentRole] ?? [];

    return (
        <AuthContext.Provider value={{ currentRole, switchRole, hasAccess, allPermissions }}>
            {children}
        </AuthContext.Provider>
    );
};

/** Convenience hook */
export const useAuth = () => {
    const ctx = useContext(AuthContext);
    if (!ctx) throw new Error('useAuth must be used within an AuthProvider');
    return ctx;
};
