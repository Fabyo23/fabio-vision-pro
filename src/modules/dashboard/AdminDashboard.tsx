import React, { useState, useEffect } from 'react';
import { 
    Users, 
    Bus, 
    Ticket, 
    Tv,
    Activity,
    ArrowUpRight,
    ArrowDownRight,
    TrendingUp,
    Building2,
    Calendar,
    Clock,
    Zap,
    ShieldAlert,
    MapPin
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { 
    AreaChart, 
    Area, 
    XAxis, 
    YAxis, 
    CartesianGrid, 
    Tooltip, 
    ResponsiveContainer,
    BarChart,
    Bar,
    Cell
} from 'recharts';
import { cn } from '../../lib/utils';
import { auditService, AuditLog } from '../../services/auditService';
import { statsService, GlobalStats } from '../../services/statsService';
import { useAgency } from '../../context/AgencyContext';
import { seedService } from '../../services/seedService';
import { useAuth } from '../../context/AuthContext';

const data = [
    { name: 'Lun', sales: 4200, bookings: 2400, active: 120 },
    { name: 'Mar', sales: 3800, bookings: 4500, active: 180 },
    { name: 'Mer', sales: 5100, bookings: 3200, active: 200 },
    { name: 'Jeu', sales: 4800, bookings: 3908, active: 220 },
    { name: 'Ven', sales: 6200, bookings: 4800, active: 250 },
    { name: 'Sam', sales: 7100, bookings: 5800, active: 300 },
    { name: 'Dim', sales: 6800, bookings: 6300, active: 280 },
];

const StatCard = ({ label, value, trend, icon: Icon, colorClass, bgColor }: any) => (
    <div className="app-card group">
        <div className="flex justify-between items-start mb-6">
            <div className={cn("w-12 h-12 rounded-xl flex items-center justify-center border border-black/5", colorClass, bgColor)}>
                <Icon size={24} />
            </div>
            <div className={cn("flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-widest", trend > 0 ? "bg-green-50 text-green-600 border border-green-100" : "bg-red-50 text-red-600 border border-red-100")}>
                {trend > 0 ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
                {Math.abs(trend)}%
            </div>
        </div>
        
        <div>
            <h3 className="text-gray-400 text-[10px] font-bold uppercase tracking-widest mb-1">{label}</h3>
            <div className="flex items-center gap-2">
                <p className="text-3xl font-bold tracking-tight text-gray-900">{value}</p>
                <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
            </div>
        </div>
    </div>
);

const AdminDashboard = () => {
    const navigate = useNavigate();
    const { activeAgencyId } = useAgency();
    const { user, role, profile } = useAuth();
    const [stats, setStats] = useState<GlobalStats | null>(null);
    const [logs, setLogs] = useState<AuditLog[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isSeeding, setIsSeeding] = useState(false);

    const handleSeed = async () => {
        setIsSeeding(true);
        try {
            await seedService.seedInitialData(activeAgencyId || undefined);
            await loadDashboardData();
            alert("Données initiales générées avec succès.");
        } catch (error: any) {
            alert("Erreur de seeding: " + error.message);
        } finally {
            setIsSeeding(false);
        }
    };

    useEffect(() => {
        if (user) {
            loadDashboardData();
        }
    }, [activeAgencyId, user]);

    const loadDashboardData = async () => {
        if (!user || !role) return;
        setIsLoading(true);
        try {
            // RBAC Safety: Non-superadmins MUST provide an agencyId
            const targetAgencyId = role === 'super_admin' ? (activeAgencyId || undefined) : (activeAgencyId || profile?.agencyId);
            
            // If still no agencyId and not super_admin, we can't load stats yet
            if (role !== 'super_admin' && !targetAgencyId) {
                console.warn("[FABIO] No agency ID available for non-superadmin dashboard load");
                return;
            }

            const [fetchedStats, fetchedLogs] = await Promise.all([
                statsService.getGlobalStats(targetAgencyId),
                auditService.getRecentLogs(targetAgencyId)
            ]);
            setStats(fetchedStats);
            setLogs(fetchedLogs);
        } catch (error) {
            console.error('Error loading dashboard data:', error);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="space-y-10">
            <header className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                <div className="space-y-2">
                    <div className="flex items-center gap-3">
                        <Zap size={20} className="text-amber-500 fill-amber-500/20" />
                        <span className="text-[10px] font-bold uppercase tracking-widest text-gray-400">Analyse de Performance</span>
                    </div>
                    <h2 className="text-5xl font-bold tracking-tight text-gray-900 leading-none">
                        VUE D'ENSEMBLE <span className="text-gray-300">360°</span>
                    </h2>
                    <p className="text-gray-500 font-medium text-sm pl-0.5">Monitoring temps réel du réseau multi-agences Fabio Vision Pro.</p>
                </div>
                
                <div className="flex items-center gap-2 bg-gray-50 border border-gray-100 p-1.5 rounded-[24px]">
                    <button className="px-6 py-3 rounded-[18px] bg-white text-gray-900 text-[10px] font-bold uppercase tracking-widest shadow-sm">Aujourd'hui</button>
                    <button className="px-6 py-3 rounded-[18px] text-gray-400 text-[10px] font-bold uppercase tracking-widest hover:text-gray-900 transition-colors">Hebdo</button>
                    {stats?.totalTrips === 0 && (
                        <button 
                            onClick={handleSeed}
                            disabled={isSeeding}
                            className="px-6 py-3 rounded-[18px] bg-[#116b4a] text-white text-[10px] font-bold uppercase tracking-widest shadow-lg shadow-green-900/20"
                        >
                            {isSeeding ? 'Génération...' : 'Générer Démo'}
                        </button>
                    )}
                    <button onClick={loadDashboardData} className="p-3 bg-white rounded-full hover:bg-gray-100 transition-colors border border-gray-100">
                        <Activity size={14} className={isLoading ? 'animate-spin' : 'text-[#116b4a]'} />
                    </button>
                </div>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                <StatCard 
                    label="Agences Maîtres" 
                    value={stats?.totalAgencies || '0'} 
                    trend={12.5} 
                    icon={Building2} 
                    colorClass="text-blue-600"
                    bgColor="bg-blue-50"
                />
                <StatCard 
                    label="Tickets Émis" 
                    value={stats?.totalTickets || '0'} 
                    trend={24.2} 
                    icon={Ticket} 
                    colorClass="text-purple-600"
                    bgColor="bg-purple-50"
                />
                <StatCard 
                    label="Ventes Est." 
                    value={`${stats?.weeklyRevenue.toLocaleString() || '0'} FCFA`} 
                    trend={18.4} 
                    icon={TrendingUp} 
                    colorClass="text-amber-600"
                    bgColor="bg-amber-50"
                />
                <StatCard 
                    label="Utilisateurs" 
                    value={stats?.totalUsers || '0'} 
                    trend={5.2} 
                    icon={Users} 
                    colorClass="text-[#116b4a]"
                    bgColor="bg-green-50"
                />
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
                <div className="xl:col-span-2 space-y-8">
                    {/* Quick Access Management Cards */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        {[
                            { label: 'Itinéraires', icon: MapPin, path: '/transport/admin', color: 'text-[#116b4a] bg-green-50' },
                            { label: 'Voyages', icon: Calendar, path: '/transport/admin', color: 'text-blue-600 bg-blue-50' },
                            { label: 'Véhicules', icon: Bus, path: '/transport/admin', color: 'text-purple-600 bg-purple-50' },
                            { label: 'Chauffeurs', icon: Users, path: '/transport/admin', color: 'text-amber-600 bg-amber-50' },
                            { label: 'IPTV Stream', icon: Tv, path: '/iptv', color: 'text-red-600 bg-red-50' },
                            { label: 'Utilisateurs', icon: Users, path: '/users', color: 'text-emerald-600 bg-emerald-50' },
                        ].map((m, i) => (
                            <button 
                                key={i}
                                onClick={() => navigate(m.path)}
                                className={cn("bg-white p-6 rounded-[32px] flex flex-col items-center gap-4 transition-all hover:shadow-xl hover:-translate-y-1 group border border-gray-100")}
                            >
                                <div className={cn("w-12 h-12 rounded-2xl flex items-center justify-center transition-transform group-hover:scale-110", m.color)}>
                                    <m.icon size={24} />
                                </div>
                                <span className="text-[10px] font-bold uppercase tracking-widest text-gray-400 group-hover:text-gray-900 transition-colors">{m.label}</span>
                            </button>
                        ))}
                    </div>

                    <div className="bg-white p-10 rounded-[48px] border border-gray-100 shadow-sm relative overflow-hidden group">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-gray-50 rounded-full -translate-y-1/2 translate-x-1/2 blur-[100px] border border-gray-100 group-hover:bg-green-50 transition-colors duration-1000" />
                    
                    <div className="flex flex-col md:flex-row md:items-center justify-between mb-12 gap-6">
                        <div>
                            <h3 className="text-sm font-bold uppercase tracking-widest flex items-center gap-3 text-gray-900">
                                <span className="w-2 h-6 bg-[#116b4a] rounded-full" />
                                Courbe de Croissance
                            </h3>
                            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mt-2">Projection des revenus et réservations</p>
                        </div>
                    </div>

                    <div className="h-[350px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                                <defs>
                                    <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#116b4a" stopOpacity={0.15}/>
                                        <stop offset="95%" stopColor="#116b4a" stopOpacity={0}/>
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="5 5" stroke="#f1f5f9" vertical={false} />
                                <XAxis dataKey="name" stroke="#94a3b8" fontSize={10} axisLine={false} tickLine={false} tick={{ dy: 10 }} />
                                <YAxis stroke="#94a3b8" fontSize={10} axisLine={false} tickLine={false} />
                                <Tooltip 
                                    cursor={{ stroke: '#116b4a30', strokeWidth: 1 }}
                                    contentStyle={{ 
                                        backgroundColor: '#fff', 
                                        border: '1px solid #f1f5f9', 
                                        borderRadius: '24px',
                                        boxShadow: '0 20px 40px rgba(0,0,0,0.05)'
                                    }}
                                    itemStyle={{ color: '#0f172a', fontSize: '11px', fontWeight: '700', textTransform: 'uppercase' }}
                                />
                                <Area type="monotone" dataKey="sales" stroke="#116b4a" fillOpacity={1} fill="url(#colorSales)" strokeWidth={3} strokeLinecap="round" />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>

            <div className="bg-white p-10 rounded-[48px] border border-gray-100 shadow-sm flex flex-col">
                    <div className="mb-10">
                        <h3 className="text-sm font-bold uppercase tracking-widest flex items-center gap-3 text-gray-900">
                            <span className="w-2 h-6 bg-amber-400 rounded-full" />
                            Hubs Regionaux
                        </h3>
                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mt-2">Répartition de l'activité par zone</p>
                    </div>

                    <div className="flex-1 min-h-[300px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={data} layout="vertical" margin={{ left: -10 }}>
                                <XAxis type="number" hide />
                                <YAxis dataKey="name" type="category" stroke="#94a3b8" fontSize={10} axisLine={false} tickLine={false} />
                                <Tooltip 
                                    cursor={{ fill: '#f8fafc' }}
                                    contentStyle={{ 
                                        backgroundColor: '#fff', 
                                        border: '1px solid #f1f5f9', 
                                        borderRadius: '20px',
                                        boxShadow: '0 10px 20px rgba(0,0,0,0.02)'
                                    }}
                                />
                                <Bar dataKey="active" radius={[0, 10, 10, 0]} barSize={20}>
                                    {data.map((entry, index) => (
                                        <Cell key={index} fill={index === 4 ? '#116b4a' : '#f1f5f9'} />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>

                    <div className="mt-8 pt-8 border-t border-gray-50 space-y-4">
                        <div className="flex justify-between items-center text-[10px] font-bold uppercase tracking-widest">
                            <span className="text-gray-400">Hub Nord</span>
                            <span className="text-gray-900">82%</span>
                        </div>
                        <div className="w-full h-1.5 bg-gray-50 rounded-full overflow-hidden">
                            <div className="h-full bg-[#116b4a] w-[82%] rounded-full shadow-sm" />
                        </div>
                    </div>
            </div>
        </div>

        <div className="bg-white border border-gray-100 shadow-sm rounded-[48px] overflow-hidden">
                <div className="p-10 border-b border-gray-50 flex flex-col md:flex-row justify-between items-center gap-6">
                    <div>
                        <h3 className="text-sm font-bold uppercase tracking-widest flex items-center gap-3 text-gray-900">
                             <ShieldAlert size={18} className="text-[#116b4a]" />
                             Journal d'Audit
                        </h3>
                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mt-2">Dernières interactions système détectées</p>
                    </div>
                    <button 
                        onClick={() => navigate('/admin/logs')}
                        className="text-[10px] font-bold uppercase tracking-widest text-[#116b4a] hover:underline"
                    >
                        Voir tout le journal
                    </button>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="text-[9px] font-bold uppercase tracking-widest text-gray-400 border-b border-gray-50">
                                <th className="px-10 py-6">Événement</th>
                                <th className="px-10 py-6">ID Entité</th>
                                <th className="px-10 py-6">Agency ID</th>
                                <th className="px-10 py-6">Timestamp</th>
                                <th className="px-10 py-6 text-right">Statut</th>
                            </tr>
                        </thead>
                        <tbody className="text-sm">
                            {logs.map((log) => (
                                <tr key={log.id} className="group hover:bg-gray-50/50 transition-all">
                                    <td className="px-10 py-8 border-b border-gray-50">
                                        <div className="flex items-center gap-3 font-bold text-gray-900">
                                            <div className="w-1.5 h-1.5 rounded-full bg-[#116b4a]" />
                                            {log.actionType}
                                        </div>
                                    </td>
                                    <td className="px-10 py-8 border-b border-gray-50 text-gray-400 font-mono text-xs">{log.targetId || '---'}</td>
                                    <td className="px-10 py-8 border-b border-gray-50 text-gray-400 font-mono text-xs">{log.agencyId || 'Global'}</td>
                                    <td className="px-10 py-8 border-b border-gray-50 font-mono text-gray-400 text-[10px]">
                                        {log.timestamp?.toDate ? log.timestamp.toDate().toLocaleString() : 'Just now'}
                                    </td>
                                    <td className="px-10 py-8 border-b border-gray-50 text-right">
                                        <span className="px-3 py-1 rounded-lg text-[9px] font-bold tracking-widest bg-gray-50 text-gray-400 uppercase">
                                            TRACÉ
                                        </span>
                                    </td>
                                </tr>
                            ))}
                            {logs.length === 0 && (
                                <tr>
                                    <td colSpan={5} className="px-10 py-20 text-center text-gray-300 uppercase tracking-widest font-bold">Aucun log récent</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;
