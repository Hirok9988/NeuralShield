import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { useCyberState } from '../../context/CyberStateContext';
import DeviceStatusBar from '../../components/Monitor/DeviceStatusBar';
import DeviceTable from '../../components/Monitor/DeviceTable';
import TrustScoreChart from '../../components/Monitor/TrustScoreChart';
import AlertsPanel from '../../components/Monitor/AlertsPanel';
import AdaptiveTrustEngine from '../../components/Monitor/AdaptiveTrustEngine';
import ThreatSimConsole from '../../components/Monitor/ThreatSimConsole';
import {
    BellAlertIcon, ArrowPathIcon, ServerStackIcon
} from '@heroicons/react/24/outline';

// ── Seed Data ──────────────────────────────────────────────────────────────────
const DEVICE_SEED = [
    {
        id: 'EN-PG-01',
        label: 'Edge Node – Perimeter Gate',
        ip: '192.168.1.10',
        type: 'Physical Security Node',
        domain: 'physical',
        sensors: ['PIR Motion', 'Reed Switch', 'Vibration Sensor'],
    },
    {
        id: 'EN-SR-02',
        label: 'Edge Node – Server Rack',
        ip: '192.168.1.22',
        type: 'Electrical Monitoring Node',
        domain: 'electrical',
        sensors: ['Current Sensor', 'Temperature Sensor', 'Sound Sensor'],
    },
    {
        id: 'EN-NR-03',
        label: 'Edge Node – Network Router',
        ip: '10.0.0.45',
        type: 'Network Telemetry Node',
        domain: 'network',
        sensors: ['Packet Monitor', 'Latency Monitor', 'Login Attempt Monitor'],
    },
    {
        id: 'EN-CC-04',
        label: 'Edge Node – CCTV Controller',
        ip: '10.0.0.57',
        type: 'Physical Security Node',
        domain: 'physical',
        sensors: ['Motion Detector', 'Tamper Alert', 'IR Beam Sensor'],
    },
    {
        id: 'EN-PD-05',
        label: 'Edge Node – Power Distribution',
        ip: '172.16.0.8',
        type: 'Electrical Monitoring Node',
        domain: 'electrical',
        sensors: ['Voltage Monitor', 'Current Sensor', 'Fault Relay'],
    },
    {
        id: 'EN-ENV-06',
        label: 'Edge Node – Environment Control',
        ip: '172.16.0.19',
        type: 'Environmental Node',
        domain: 'environmental',
        sensors: ['Temp Sensor', 'Humidity Sensor', 'CO₂ Monitor'],
    },
    {
        id: 'EN-SU-07',
        label: 'Edge Node – SCADA Gateway',
        ip: '192.168.2.4',
        type: 'SCADA Interface Node',
        domain: 'network',
        sensors: ['Modbus Monitor', 'Register Poll', 'Command Logger'],
    },
    {
        id: 'EN-AG-08',
        label: 'Edge Node – Auth Gateway',
        ip: '192.168.2.99',
        type: 'Access Control Node',
        domain: 'physical',
        sensors: ['RFID Reader', 'Biometric Scanner', 'Door Sensor'],
    },
];

const THREAT_TYPES = [
    'Port Scan Detected', 'DDoS Surge', 'Unauthorized Access',
    'Anomalous Payload', 'Brute Force Attempt', 'Data Exfiltration',
    'Zero-Day Exploit', 'Lateral Movement', 'ARP Spoofing',
];

const getRiskLevel = (score) => {
    if (score >= 70) return 'Low';
    if (score >= 40) return 'Medium';
    if (score >= 20) return 'High';
    return 'Critical';
};

const formatTime = () => {
    const n = new Date();
    return `${String(n.getHours()).padStart(2, '0')}:${String(n.getMinutes()).padStart(2, '0')}:${String(n.getSeconds()).padStart(2, '0')}`;
};

const makeDevice = (seed, overrideScore = null) => {
    const score = overrideScore ?? Math.floor(Math.random() * 80) + 15;
    const risk = getRiskLevel(score);
    return {
        ...seed,
        trustScore: score,
        riskLevel: risk,
        lastActivity: formatTime(),
        status: risk === 'Low' ? 'Online' : risk === 'Critical' ? 'Warning' : 'Online',
    };
};

