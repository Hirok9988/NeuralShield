import React, { useState } from 'react';
import { SunIcon, MoonIcon, ShieldCheckIcon, ChevronDownIcon } from '@heroicons/react/24/outline';
import NotificationBadge from './Notification/NotificationBadge';
import { useNotifications } from '../context/NotificationContext';
import { useCyberState } from '../context/CyberStateContext';
import { useAuth, ROLES, ROLE_BADGES } from '../context/AuthContext';

const Navbar = ({ theme, toggleTheme, onNotificationToggle }) => {
    const { unreadCount } = useNotifications();
    const { riskLevel } = useCyberState();
    const { currentRole, switchRole } = useAuth();
    const [roleDropdownOpen, setRoleDropdownOpen] = useState(false);

    const isCritical = riskLevel === 'Critical';
    const badge = ROLE_BADGES[currentRole];

    return (
        <header className="fixed top-0 left-0 right-0 z-50 h-16 w-full">
            {/* Animated Gradient Border */}
            <div className={`absolute bottom-0 left-0 right-0 h-[2px] transition-colors duration-500 ${isCritical ? 'bg-cyber-red shadow-[0_0_15px_#ff003c]' : 'bg-gradient-to-r from-cyber-blue via-cyber-red to-cyber-blue animate-gradient-x'}`} />

            <nav className="glass flex h-full items-center justify-between px-6">
                {/* Logo */}
                <div className="flex items-center space-x-3">
                    <div className="relative">
                        <ShieldCheckIcon className={`h-8 w-8 ${isCritical ? 'text-cyber-red animate-bounce' : 'text-cyber-blue animate-pulse'}`} />
                        <div className={`absolute inset-0 h-8 w-8 rounded-full blur-md animate-pulse ${isCritical ? 'bg-cyber-red/20' : 'bg-cyber-blue/20'}`} />
                    </div>
                    <span className="bg-gradient-to-r from-cyber-blue to-[var(--text-primary)] bg-clip-text text-xl font-black tracking-widest text-transparent uppercase">
                        NEURAL<span className="text-cyber-red">SHIELD</span>
                    </span>
                </div>

                {/* Right Section */}
                <div className="flex items-center space-x-4">

                    {/* ── Role Switcher (Demo Mode) ─────────────────────────── */}
                    <div className="relative">
                        <button
                            onClick={() => setRoleDropdownOpen(p => !p)}
                            className={`flex items-center gap-2 rounded-xl border px-3 py-1.5 text-[10px] font-black uppercase tracking-widest transition-all duration-200 hover:opacity-80 ${badge.color} ${badge.bg} ${badge.border}`}
                            style={badge.cssVars ?? undefined}
                        >
                            {/* Role indicator dot */}
                            <span className={`h-1.5 w-1.5 rounded-full ${badge.color.replace('text-', 'bg-')} animate-pulse`} />
                            {currentRole}
                            <ChevronDownIcon className={`h-3 w-3 transition-transform duration-200 ${roleDropdownOpen ? 'rotate-180' : ''}`} />
                        </button>

                        {/* Dropdown */}
                        {roleDropdownOpen && (
                            <div className="absolute right-0 top-10 z-50 glass rounded-xl border border-[var(--border-color)] overflow-hidden min-w-[140px] shadow-xl">
                                {/* Demo label */}
                                <div className="border-b border-[var(--border-color)] px-3 py-2">
                                    <span className="text-[8px] font-black uppercase tracking-[0.2em] text-[var(--text-secondary)]">Demo Role</span>
                                </div>
                                {ROLES.map(role => {
                                    const rb = ROLE_BADGES[role];
                                    const isSelected = role === currentRole;
                                    return (
                                        <button
                                            key={role}
                                            onClick={() => { switchRole(role); setRoleDropdownOpen(false); }}
                                            className={`w-full flex items-center gap-2 px-3 py-2.5 text-[10px] font-black uppercase tracking-widest text-left transition-colors
                                                ${isSelected ? `${rb.bg} ${rb.color}` : `text-[var(--text-secondary)] hover:bg-[var(--text-primary)]/5 hover:text-[var(--text-primary)]`}`}
                                        >
                                            <span className={`h-1.5 w-1.5 rounded-full ${rb.color.replace('text-', 'bg-')}`} />
                                            {role}
                                            {isSelected && <span className="ml-auto text-[8px]">✓</span>}
                                        </button>
                                    );
                                })}
                            </div>
                        )}
                    </div>

                    {/* Notifications */}
                    <NotificationBadge count={unreadCount} onClick={onNotificationToggle} />

                    {/* Theme Toggle */}
                    <button
                        onClick={toggleTheme}
                        className="flex items-center justify-center p-2 rounded-lg border border-[var(--border-color)] bg-[var(--text-primary)]/5 text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-all duration-300"
                        title={theme === 'dark' ? 'Switch to Light' : 'Switch to Dark'}
                    >
                        {theme === 'dark' ? <MoonIcon className="h-6 w-6" /> : <SunIcon className="h-6 w-6" />}
                    </button>


                </div>
            </nav>
        </header>
    );
};

export default Navbar;
