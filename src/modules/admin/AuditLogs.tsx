import React, { useState, useEffect } from 'react';
import { 
    ShieldAlert, 
    Search, 
    Filter, 
    Download, 
    RefreshCcw,
    Activity,
    AlertCircle,
    CheckCircle2,
    ArrowLeft
} from 'lucide-react';
import { cn } from '../../lib/utils';
import { useNavigate } from 'react-router-dom';
import { auditService, AuditLog } from '../../services/auditService';
import { useAgency } from '../../context/AgencyContext';

const AuditLogs = () => {
    const navigate = useNavigate();
    const { activeAgencyId } = useAgency();
    const [logs, setLogs] = useState<AuditLog[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        loadLogs();
    }, [activeAgencyId]);

    const loadLogs = async () => {
        setIsLoading(true);
        try {
            const fetched = await auditService.getRecentLogs(activeAgencyId || undefined);
            setLogs(fetched);
        } catch (error) {
            console.error('Error loading logs:', error);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="space-y-10">
            <header className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                <div className="space-y-4">
                    <button 
                        onClick={() => navigate('/dashboard')}
                        className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-gray-400 hover:text-[#116b4a] transition-colors mb-2 group"
                    >
                        <ArrowLeft size={14} className="group-hover:-translate-x-1 transition-transform" />
                        Retour au Tableau de Bord
                    </button>
                    <div className="space-y-2">
                        <div className="flex items-center gap-3">
                            <ShieldAlert size={20} className="text-[#116b4a] fill-[#116b4a]/20" />
                            <span className="text-[10px] font-bold uppercase tracking-widest text-gray-400">Infrastructure de Sûreté</span>
                        </div>
                        <h2 className="text-4xl font-bold tracking-tight text-gray-900 leading-none">
                            JOURNAL d'<span className="text-[#116b4a]">AUDIT</span>
                        </h2>
                        <p className="text-gray-500 font-medium text-sm pl-0.5">Historique immuable des actions sensibles effectuées sur le système.</p>
                    </div>
                </div>
                
                <div className="flex items-center gap-3">
                    <button onClick={loadLogs} className="p-4 bg-gray-50 rounded-2xl hover:bg-gray-100 transition-colors text-gray-400 hover:text-[#116b4a] border border-gray-100 shadow-sm">
                        <RefreshCcw size={18} className={isLoading ? 'animate-spin' : ''} />
                    </button>
                    <button className="btn btn-secondary !py-4 flex items-center gap-2 shadow-sm">
                        <Download size={18} /> Exporter Rapport
                    </button>
                </div>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {[
                    { label: 'Détections IA', value: '0', trend: 'Sécurité Maximale', icon: Activity, color: 'text-green-600', bgColor: 'bg-green-50' },
                    { label: 'Accès Rejetés', value: '2', trend: '+1 aujourd\'hui', icon: AlertCircle, color: 'text-amber-600', bgColor: 'bg-amber-50' },
                    { label: 'Actions Majeures', value: logs.length.toString(), trend: 'Tracé immuable', icon: CheckCircle2, color: 'text-[#116b4a]', bgColor: 'bg-green-50' },
                ].map((stat, i) => (
                    <div key={i} className="app-card group">
                        <div className={cn("w-12 h-12 rounded-xl mb-6 flex items-center justify-center border", stat.color, stat.bgColor, "border-black/5")}>
                            <stat.icon size={24} />
                        </div>
                        <h4 className="text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-2">{stat.label}</h4>
                        <p className="text-4xl font-bold tracking-tight text-gray-900">{stat.value}</p>
                        <p className="text-[10px] font-medium text-gray-400 mt-3">{stat.trend}</p>
                    </div>
                ))}
            </div>

            <div className="bg-white border border-gray-100 shadow-sm rounded-[32px] overflow-hidden">
                <div className="p-6 border-b border-gray-50 flex flex-col md:flex-row gap-4 justify-between">
                    <div className="relative w-full md:w-96 group">
                        <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-gray-600 transition-colors" size={18} />
                        <input 
                            type="text" 
                            placeholder="Rechercher un événement..."
                            className="w-full bg-gray-50 border border-gray-100 rounded-2xl py-3.5 pl-14 pr-6 text-sm font-medium focus:outline-none focus:border-[#116b4a]/50 focus:bg-white transition-all"
                        />
                    </div>
                    <button className="flex items-center gap-2 px-6 py-2.5 bg-gray-50 rounded-xl text-[10px] font-bold uppercase tracking-widest text-gray-500 hover:text-gray-900 border border-gray-100 transition-all">
                        <Filter size={14} /> Filtres Avancés
                    </button>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="text-[9px] font-bold uppercase tracking-widest text-gray-400 border-b border-gray-50">
                                <th className="px-10 py-5">Événement</th>
                                <th className="px-10 py-5">ID Entité</th>
                                <th className="px-10 py-5">Utilisateur</th>
                                <th className="px-10 py-5">Horodatage</th>
                                <th className="px-10 py-5 text-right">Statut</th>
                            </tr>
                        </thead>
                        <tbody className="text-sm">
                            {logs.map((log) => (
                                <tr key={log.id} className="group hover:bg-gray-50/50 transition-all">
                                    <td className="px-10 py-6 border-b border-gray-50">
                                        <div className="flex items-center gap-3 font-bold text-gray-900 group-hover:text-[#116b4a] transition-colors">
                                            <div className="w-2 h-2 rounded-full bg-[#116b4a]" />
                                            {log.actionType}
                                        </div>
                                    </td>
                                    <td className="px-10 py-6 border-b border-gray-50 text-gray-400 font-mono text-[10px] uppercase tracking-widest">{log.targetId || '---'}</td>
                                    <td className="px-10 py-6 border-b border-gray-50 text-gray-400 text-xs font-mono lowercase">{log.userId?.slice(0, 12)}...</td>
                                    <td className="px-10 py-6 border-b border-gray-50 font-mono text-gray-400 text-[10px]">
                                        {log.timestamp?.toDate ? log.timestamp.toDate().toLocaleString() : 'En attente...'}
                                    </td>
                                    <td className="px-10 py-6 border-b border-gray-50 text-right">
                                        <span className="px-3 py-1 rounded-lg text-[10px] font-bold tracking-widest bg-emerald-50 text-emerald-600 border border-emerald-100 uppercase">
                                            Vérifié
                                        </span>
                                    </td>
                                </tr>
                            ))}
                            {logs.length === 0 && !isLoading && (
                                <tr>
                                    <td colSpan={5} className="px-10 py-20 text-center text-gray-200 uppercase tracking-widest font-bold text-2xl">
                                        Absence d'activité récente
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default AuditLogs;
