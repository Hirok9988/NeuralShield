import React from 'react';
import {
    ShieldExclamationIcon,
    BoltIcon,
    ComputerDesktopIcon,
    EyeIcon
} from '@heroicons/react/24/outline';
import NetworkGraph from '../components/Dashboard/NetworkGraph';
import IntrusionCounter from '../components/Dashboard/IntrusionCounter';
import PacketMonitor from '../components/Dashboard/PacketMonitor';
import LiveLogStream from '../components/Dashboard/LiveLogStream';

const Dashboard = () => {
    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-1000">
            {/* Header */}
            <div className="flex items-start justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-black tracking-tight text-[var(--text-primary)] uppercase italic">
                        Threat <span style={{ color: 'var(--highlight-accent)' }}>Surveillance</span>
                    </h1>
                    <p className="mt-2 text-[var(--text-secondary)] font-mono text-sm uppercase tracking-tight">Active monitoring of neural pathways and perimeter integrity.</p>
                </div>

                {/* Simulation Mode Badge */}
                <div
                    className="shrink-0 flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5"
                    style={{
                        background: 'var(--accent-soft)',
                        borderColor: 'var(--accent-border)',
                    }}
                >
                    <span
                        className="h-1.5 w-1.5 rounded-full animate-pulse"
                        style={{ background: 'var(--accent-primary)' }}
                    />
                    <span
                        className="text-[9px] font-black uppercase tracking-[0.18em] whitespace-nowrap"
                        style={{ color: 'var(--accent-primary)' }}
                    >
                        Edge Simulation Mode – Prototype
                    </span>
                </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {[
                    { label: 'System Integrity', value: '100%', icon: ShieldExclamationIcon, color: 'text-emerald-400' },
                    { label: 'Global Traffic', value: '2.4 TB/s', icon: BoltIcon, color: 'text-cyber-blue', iconStyle: { color: 'var(--highlight-accent)' } },
                    { label: 'Active Sessions', value: '142', icon: ComputerDesktopIcon, color: 'text-cyber-blue', iconStyle: { color: 'var(--highlight-accent)' } },
                    { label: 'AI Readiness', value: 'OPTIMAL', icon: EyeIcon, color: 'text-emerald-400' },
                ].map((stat, i) => (
                    <div key={i} className="glass group overflow-hidden rounded-2xl p-6 transition-all duration-300 hover:border-cyber-blue/30 hover:shadow-neon-blue/10">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-[10px] font-bold text-[var(--text-secondary)] uppercase tracking-widest">{stat.label}</p>
                                <h3 className="mt-1 text-2xl font-black text-[var(--text-primary)] uppercase tabular-nums">{stat.value}</h3>
                            </div>
                            <div className={`rounded-xl bg-[var(--text-primary)]/5 group-hover:bg-[var(--text-primary)]/10 transition-colors p-3 ${stat.color}`}>
                                <stat.icon className="h-6 w-6" />
                            </div>
                        </div>
                        <div className="mt-4 h-1 w-full bg-[var(--text-primary)]/5 rounded-full overflow-hidden">
                            <div className={`h-full bg-gradient-to-r from-transparent via-current to-transparent w-full opacity-50 ${stat.color} animate-pulse`} />
                        </div>
                    </div>
                ))}
            </div>

            {/* Real-Time Activity Grid */}
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
                {/* Left Side: Graph & Log */}
                <div className="lg:col-span-8 space-y-8">
                    <div className="h-[350px]">
                        <NetworkGraph />
                    </div>
                    <div className="h-[350px]">
                        <LiveLogStream />
                    </div>
                </div>

                {/* Right Side: Counter & Packet Flow */}
                <div className="lg:col-span-4 space-y-8">
                    <IntrusionCounter />
                    <PacketMonitor />

                    {/* Security Tip Card */}
                    <div className="glass rounded-2xl border border-cyber-red/20 p-6 relative overflow-hidden group shadow-lg">
                        <div className="absolute top-0 right-0 p-3">
                            <ShieldExclamationIcon className="h-12 w-12 text-cyber-red opacity-10 group-hover:scale-110 transition-transform" />
                        </div>
                        <h4 className="text-xs font-bold text-cyber-red uppercase tracking-widest mb-2">Security Advisory</h4>
                        <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                            Detected unusual outbound handshakes from <span className="text-[var(--text-primary)] font-bold">Subnet-12</span>.
                            Auto-quarantine protocols initialized for suspicious endpoint patterns.
                        </p>
                    </div>

                </div>
            </div>
        </div>
    );
};

export default Dashboard;
