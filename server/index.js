const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
require('dotenv').config();

const app = express();
app.use(cors());

const server = http.createServer(app);
const io = new Server(server, {
    cors: {
        origin: "*",
        methods: ["GET", "POST"]
    }
});

const PORT = process.env.PORT || 3001;

// Simulation State
let intrusionCount = 1284;
let trustScore = 78;

const initialIncidents = [
    {
        id: 'INC-7842',
        title: 'Lateral Movement Attempt',
        severity: 'Critical',
        device: 'Node-Sector-04',
        timestamp: '23:05:12',
        status: 'Open',
        details: {
            events: [
                { title: 'Neural Anomaly', type: 'anomaly', description: 'Unauthorized handshake on port 8080', time: '23:01:45', severity: 'medium' },
                { title: 'Trust Decay', type: 'spike', description: 'Trust score dropped below 40%', time: '23:03:12', severity: 'high' },
                { title: 'Firewall Breach', type: 'trigger', description: 'Multiple egress rule violations', time: '23:04:55', severity: 'critical' },
            ],
            correlation: [
                { label: 'Motion Anomaly', percentage: 12 },
                { label: 'Vibration Disturbance', percentage: 92 },
                { label: 'Network Spikes', percentage: 88 },
                { label: 'Power Consumption', percentage: 15 },
            ],
            history: [90, 85, 82, 75, 60, 42, 35, 12]
        }
    }
];

// WebSocket Connection
io.on('connection', (socket) => {
    console.log('Client connected:', socket.id);

    // Send initial state
    socket.emit('initial-data', {
        intrusionCount,
        trustScore,
        incidents: initialIncidents
    });

    socket.on('disconnect', () => {
        console.log('Client disconnected');
    });
});

// Periodic Emitters
// 1. Network Stats (Every 1s for graph, 1.5s for packet monitor)
setInterval(() => {
    const stats = {
        graphValue: Math.floor(Math.random() * 80) + 10,
        inbound: Math.floor(Math.random() * 40) + 40,
        outbound: Math.floor(Math.random() * 30) + 20,
        timestamp: new Date().toLocaleTimeString([], { hour12: false })
    };
    io.emit('network-stats', stats);
}, 1000);

// 2. Security Events (Random intervals)
setInterval(() => {
    if (Math.random() < 0.15) {
        intrusionCount++;
        const logType = Math.random() < 0.3 ? 'event' : 'safe';
        const event = {
            id: Date.now(),
            time: new Date().toLocaleTimeString([], { hour12: false }),
            text: logType === 'event'
                ? `ALERT: Unauthorized access attempt detected on port ${Math.floor(Math.random() * 1000) + 80}`
                : `System: Heartbeat signal received from Cluster-${Math.floor(Math.random() * 5)}`,
            type: logType,
            intrusionCount
        };
        io.emit('security-event', event);

        // Occasionally trigger a full incident
        if (Math.random() < 0.05) {
            const newIncident = {
                id: `INC-${Math.floor(Math.random() * 9000) + 1000}`,
                title: 'Heuristic Pattern Match',
                severity: 'High',
                device: `Edge-Node-${Math.floor(Math.random() * 20)}`,
                timestamp: new Date().toLocaleTimeString([], { hour12: false }),
                status: 'Open',
                details: {
                    events: [
                        { title: 'Pattern Detected', type: 'anomaly', description: 'Matching signature for known exploit-v3', time: 'Active', severity: 'high' }
                    ],
                    correlation: [
                        { label: 'Network Load', percentage: 75 },
                        { label: 'Auth Failures', percentage: 45 },
                    ],
                    history: [95, 90, 85, 70]
                }
            };
            io.emit('new-incident', newIncident);
        }
    }
}, 2000);

// 3. System Status (Every 5s)
setInterval(() => {
    trustScore = Math.max(10, Math.min(100, trustScore + (Math.random() > 0.5 ? 1 : -1)));
    io.emit('system-status', { trustScore });
}, 5000);

server.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
