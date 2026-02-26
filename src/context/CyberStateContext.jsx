import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useNotifications } from './NotificationContext';

const CyberStateContext = createContext();

export const useCyberState = () => useContext(CyberStateContext);

// Initial Dummy Data Models
const initialLogs = [
    { id: 1, text: 'AUTH SUCCESS: Admin session established', type: 'safe', time: new Date().toLocaleTimeString([], { hour12: false }) },
];

const initialIncidents = [
    {
        id: 'INC-7842',
        title: 'Lateral Movement Attempt',
        severity: 'Critical',
        device: 'Node-Sector-04',
        timestamp: new Date().toLocaleTimeString([], { hour12: false }),
        status: 'Open',
        details: {
            events: [
                { title: 'Neural Anomaly', type: 'anomaly', description: 'Unauthorized handshake on port 8080', time: '23:01:45', severity: 'medium' },
                { title: 'Trust Decay', type: 'spike', description: 'Trust score dropped below 40%', time: '23:03:12', severity: 'high' }
            ],
            correlation: [
                { label: 'Motion Anomaly', percentage: 12 },
                { label: 'Vibration Disturbance', percentage: 92 },
                { label: 'Network Spikes', percentage: 88 },
            ],
            history: [90, 85, 82, 75, 60, 42]
        }
    }
];

