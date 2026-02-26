import React, { useState } from 'react';
import IncidentList from '../../components/Investigation/IncidentList';
import IncidentDetail from '../../components/Investigation/IncidentDetail';
import { useNotifications } from '../../context/NotificationContext';
import { ShieldExclamationIcon, MagnifyingGlassIcon } from '@heroicons/react/24/outline';
import { useCyberState } from '../../context/CyberStateContext';

const InvestigationCenter = () => {
    const { activeIncidents: incidents, resolveIncident } = useCyberState();
    const [selectedIncident, setSelectedIncident] = useState(null);
    const { addNotification } = useNotifications();

    const handleStatusChange = (id, newStatus) => {
        if (newStatus === 'Resolved') {
            resolveIncident(id);
        }
        if (selectedIncident && selectedIncident.id === id) {
            setSelectedIncident(prev => ({ ...prev, status: newStatus }));
        }
    };

    const handleAction = (incident, actionId) => {
        if (actionId === 'isolate') {
            addNotification({
                type: 'critical',
                title: 'PROTOCOL EXECUTED',
                description: `Device ${incident.device} is now isolated from the neural network.`,
            });
            handleStatusChange(incident.id, 'Resolved');
        } else if (actionId === 'reopen') {
            handleStatusChange(incident.id, 'Open');
        } else {
            addNotification({
                type: 'info',
                title: 'ACTION INITIALIZED',
                description: `${actionId.toUpperCase()} protocol started for ${incident.id}.`,
            });
        }
    };

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-1000">
            {/* Header */}
            {!selectedIncident && (
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                    <div>
                        <h1 className="text-3xl font-black tracking-tight text-[var(--text-primary)] uppercase italic">
                            Investigation <span style={{ color: 'var(--highlight-accent)' }}>Center</span>
                        </h1>
                        <p className="mt-2 text-[var(--text-secondary)] font-mono text-sm max-w-xl">Centralized response hub for analyzing and neutralizing security breaches. Reconstructing event sequences across neural nodes.</p>
                    </div>

                    <div className="glass flex items-center gap-4 rounded-xl border border-[var(--border-color)] px-6 py-3">
                        <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-[var(--text-secondary)] uppercase">Active Cases</span>
                            <span className="text-xl font-black text-[var(--text-primary)] tabular-nums">{incidents.filter(i => i.status !== 'Resolved').length}</span>
                        </div>
                        <div className="h-8 w-px bg-[var(--border-color)]" />
                        <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-[var(--text-secondary)] uppercase">Neutralized</span>
                            <span className="text-xl font-black text-emerald-500 tabular-nums">{incidents.filter(i => i.status === 'Resolved').length}</span>
                        </div>
                    </div>
                </div>
            )}

            {/* Main Content Rendering */}
            {selectedIncident ? (
                <IncidentDetail
                    incident={selectedIncident}
                    onBack={() => setSelectedIncident(null)}
                    onStatusChange={handleStatusChange}
                    onActionTrigger={handleAction}
                />
            ) : (
                <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
                    <div className="lg:col-span-8 space-y-4">
                        <h4 className="text-[10px] font-bold text-[var(--text-secondary)] uppercase tracking-[0.2em] px-2 flex items-center gap-2">
                            <ShieldExclamationIcon className="h-4 w-4" />
                            Live Incident Queue
                        </h4>
                        <IncidentList
                            incidents={incidents}
                            onSelect={(inc) => setSelectedIncident(inc)}
                            activeId={null}
                        />
                    </div>

                    <div className="lg:col-span-4 space-y-8">
                        <div className="glass rounded-2xl border border-[var(--border-color)] p-8 flex flex-col items-center justify-center text-center">
                            <div className="rounded-full bg-cyber-blue/5 p-6 mb-4">
                                <MagnifyingGlassIcon className="h-10 w-10 opacity-50" style={{ color: 'var(--highlight-accent)' }} />
                            </div>
                            <h4 className="text-xs font-black text-[var(--text-primary)] uppercase tracking-widest mb-2">Awaiting Selection</h4>
                            <p className="text-xs text-[var(--text-secondary)] italic max-w-xs">Select a case from the live queue to begin deep-packet neural reconstruction and correlation analysis.</p>
                        </div>

                        <div className="glass rounded-2xl border border-amber-500/20 bg-amber-500/5 p-6 relative overflow-hidden">
                            <div className="absolute top-0 right-0 p-3 opacity-10">
                                <ShieldExclamationIcon className="h-12 w-12 text-amber-500" />
                            </div>
                            <h4 className="text-[10px] font-black text-amber-500 uppercase tracking-widest mb-2">Threat Intelligence Alert</h4>
                            <p className="text-[10px] text-[var(--text-secondary)] leading-relaxed opacity-80">
                                High correlation detected between <span className="text-[var(--text-primary)] font-bold">INC-7842</span> and <span className="text-[var(--text-primary)] font-bold">INC-7845</span>. Potential coordinated lateral movement across edge clusters.
                            </p>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default InvestigationCenter;
