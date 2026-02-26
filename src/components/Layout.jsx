import React, { useState } from 'react';
import Navbar from './Navbar';
import Sidebar from './Sidebar';
import NotificationPanel from './Notification/NotificationPanel';
import { useCyberState } from '../context/CyberStateContext';
import Dashboard from '../pages/Dashboard';
import TrustPage from '../pages/Intelligence/TrustPage';
import InvestigationCenter from '../pages/Investigation/InvestigationCenter';
import DeviceMonitor from '../pages/Monitor/DeviceMonitor';
import DeviceManagement from '../pages/Management/DeviceManagement';
import ReportsAnalytics from '../pages/Reports/ReportsAnalytics';
import SystemSettings from '../pages/Settings/SystemSettings';
import ProtectedRoute from './ProtectedRoute';
import CyberNeuralBackground from './CyberNeuralBackground';
import PremiumBackground from './PremiumBackground';
import CinematicDarkModeEnhancer from './CinematicDarkModeEnhancer';

const Layout = () => {
    // 'dark' | 'light'  — TRUE visual contrast between modes
    const [theme, setTheme] = useState('dark');
    const [isNotificationOpen, setIsNotification] = useState(false);
    const [activeTab, setActiveTab] = useState('dashboard');
    const { riskLevel } = useCyberState();

    const toggleTheme = () => setTheme(prev => prev === 'dark' ? 'light' : 'dark');
    const isHighRisk = riskLevel === 'High' || riskLevel === 'Critical';
    const isLight = theme === 'light';

    return (
        /*
         * data-theme drives the entire CSS variables system declared in index.css.
         * PremiumBackground (z -3 to -2) provides the base fill for both modes.
         * CinematicDarkModeEnhancer (z 4-7) adds mode-specific atmospheric depth.
         * All UI content lives at z-10+.
         */
        <div
            className={`min-h-screen transition-all duration-500 ${theme === 'dark' ? 'dark' : ''} text-[var(--text-primary)]`}
            data-theme={theme}
        >
            {/* ── BACKGROUND SYSTEM ────────────────────────────────────── */}
            {/* Layer -3 to -2: PremiumBackground paints the base fill */}
            <PremiumBackground theme={theme} />

            {/* Animated Three.js neural network — canvas self-positions at z-index -1 */}
            {/* DO NOT wrap in a div with z-index — that creates a stacking context */}
            <CyberNeuralBackground theme={theme} />

            {/* Layer 1-3: Cinematic atmosphere overlays */}
            <CinematicDarkModeEnhancer theme={theme} />

            {/* High-Risk ambient pulse — only in dark mode */}
            {isHighRisk && !isLight && (
                <div className="fixed inset-0 pointer-events-none animate-pulse"
                    style={{ zIndex: 2, background: 'rgba(220,10,40,0.025)' }}
                />
            )}

            {/* Ambient corner glows — tone changes per theme */}
            <div
                className="fixed -top-[10%] -left-[10%] h-[500px] w-[500px] rounded-full blur-[120px] pointer-events-none"
                style={{
                    zIndex: 1,
                    background: isLight
                        ? 'rgba(0,100,220,0.06)'  // soft blue in light
                        : 'rgba(0,180,255,0.07)',  // cyan in dark
                    transition: 'background 0.6s ease',
                }}
            />
            <div
                className="fixed -bottom-[10%] -right-[10%] h-[500px] w-[500px] rounded-full blur-[120px] pointer-events-none"
                style={{
                    zIndex: 1,
                    background: isLight
                        ? 'rgba(180,200,240,0.08)'
                        : 'rgba(0,100,180,0.05)',
                    transition: 'background 0.6s ease',
                }}
            />

            {/* ── ALL UI CONTENT (z-10+) ───────────────────────────────── */}
            <div className="relative" style={{ zIndex: 10 }}>
                <Navbar
                    theme={theme}
                    toggleTheme={toggleTheme}
                    onNotificationToggle={() => setIsNotification(true)}
                />

                <Sidebar
                    activeItem={activeTab}
                    onNavigate={(id) => setActiveTab(id)}
                    theme={theme}
                />

                <NotificationPanel
                    isOpen={isNotificationOpen}
                    onClose={() => setIsNotification(false)}
                />

                <main className="min-h-[calc(100vh-64px)] pt-16 pl-20 lg:pl-20 transition-all duration-400">
                    <div className="mx-auto max-w-7xl p-8">
                        <ProtectedRoute permission={activeTab}>
                            {activeTab === 'intelligence' ? <TrustPage />
                                : activeTab === 'investigation' ? <InvestigationCenter />
                                    : activeTab === 'monitoring' ? <DeviceMonitor />
                                        : activeTab === 'management' ? <DeviceManagement />
                                            : activeTab === 'reports' ? <ReportsAnalytics />
                                                : activeTab === 'settings' ? <SystemSettings />
                                                    : activeTab === 'dashboard' ? <Dashboard />
                                                        : (
                                                            <div className="flex h-[400px] items-center justify-center rounded-2xl border border-dashed border-white/10 glass">
                                                                <p className="text-slate-500 font-mono tracking-widest uppercase italic">
                                                                    Section {activeTab} coming soon...
                                                                </p>
                                                            </div>
                                                        )}
                        </ProtectedRoute>
                    </div>
                </main>
            </div>
        </div>
    );
};

export default Layout;