export const CyberStateProvider = ({ children }) => {
    const { addNotification } = useNotifications();

    // ── Primary domain score state (0–1 each) ──────────────────────────────────
    const [domainScores, setDomainScores] = useState({
        network: 0.12,   // Network Anomaly
        physical: 0.05,   // Physical Intrusion
        electrical: 0.08,   // Electrical Drift
        environment: 0.10,   // Environmental Stability Factor
    });

    // ── Derived: Dynamic weights (escalate on threshold breach) ───────────────
    const getWeights = (scores) => ({
        Wn: scores.network > 0.60 ? 0.50 : 0.35,
        Wp: scores.physical > 0.60 ? 0.45 : 0.30,
        We: 0.20,
        Wenv: 0.15,
    });

    // ── Derived: Trust Score from weighted formula ─────────────────────────────
    // Trust = 100 − Wn×(n×100) − Wp×(p×100) − We×(e×100) − Wenv×(env×100)
    const computeTrustScore = (scores) => {
        const { Wn, Wp, We, Wenv } = getWeights(scores);
        const raw = 100
            - Wn * scores.network * 100
            - Wp * scores.physical * 100
            - We * scores.electrical * 100
            - Wenv * scores.environment * 100;
        return Math.max(0, Math.min(100, Math.round(raw)));
    };

    // trustScore and riskLevel are fully derived — no separate state needed
    const trustScore = computeTrustScore(domainScores);

    const activeWeights = getWeights(domainScores);   // expose for UI

    // Other non-derived state
    const [activeIncidents, setActiveIncidents] = useState(initialIncidents);
    const [intrusionCount, setIntrusionCount] = useState(1332);
    const [logs, setLogs] = useState(initialLogs);
    const [networkStats, setNetworkStats] = useState({
        graphData: Array(20).fill(30),
        inbound: 65,
        outbound: 42
    });

    // Helper: Push Log
    const pushLog = useCallback((text, type = 'safe') => {
        setLogs(prev => {
            const next = [...prev, {
                id: Date.now(),
                text,
                type,
                time: new Date().toLocaleTimeString([], { hour12: false })
            }];
            return next.length > 50 ? next.slice(1) : next;
        });
    }, []);

    // ── Derived: Risk Level ────────────────────────────────────────────────────
    const getRiskLevel = (score) => {
        if (score >= 70) return 'Low';
        if (score >= 40) return 'Medium';
        if (score >= 20) return 'High';
        return 'Critical';
    };
    const riskLevel = getRiskLevel(trustScore);

    // ── Update a single domain score (clamped 0–1) ────────────────────────────
    const updateDomainScore = useCallback((key, value) => {
        setDomainScores(prev => ({
            ...prev,
            [key]: Math.max(0, Math.min(1, value)),
        }));
    }, []);

    // ── adjustTrustScore: distribute delta across domain scores ───────────────
    // Negative delta (e.g. −15) → increase anomaly scores proportionally
    // Positive delta (e.g. +5)  → decay anomaly scores proportionally
    const adjustTrustScore = useCallback((delta) => {
        const anomalyShift = -delta / 100;   // −15 → +0.15 anomaly increase
        setDomainScores(prev => ({
            network: Math.max(0, Math.min(1, prev.network + anomalyShift * 0.40)),
            physical: Math.max(0, Math.min(1, prev.physical + anomalyShift * 0.30)),
            electrical: Math.max(0, Math.min(1, prev.electrical + anomalyShift * 0.15)),
            environment: Math.max(0, Math.min(1, prev.environment + anomalyShift * 0.15)),
        }));
    }, []);

    const triggerIncident = useCallback((title, device) => {
        const id = `INC-${Math.floor(Math.random() * 9000) + 1000}`;
        const newIncident = {
            id,
            title,
            severity: 'High',
            device,
            timestamp: new Date().toLocaleTimeString([], { hour12: false }),
            status: 'Open',
            details: {
                events: [{ title: 'Pattern Detected', type: 'anomaly', description: 'Matching signature for known exploit', time: 'Active', severity: 'high' }],
                correlation: [{ label: 'Network Load', percentage: 85 }],
                history: [95, 90, 85, 70]
            }
        };

        setActiveIncidents(prev => [newIncident, ...prev]);
        setIntrusionCount(prev => prev + 1);
        adjustTrustScore(-15); // Significant drop on new incident
        pushLog(`CRITICAL: ${title} detected on ${device}`, 'event');

        addNotification({
            type: 'critical',
            title: 'NEW SECURITY INCIDENT',
            description: `${title} detected on ${device}. Trust score degraded.`,
        });
    }, [addNotification, adjustTrustScore, pushLog]);

    const resolveIncident = useCallback((id) => {
        setActiveIncidents(prev => prev.map(inc =>
            inc.id === id ? { ...inc, status: 'Resolved' } : inc
        ));
        // Recovery: slightly decay domain scores toward normal
        setDomainScores(prev => ({
            network: Math.max(0.02, prev.network - 0.06),
            physical: Math.max(0.02, prev.physical - 0.08),
            electrical: Math.max(0.02, prev.electrical - 0.04),
            environment: Math.max(0.02, prev.environment - 0.03),
        }));
        pushLog(`SYSTEM ALIGNED: Incident ${id} resolved successfully.`, 'safe');
    }, [pushLog]);

    // Master Simulation Loop
    useEffect(() => {
        let tick = 0;

        const masterLoop = setInterval(() => {
            tick++;

            // Every second: Network traffic fluctuations + domain score micro-drift
            const newGraphVal = Math.floor(Math.random() * 80) + 10;
            const newInbound = Math.floor(Math.random() * 40) + 40;
            const newOutbound = Math.floor(Math.random() * 30) + 20;

            setNetworkStats(prev => ({
                graphData: [...prev.graphData.slice(1), newGraphVal],
                inbound: newInbound,
                outbound: newOutbound,
            }));

            // Domain score micro-drift (tiny random walk, mean-reverting toward baseline)
            if (tick % 3 === 0) {
                setDomainScores(prev => ({
                    network: Math.max(0.02, Math.min(0.95, prev.network + (Math.random() - 0.52) * 0.03)),
                    physical: Math.max(0.01, Math.min(0.95, prev.physical + (Math.random() - 0.54) * 0.02)),
                    electrical: Math.max(0.01, Math.min(0.95, prev.electrical + (Math.random() - 0.53) * 0.025)),
                    environment: Math.max(0.01, Math.min(0.95, prev.environment + (Math.random() - 0.52) * 0.02)),
                }));

                if (Math.random() > 0.5) {
                    const safeNodes = ['Node-801', 'Storage-A', 'Gateway-02'];
                    pushLog(`SYSTEM: Heartbeat valid from ${safeNodes[Math.floor(Math.random() * safeNodes.length)]}`, 'safe');
                }
            }

            // Every 8 seconds (8s): Chance to trigger an intrusion trace (no full incident)
            if (tick % 8 === 0) {
                if (Math.random() > 0.6) {
                    setIntrusionCount(prev => prev + 1);
                    pushLog(`ALERT: Blocked unauthorized port scan from external IP`, 'event');
                    adjustTrustScore(-2); // Minor penalty
                }
            }

            // Every 20 seconds (20s): Rare chance for a full Incident
            if (tick % 20 === 0) {
                if (Math.random() > 0.7) {
                    triggerIncident('Heuristic Pattern Match', `Edge-Node-${Math.floor(Math.random() * 20)}`);
                }
            }

        }, 1000); // 1-second base tick

        return () => clearInterval(masterLoop);
    }, [triggerIncident, adjustTrustScore, pushLog]);

    const value = {
        trustScore,
        domainScores,
        activeWeights,
        activeIncidents,
        intrusionCount,
        networkStats,
        logs,
        riskLevel,
        triggerIncident,
        resolveIncident,
        adjustTrustScore,
        updateDomainScore,
    };

    return (
        <CyberStateContext.Provider value={value}>
            {children}
        </CyberStateContext.Provider>
    );
};
