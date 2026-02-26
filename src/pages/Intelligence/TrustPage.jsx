import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import TrustGauge from '../../components/Intelligence/TrustGauge';
import TrustBar from '../../components/Intelligence/TrustBar';
import TrustRankingTable from '../../components/Intelligence/TrustRankingTable';
import RiskIndicator from '../../components/Intelligence/RiskIndicator';
import { BeakerIcon, ArrowPathIcon } from '@heroicons/react/24/outline';
import { useCyberState } from '../../context/CyberStateContext';

const TrustPage = () => {
    const { trustScore, networkStats } = useCyberState();

    // Derived sensor data
    const [sensorData, setSensorData] = useState([
        { label: 'Motion Anomaly', percentage: 12, color: 'bg-emerald-500' },
        { label: 'Door Deviation', percentage: 5, color: 'bg-emerald-500' },
        { label: 'Vibration Disturbance', percentage: 24, color: 'bg-amber-500' },
        { label: 'Power Anomaly', percentage: 8, color: 'bg-emerald-500' },
        { label: 'Network Anomaly', percentage: 15, color: 'bg-emerald-500' },
    ]);

    // Keep sensors feeling "alive" slightly based on network ticks
    useEffect(() => {
        setSensorData(prev => prev.map(s => {
            const baseVal = s.label.includes('Network') ? networkStats.inbound / 2 : Math.floor(Math.random() * 20);
            const newVal = Math.min(100, baseVal + Math.floor(Math.random() * 10));
            return {
                ...s,
                percentage: newVal,
                color: newVal < 20 ? 'bg-emerald-500' : newVal < 45 ? 'bg-amber-500' : 'bg-cyber-red'
            };
        }));
    }, [networkStats.inbound]);

    const simulateUpdate = () => {
        // Handled by master loop, just visual feedback here
        console.log("Central Intelligence Engine running nominal.");
    };

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            {/* Page Header */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-black tracking-tight text-[var(--text-primary)] uppercase italic">
                        Trust <span style={{ color: 'var(--highlight-accent)' }}>Intelligence</span>
                    </h1>
                    <p className="mt-2 text-[var(--text-secondary)] font-mono text-sm">Autonomous validation of edge node integrity and threat surface analysis.</p>
                </div>

                <button
                    onClick={simulateUpdate}
                    className="flex items-center gap-2 rounded-xl px-6 py-3 text-xs font-black uppercase tracking-widest border transition-all active:scale-95"
                    style={{
                        background: 'var(--accent-soft)',
                        color: 'var(--accent-primary)',
                        borderColor: 'var(--accent-border)',
                        boxShadow: 'var(--accent-glow)',
                    }}
                >
                    <ArrowPathIcon className="h-4 w-4" />
                    Simulate Update
                </button>
            </div>

            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
                {/* Left Column: Gauge & Risk */}
                <div className="lg:col-span-5 space-y-8">
                    <div className="glass rounded-2xl border border-[var(--border-color)] p-8 flex flex-col items-center justify-center min-h-[400px]">
                        <h4 className="w-full text-center text-xs font-bold text-[var(--text-secondary)] uppercase tracking-[0.3em] mb-4">Neural Trust Vector</h4>
                        <TrustGauge score={trustScore} />
                    </div>

                    <RiskIndicator score={trustScore} />
                </div>

                {/* Right Column: Sensor Contributions */}
                <div className="lg:col-span-7 space-y-8">
                    <div className="glass rounded-2xl border border-[var(--border-color)] p-8">
                        <h4 className="text-xs font-bold text-[var(--text-primary)] uppercase tracking-widest mb-8 flex items-center gap-2">
                            <BeakerIcon className="h-4 w-4" style={{ color: 'var(--accent-primary)' }} />
                            Sensor Anomaly Contribution
                        </h4>

                        <div className="space-y-8">
                            {sensorData.map((sensor, i) => (
                                <TrustBar
                                    key={i}
                                    label={sensor.label}
                                    percentage={sensor.percentage}
                                    color={sensor.color}
                                />
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            {/* Device Ranking Table */}
            <div className="space-y-4">
                <h3 className="text-xl font-black tracking-tight text-[var(--text-primary)] uppercase italic">
                    Device <span className="text-cyber-red">Trust Ranking</span>
                </h3>
                <TrustRankingTable />
            </div>
        </div>
    );
};

export default TrustPage;
