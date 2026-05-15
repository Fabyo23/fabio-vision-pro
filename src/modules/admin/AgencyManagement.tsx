import React, { useState, useEffect } from 'react';
import { 
    Building2, 
    Plus, 
    Globe, 
    MapPin, 
    Phone, 
    MoreVertical, 
    ExternalLink,
    CheckCircle2,
    Clock,
    ArrowLeft
} from 'lucide-react';
import { cn } from '../../lib/utils';
import { useNavigate } from 'react-router-dom';
import { agencyService, Agency } from '../../services/agencyService';

const AgencyManagement = () => {
    const navigate = useNavigate();
    const [agencies, setAgencies] = useState<Agency[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [isActionLoading, setIsActionLoading] = useState(false);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [formData, setFormData] = useState({ name: '', city: '', country: 'Côte d\'Ivoire', agencyId: '' });

    useEffect(() => {
        loadAgencies();
    }, []);

    const loadAgencies = async () => {
        setIsLoading(true);
        try {
            const data = await agencyService.getAgencies();
            setAgencies(data || []);
        } catch (error) {
            console.error('Error loading agencies:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleCreateAgency = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsActionLoading(true);
        try {
            await agencyService.createAgency({
                ...formData,
                status: 'inactive'
            });
            setIsModalOpen(false);
            setFormData({ name: '', city: '', country: 'Côte d\'Ivoire', agencyId: '' });
            loadAgencies();
        } catch (error) {
            console.error("Error creating agency:", error);
            alert("Erreur lors de la création de l'agence. Vérifiez vos permissions.");
        } finally {
            setIsActionLoading(false);
        }
    };

    const toggleStatus = async (id: string, current: string) => {
        const next = current === 'active' ? 'inactive' : 'active';
        setIsActionLoading(true);
        try {
            await agencyService.updateAgencyStatus(id, next);
            loadAgencies();
        } catch (error) {
            console.error("Error toggling status:", error);
        } finally {
            setIsActionLoading(false);
        }
    };

    return (
        <div className="space-y-8">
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
                            <Building2 size={20} className="text-[#116b4a] fill-[#116b4a]/20" />
                            <span className="text-[10px] font-bold uppercase tracking-widest text-gray-400">Infrastructure Réseau</span>
                        </div>
                        <h2 className="text-4xl font-bold tracking-tight text-gray-900 leading-none">
                            AGENCES <span className="text-[#116b4a]">PARTENAIRES</span>
                        </h2>
                        <p className="text-gray-500 font-medium text-sm pl-0.5">Pilotez le déploiement et la conformité des terminaux à l'échelle nationale.</p>
                    </div>
                </div>
                <button 
                    onClick={() => setIsModalOpen(true)}
                    className="btn btn-primary flex items-center gap-2 shadow-lg shadow-green-900/10"
                >
                    <Plus size={18} /> Nouvelle Agence
                </button>
            </header>

            {isModalOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-gray-900/20 backdrop-blur-sm overflow-y-auto">
                    <div className="bg-white w-full max-w-xl p-8 md:p-12 rounded-[32px] border border-gray-100 relative my-8 shadow-2xl">
                        <div className="flex justify-between items-center mb-10">
                                <div className="space-y-1">
                                    <h3 className="text-2xl font-bold text-gray-900">DÉPLOIEMENT</h3>
                                    <p className="text-xs font-medium text-gray-400">Initialisation d'une nouvelle unité opérationnelle</p>
                                </div>
                                <button 
                                     onClick={() => setIsModalOpen(false)}
                                     className="p-2 hover:bg-gray-50 rounded-xl transition-colors text-gray-400 hover:text-gray-600"
                                 >
                                     <ArrowLeft size={24} className="hidden" />
                                     <span className="text-xl font-bold">×</span>
                                 </button>
                        </div>

                        <form onSubmit={handleCreateAgency} className="space-y-6">
                            <div className="space-y-6">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-bold uppercase tracking-widest text-gray-400 ml-1">Nom de l'Agence</label>
                                    <input 
                                        required 
                                        value={formData.name}
                                        onChange={e => setFormData({...formData, name: e.target.value})}
                                        className="w-full bg-gray-50 border border-gray-100 rounded-2xl p-4 text-sm font-medium focus:outline-none focus:border-green-500/50 transition-all" 
                                        placeholder="ex: Fabio Express Yamoussoukro" 
                                    />
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-bold uppercase tracking-widest text-gray-400 ml-1">ID Technique (UID)</label>
                                        <input 
                                            required 
                                            value={formData.agencyId}
                                            onChange={e => setFormData({...formData, agencyId: e.target.value})}
                                            className="w-full bg-gray-50 border border-gray-100 rounded-2xl p-4 text-sm font-medium transition-all uppercase" 
                                            placeholder="ex: FYK-001" 
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-bold uppercase tracking-widest text-gray-400 ml-1">Ville Siège</label>
                                        <input 
                                            required 
                                            value={formData.city}
                                            onChange={e => setFormData({...formData, city: e.target.value})}
                                            className="w-full bg-gray-50 border border-gray-100 rounded-2xl p-4 text-sm font-medium transition-all" 
                                            placeholder="ex: Yamoussoukro" 
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="flex flex-col md:flex-row gap-4 mt-10 p-1 bg-gray-50 rounded-[20px]">
                                <button 
                                    type="button" 
                                    onClick={() => setIsModalOpen(false)}
                                    className="flex-1 px-8 py-4 rounded-xl text-xs font-bold text-gray-400 hover:text-gray-600 transition-all uppercase tracking-widest"
                                >
                                    Annuler
                                </button>
                                <button 
                                    type="submit" 
                                    disabled={isActionLoading}
                                    className="flex-[2] btn btn-primary !py-4 shadow-lg shadow-green-900/10"
                                >
                                    {isActionLoading ? "..." : "CONFIRMER LE DÉPLOIEMENT"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {isLoading ? (
                <div className="app-card !p-20 flex items-center justify-center">
                    <div className="w-10 h-10 border-4 border-[#116b4a] border-t-transparent rounded-full animate-spin" />
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
                    {agencies.map((agency) => (
                        <div key={agency.id} className="app-card app-card-interactive group">
                           <div className="flex justify-between items-start mb-8">
                                <div className="w-16 h-16 bg-gray-50 rounded-2xl border border-gray-100 flex items-center justify-center group-hover:bg-[#e7f5ef] group-hover:text-[#116b4a] transition-all duration-500">
                                    <Building2 size={28} />
                                </div>
                                <div className="flex flex-col items-end gap-2 text-right">
                                    <span className={cn(
                                        "px-3 py-1 rounded-lg text-[9px] font-bold uppercase tracking-widest",
                                        agency.status === 'active' ? "bg-green-50 text-green-600" : "bg-red-50 text-red-600"
                                    )}>
                                        {agency.status === 'active' ? 'Opérationnelle' : 'Suspendue'}
                                    </span>
                                    <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">#{agency.agencyId}</span>
                                </div>
                            </div>

                            <div className="space-y-1 mb-8 text-left">
                                <h3 className="text-xl font-bold text-gray-900 leading-tight group-hover:text-[#116b4a] transition-colors">{agency.name}</h3>
                                <div className="flex items-center gap-2 text-gray-400 text-xs font-medium">
                                    <MapPin size={12} className="text-[#116b4a]" />
                                    {agency.city}, {agency.country || 'Côte d\'Ivoire'}
                                </div>
                            </div>

                            <div className="space-y-4 pt-6 border-t border-gray-100">
                                <div className="flex justify-between items-center text-[10px] font-bold uppercase tracking-widest">
                                    <div className="flex items-center gap-2 text-gray-400">
                                        <Globe size={14} /> Terminaux Actifs
                                    </div>
                                    <span className="text-gray-900 font-bold">12 / 15</span>
                                </div>
                                <div className="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden">
                                    <div className="h-full bg-[#116b4a] w-[80%] rounded-full opacity-60 group-hover:opacity-100 transition-opacity" />
                                </div>
                            </div>

                            <div className="flex items-center justify-between mt-8">
                                <button 
                                    onClick={() => toggleStatus(agency.id, agency.status)}
                                    disabled={isActionLoading}
                                    className="px-6 py-2.5 rounded-xl border border-gray-100 text-[10px] font-bold text-gray-600 uppercase tracking-widest hover:bg-gray-50 transition-all font-bold"
                                >
                                    {agency.status === 'active' ? 'Suspendre' : 'Réactiver'}
                                </button>
                                <button className="p-2.5 bg-gray-50 rounded-xl hover:text-[#116b4a] transition-all text-gray-400">
                                    <ExternalLink size={18} />
                                </button>
                            </div>
                        </div>
                    ))}

                    <button 
                        onClick={() => setIsModalOpen(true)}
                        className="app-card border-dashed border-2 border-gray-200 flex flex-col items-center justify-center gap-4 group hover:border-[#116b4a]/50 hover:bg-gray-50/50 transition-all min-h-[320px]"
                    >
                        <div className="w-16 h-16 rounded-full bg-gray-50 flex items-center justify-center group-hover:scale-110 transition-transform border border-gray-100">
                            <Plus size={32} className="text-gray-300" />
                        </div>
                        <div className="text-center">
                            <h4 className="text-xl font-bold text-gray-300 group-hover:text-gray-600 transition-colors">Déployer Nouvelle Agence</h4>
                            <p className="text-[10px] font-bold uppercase tracking-widest text-gray-300 mt-2">Nouveau Terminal de Liaison</p>
                        </div>
                    </button>
                </div>
            )}

            <div className="bg-white border border-gray-100 shadow-sm rounded-[32px] p-8 flex items-center gap-6">
                 <div className="w-14 h-14 bg-green-50 rounded-2xl border border-green-100 flex items-center justify-center shrink-0">
                     <CheckCircle2 size={32} className="text-[#116b4a]" />
                 </div>
                 <div className="flex-1 space-y-1">
                     <h4 className="text-lg font-bold text-gray-900">Certification Fabio Vision Connect</h4>
                     <p className="text-xs font-medium text-gray-400 leading-relaxed max-w-4xl">Chaque agence listée ci-dessus a passé le protocole de vérification de connectivité. Les services sont synchronisés en temps réel avec le core-system.</p>
                 </div>
                 <div className="flex items-center gap-2 text-gray-400">
                     <Clock size={16} />
                     <span className="text-[10px] font-bold uppercase tracking-widest">Temps réel</span>
                 </div>
            </div>
        </div>
    );
};

export default AgencyManagement;