// ── Component ──────────────────────────────────────────────────────────────────
const DeviceMonitor = () => {
    const { trustScore: globalTrust } = useCyberState();

    const [devices, setDevices] = useState(() =>
        DEVICE_SEED.map(seed => makeDevice(seed))
    );
    const [alertsOpen, setAlertsOpen] = useState(false);
    const [alerts, setAlerts] = useState([]);
    const [trustHistory, setTrustHistory] = useState(Array(40).fill(globalTrust));
    const [alertCount, setAlertCount] = useState(0);

    // Push a new alert
    const pushAlert = useCallback((device) => {
        const severity =
            device.riskLevel === 'Critical' ? 'critical' :
                device.riskLevel === 'High' ? 'high' :
                    device.riskLevel === 'Medium' ? 'medium' : 'low';

        const newAlert = {
            id: Date.now() + Math.random(),
            threatType: THREAT_TYPES[Math.floor(Math.random() * THREAT_TYPES.length)],
            deviceId: device.id,
            severity,
            timestamp: formatTime(),
        };
        setAlerts(prev => [newAlert, ...prev].slice(0, 50));
        setAlertCount(c => c + 1);
    }, []);

    // Live simulation tick
    useEffect(() => {
        const interval = setInterval(() => {
            setDevices(prev => prev.map(device => {
                // Fluctuate trust scores by ±8, anchored near global trust
                const drift = Math.floor((Math.random() - 0.45) * 8);
                const base = Math.max(5, Math.min(98,
                    device.trustScore + drift + (globalTrust - 50) * 0.05
                ));
                const updated = makeDevice(device, Math.round(base));
                // Fire alert when transitioning into a risky state
                if (updated.riskLevel !== 'Low' && device.riskLevel === 'Low') {
                    pushAlert(updated);
                }
                return updated;
            }));

            // Track trust history for the chart
            setTrustHistory(prev => [...prev.slice(1), globalTrust]);
        }, 1500);

        return () => clearInterval(interval);
    }, [globalTrust, pushAlert]);

    return (
        <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
            className="space-y-6"
        >
            {/* Page Header */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div>
                    <div className="flex items-center gap-3 mb-1">
                        <ServerStackIcon className="h-5 w-5" style={{ color: 'var(--highlight-accent)' }} />
                        <h1 className="text-3xl font-black tracking-tight text-white uppercase italic">
                            Device <span style={{ color: 'var(--highlight-accent)' }}>Monitor</span>
                        </h1>
                    </div>
                    <p className="text-slate-400 font-mono text-sm max-w-xl">
                        Real-time telemetry & threat surveillance across all edge nodes.
                    </p>
                </div>

                <div className="flex items-center gap-3">
                    {/* Alert Bell */}
                    <button
                        onClick={() => { setAlertsOpen(true); setAlertCount(0); }}
                        className="relative flex items-center gap-2 rounded-xl border border-white/10 glass px-5 py-2.5 text-xs font-black uppercase tracking-widest text-slate-300 transition-all hover:border-cyber-red/50 hover:text-cyber-red hover:shadow-[0_0_15px_rgba(255,0,60,0.1)]"
                    >
                        <BellAlertIcon className="h-4 w-4" />
                        Alerts
                        {alertCount > 0 && (
                            <span className="absolute -top-2 -right-2 h-5 w-5 rounded-full bg-cyber-red text-[9px] font-black text-white flex items-center justify-center border border-[#0b0f1a] animate-bounce">
                                {alertCount > 9 ? '9+' : alertCount}
                            </span>
                        )}
                    </button>

                    {/* Refresh indicator */}
                    <div className="flex items-center gap-2 rounded-xl border border-emerald-500/20 bg-emerald-500/5 px-4 py-2.5">
                        <ArrowPathIcon className="h-3.5 w-3.5 text-emerald-500 animate-spin" style={{ animationDuration: '3s' }} />
                        <span className="text-[10px] font-mono uppercase tracking-widest text-emerald-500">Live</span>
                    </div>
                </div>
            </div>

            {/* Status Bar */}
            <DeviceStatusBar devices={devices} />

            {/* Trust Score Chart */}
            <TrustScoreChart history={trustHistory} />

            {/* Adaptive Trust Intelligence Engine */}
            <AdaptiveTrustEngine />

            {/* Threat Simulation Console */}
            <ThreatSimConsole />

            {/* Device Table */}
            <DeviceTable devices={devices} />

            {/* Alerts Panel */}
            <AlertsPanel
                isOpen={alertsOpen}
                onClose={() => setAlertsOpen(false)}
                alerts={alerts}
            />
        </motion.div>
    );
};

export default DeviceMonitor;
