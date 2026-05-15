import React, { useState, useEffect } from 'react';
import { 
    Navigation2, 
    Bus, 
    Users, 
    MapPin, 
    Plus, 
    Calendar,
    Clock,
    Tag,
    ChevronRight,
    Search,
    Filter,
    MoreVertical,
    Info,
    Shield,
    ArrowLeft,
    X
} from 'lucide-react';
import { cn } from '../../lib/utils';
import { useNavigate } from 'react-router-dom';
import { transportService, Route, Trip, Bus as BusType, Driver, Fleet } from '../../services/transportService';
import { useAgency } from '../../context/AgencyContext';
import { useAuth } from '../../context/AuthContext';
import { agencyService, Agency } from '../../services/agencyService';
import { serverTimestamp } from 'firebase/firestore';

const TransportManagement = () => {
    const navigate = useNavigate();
    const { activeAgencyId } = useAgency();
    const { role } = useAuth();
    const [tab, setTab] = useState<'routes' | 'trips' | 'buses' | 'drivers' | 'fleets'>('trips');
    const [isLoading, setIsLoading] = useState(false);
    const [isActionLoading, setIsActionLoading] = useState(false);
    
    const [routes, setRoutes] = useState<Route[]>([]);
    const [trips, setTrips] = useState<Trip[]>([]);
    const [buses, setBuses] = useState<BusType[]>([]);
    const [drivers, setDrivers] = useState<Driver[]>([]);
    const [fleets, setFleets] = useState<Fleet[]>([]);
    const [agencies, setAgencies] = useState<Agency[]>([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [formData, setFormData] = useState<any>({ agencyId: activeAgencyId || '' });

    const [errorMessage, setErrorMessage] = useState<string | null>(null);
    const [successMessage, setSuccessMessage] = useState<string | null>(null);

    useEffect(() => {
        loadData();
    }, [activeAgencyId, tab]);

    useEffect(() => {
        if (activeAgencyId && !formData.agencyId) {
            setFormData((prev: any) => ({ ...prev, agencyId: activeAgencyId }));
        }
    }, [activeAgencyId]);

    useEffect(() => {
        if (role === 'super_admin') {
            loadAgencies();
        }
    }, [role]);

    const loadAgencies = async () => {
        try {
            const data = await agencyService.getAgencies();
            setAgencies(data);
        } catch (error) {
            console.error("Error loading agencies:", error);
        }
    };

    const loadData = async () => {
        setIsLoading(true);
        const targetAgencyId = role === 'super_admin' ? undefined : activeAgencyId;
        try {
            switch (tab) {
                case 'routes':
                    const r = await transportService.getRoutes(targetAgencyId || undefined);
                    setRoutes(r);
                    break;
                case 'trips':
                    const t = await transportService.getTrips(targetAgencyId || undefined);
                    setTrips(t);
                    break;
                case 'buses':
                    const b = await transportService.getBuses(targetAgencyId || undefined);
                    setBuses(b);
                    break;
                case 'drivers':
                    const d = await transportService.getDrivers(targetAgencyId || undefined);
                    setDrivers(d);
                    break;
                case 'fleets':
                    const f = await transportService.getFleets(targetAgencyId || undefined);
                    setFleets(f);
                    break;
            }
        } catch (error) {
            console.error('[TRANSPORT ADMIN] Error loading data:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault();
        setErrorMessage(null);
        setSuccessMessage(null);
        const agencyId = formData.agencyId || activeAgencyId;
        if (!agencyId) {
            setErrorMessage("Veuillez sélectionner une agence");
            return;
        }
        
        setIsActionLoading(true);
        try {
            switch (tab) {
                case 'routes':
                    await transportService.createRoute({ ...formData, agencyId, stops: formData.stops?.split(',').map((s: string) => s.trim()) || [] });
                    break;
                case 'trips':
                    await transportService.createTrip({ 
                        ...formData, 
                        agencyId, 
                        departureTime: new Date(formData.departureTime),
                        availableSeats: parseInt(formData.totalSeats),
                        totalSeats: parseInt(formData.totalSeats),
                        occupiedSeats: [],
                        status: formData.status || 'scheduled'
                    });
                    break;
                case 'buses':
                    await transportService.createBus({ ...formData, agencyId, capacity: parseInt(formData.capacity) });
                    break;
                case 'drivers':
                    await transportService.createDriver({ 
                        ...formData, 
                        agencyId,
                        userId: formData.userId || '',
                        status: formData.status || 'available'
                    });
                    break;
                case 'fleets':
                    await transportService.createFleet({ ...formData, agencyId });
                    break;
            }
            setSuccessMessage("Création réussie !");
            setTimeout(() => {
                setIsModalOpen(false);
                setSuccessMessage(null);
                setFormData({ agencyId: activeAgencyId || '' });
                loadData();
            }, 1500);
        } catch (error: any) {
            console.error("Error creating:", error);
            setErrorMessage(error.message || "Erreur lors de l'action. Vérifiez vos permissions.");
        } finally {
            setIsActionLoading(false);
        }
    };

    const handleDelete = async (id: string, agencyId?: string) => {
        const targetAgencyId = agencyId || activeAgencyId;
        if (!targetAgencyId && role !== 'super_admin') return;
        if (!window.confirm("Êtes-vous sûr de vouloir supprimer cet élément ? Cette action est irréversible et sera enregistrée.")) return;
        
        setIsActionLoading(true);
        try {
            await transportService.deleteItem(tab, id);
            loadData();
        } catch (error) {
            console.error("Error deleting:", error);
        } finally {
            setIsActionLoading(false);
        }
    };

    return (
        <div className="space-y-8">
            <header className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                <div className="space-y-4">
                    <button 
                        onClick={() => navigate('/transport')}
                        className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-gray-400 hover:text-[#116b4a] transition-colors mb-2 group"
                    >
                        <ArrowLeft size={14} className="group-hover:-translate-x-1 transition-transform" />
                        Retour au Portail
                    </button>
                    <div className="space-y-2">
                        <div className="flex items-center gap-3">
                            <Navigation2 size={20} className="text-[#116b4a] fill-[#116b4a]/20" />
                            <span className="text-[10px] font-bold uppercase tracking-widest text-gray-400">Gestion Opérationnelle</span>
                        </div>
                        <h2 className="text-4xl font-bold tracking-tight text-gray-900 leading-none">
                            LOGISTIQUE <span className="text-[#116b4a]">PRO</span>
                        </h2>
                        <p className="text-gray-500 font-medium text-sm pl-0.5">Pilotez votre flotte, vos chauffeurs et vos itinéraires en temps réel.</p>
                    </div>
                </div>
                
                <div className="flex items-center bg-white p-1 rounded-2xl border border-gray-100 shadow-sm overflow-x-auto">
                    {[
                        { id: 'fleets', label: 'Flottes', icon: Shield },
                        { id: 'buses', label: 'Véhicules', icon: Bus },
                        { id: 'drivers', label: 'Chauffeurs', icon: Users },
                        { id: 'routes', label: 'Itinéraires', icon: MapPin },
                        { id: 'trips', label: 'Voyages', icon: Calendar },
                    ].map((t: any) => (
                        <button 
                            key={t.id}
                            onClick={() => setTab(t.id)}
                            className={cn(
                                "px-5 py-2.5 rounded-xl text-xs font-bold tracking-wide transition-all flex items-center gap-2 shrink-0", 
                                tab === t.id ? "bg-[#111827] text-white shadow-md" : "text-gray-400 hover:text-gray-600"
                            )}
                        >
                            <t.icon size={14} />
                            {t.label}
                        </button>
                    ))}
                </div>
            </header>

            {/* Quick Actions & Search */}
            <div className="flex flex-col md:flex-row gap-4">
                <div className="relative flex-1 group">
                    <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-gray-600 transition-colors" size={18} />
                    <input 
                        type="text" 
                        placeholder={`Rechercher ${tab}...`}
                        className="w-full bg-white border border-gray-100 rounded-2xl py-4 pl-14 pr-6 text-sm font-medium focus:outline-none focus:border-green-500/50 shadow-sm transition-all"
                    />
                </div>
                <button onClick={() => setIsModalOpen(true)} className="btn btn-primary flex items-center gap-2 shadow-lg shadow-green-900/10">
                    <Plus size={18} /> Ajouter {tab === 'trips' ? 'un Voyage' : tab === 'routes' ? 'un Itinéraire' : tab === 'buses' ? 'un Véhicule' : tab === 'fleets' ? 'une Flotte' : 'un Chauffeur'}
                </button>
            </div>
               {/* Modal - Basic Implementation */}
            {isModalOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-gray-900/20 backdrop-blur-sm overflow-y-auto">
                    <div className="bg-white w-full max-w-2xl p-8 md:p-12 rounded-[32px] border border-gray-100 relative my-8 shadow-2xl">
                        <div className="flex justify-between items-center mb-8">
                                 <h3 className="text-2xl font-bold text-gray-900">Ajouter {tab === 'trips' ? 'un Voyage' : tab === 'routes' ? 'un Itinéraire' : tab === 'buses' ? 'un Véhicule' : tab === 'fleets' ? 'une Flotte' : 'un Chauffeur'}</h3>
                                 <button 
                                     onClick={() => setIsModalOpen(false)}
                                     className="p-2 hover:bg-gray-50 rounded-xl transition-colors text-gray-400 hover:text-gray-600"
                                 >
                                     <X size={24} />
                                 </button>
                        </div>

                        <form onSubmit={handleCreate} className="space-y-6">
                            {errorMessage && (
                                <div className="p-4 rounded-2xl bg-red-50 border border-red-100 text-red-600 text-xs font-bold text-center">
                                    {errorMessage}
                                </div>
                            )}
                            {successMessage && (
                                <div className="p-4 rounded-2xl bg-green-50 border border-green-100 text-green-600 text-xs font-bold text-center">
                                    {successMessage}
                                </div>
                            )}
                            {role === 'super_admin' && (
                                <div className="space-y-2">
                                    <label className="text-[10px] font-bold uppercase tracking-widest text-gray-400 ml-1">Agence de Rattachement</label>
                                    <select 
                                        required 
                                        value={formData.agencyId} 
                                        onChange={e => setFormData({...formData, agencyId: e.target.value})}
                                        className="w-full bg-gray-50 border border-gray-100 rounded-2xl p-4 text-sm font-medium focus:outline-none focus:border-green-500/50"
                                    >
                                        <option value="">Sélectionner une agence</option>
                                        {agencies.map(a => (
                                            <option key={a.id} value={a.id}>{a.name} ({a.city})</option>
                                        ))}
                                    </select>
                                </div>
                            )}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {tab === 'fleets' && (
                                    <>
                                        <div className="space-y-2">
                                            <label className="text-[10px] font-bold uppercase tracking-widest text-gray-400 ml-1">Nom de la Flotte</label>
                                            <input required name="name" onChange={e => setFormData({...formData, name: e.target.value})} className="w-full bg-gray-50 border border-gray-100 rounded-2xl p-4 text-sm font-medium" placeholder="ex: Flotte Sud" />
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-[10px] font-bold uppercase tracking-widest text-gray-400 ml-1">Description</label>
                                            <input name="description" onChange={e => setFormData({...formData, description: e.target.value})} className="w-full bg-gray-50 border border-gray-100 rounded-2xl p-4 text-sm font-medium" placeholder="Optionnel" />
                                        </div>
                                    </>
                                )}
                                {tab === 'routes' && (
                                    <>
                                        <div className="space-y-2">
                                            <label className="text-[10px] font-bold uppercase tracking-widest text-gray-400 ml-1">Nom de la Ligne</label>
                                            <input required name="name" onChange={e => setFormData({...formData, name: e.target.value})} className="w-full bg-gray-50 border border-gray-100 rounded-2xl p-4 text-sm font-medium" placeholder="ex: Abidjan Expess" />
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-[10px] font-bold uppercase tracking-widest text-gray-400 ml-1">Ville de Départ</label>
                                            <input required name="departureCity" onChange={e => setFormData({...formData, departureCity: e.target.value})} className="w-full bg-gray-50 border border-gray-100 rounded-2xl p-4 text-sm font-medium" placeholder="Abidjan" />
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-[10px] font-bold uppercase tracking-widest text-gray-400 ml-1">Ville d'Arrivée</label>
                                            <input required name="arrivalCity" onChange={e => setFormData({...formData, arrivalCity: e.target.value})} className="w-full bg-gray-50 border border-gray-100 rounded-2xl p-4 text-sm font-medium" placeholder="Yamoussoukro" />
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-[10px] font-bold uppercase tracking-widest text-gray-400 ml-1">Escales</label>
                                            <input name="stops" onChange={e => setFormData({...formData, stops: e.target.value})} className="w-full bg-gray-50 border border-gray-100 rounded-2xl p-4 text-sm font-medium" placeholder="Toumodi, Djékanou" />
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-[10px] font-bold uppercase tracking-widest text-gray-400 ml-1">Prix de Base (FCFA)</label>
                                            <input required type="number" name="basePrice" onChange={e => setFormData({...formData, basePrice: parseInt(e.target.value)})} className="w-full bg-gray-50 border border-gray-100 rounded-2xl p-4 text-sm font-medium" placeholder="5000" />
                                        </div>
                                    </>
                                )}

                                {tab === 'trips' && (
                                    <>
                                        <div className="space-y-2">
                                            <label className="text-[10px] font-bold uppercase tracking-widest text-gray-400 ml-1">Itinéraire</label>
                                            <select 
                                                required 
                                                onChange={e => {
                                                    const r = routes.find(route => route.id === e.target.value);
                                                    if (r) setFormData({...formData, routeId: r.id, departureCity: r.departureCity, arrivalCity: r.arrivalCity, price: r.basePrice});
                                                }}
                                                className="w-full bg-gray-50 border border-gray-100 rounded-2xl p-4 text-sm font-medium focus:outline-none"
                                            >
                                                <option value="">Sélectionner un itinéraire</option>
                                                {routes.map(r => (
                                                    <option key={r.id} value={r.id}>{r.name} ({r.departureCity} → {r.arrivalCity})</option>
                                                ))}
                                            </select>
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-[10px] font-bold uppercase tracking-widest text-gray-400 ml-1">Véhicule (Bus)</label>
                                            <select 
                                                required 
                                                onChange={e => {
                                                    const b = buses.find(bus => bus.id === e.target.value);
                                                    if (b) setFormData({...formData, busId: b.id, totalSeats: b.capacity});
                                                }}
                                                className="w-full bg-gray-50 border border-gray-100 rounded-2xl p-4 text-sm font-medium focus:outline-none"
                                            >
                                                <option value="">Sélectionner un bus</option>
                                                {buses.map(b => (
                                                    <option key={b.id} value={b.id}>{b.plateNumber} ({b.model} - {b.capacity} pl)</option>
                                                ))}
                                            </select>
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-[10px] font-bold uppercase tracking-widest text-gray-400 ml-1">Chauffeur</label>
                                            <select 
                                                required 
                                                onChange={e => setFormData({...formData, driverId: e.target.value})}
                                                className="w-full bg-gray-50 border border-gray-100 rounded-2xl p-4 text-sm font-medium focus:outline-none"
                                            >
                                                <option value="">Sélectionner un chauffeur</option>
                                                {drivers.map(d => (
                                                    <option key={d.id} value={d.id}>{d.name}</option>
                                                ))}
                                            </select>
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-[10px] font-bold uppercase tracking-widest text-gray-400 ml-1">Date et Heure</label>
                                            <input required type="datetime-local" name="departureTime" onChange={e => setFormData({...formData, departureTime: e.target.value})} className="w-full bg-gray-50 border border-gray-100 rounded-2xl p-4 text-sm font-medium" />
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-[10px] font-bold uppercase tracking-widest text-gray-400 ml-1">Opérateur</label>
                                            <input required name="operator" onChange={e => setFormData({...formData, operator: e.target.value})} className="w-full bg-gray-50 border border-gray-100 rounded-2xl p-4 text-sm font-medium" placeholder="ex: Compagnie A" />
                                        </div>
                                    </>
                                )}

                                {tab === 'buses' && (
                                    <>
                                        <div className="space-y-2">
                                            <label className="text-[10px] font-bold uppercase tracking-widest text-gray-400 ml-1">Flotte</label>
                                            <select 
                                                required 
                                                onChange={e => setFormData({...formData, fleetId: e.target.value})}
                                                className="w-full bg-gray-50 border border-gray-100 rounded-2xl p-4 text-sm font-medium focus:outline-none"
                                            >
                                                <option value="">Séléctionner une flotte</option>
                                                {fleets.map(f => (
                                                    <option key={f.id} value={f.id}>{f.name}</option>
                                                ))}
                                            </select>
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-[10px] font-bold uppercase tracking-widest text-gray-400 ml-1">Immatriculation</label>
                                            <input required name="plateNumber" onChange={e => setFormData({...formData, plateNumber: e.target.value})} className="w-full bg-gray-50 border border-gray-100 rounded-2xl p-4 text-sm font-medium" placeholder="AB-123-CD" />
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-[10px] font-bold uppercase tracking-widest text-gray-400 ml-1">Modèle</label>
                                            <input required name="model" onChange={e => setFormData({...formData, model: e.target.value})} className="w-full bg-gray-50 border border-gray-100 rounded-2xl p-4 text-sm font-medium" placeholder="Mercedes Tourismo" />
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-[10px] font-bold uppercase tracking-widest text-gray-400 ml-1">Capacité</label>
                                            <input required type="number" name="capacity" onChange={e => setFormData({...formData, capacity: e.target.value})} className="w-full bg-gray-50 border border-gray-100 rounded-2xl p-4 text-sm font-medium" />
                                        </div>
                                    </>
                                )}

                                {tab === 'drivers' && (
                                    <>
                                        <div className="space-y-2">
                                            <label className="text-[10px] font-bold uppercase tracking-widest text-gray-400 ml-1">Nom Complet</label>
                                            <input required name="name" onChange={e => setFormData({...formData, name: e.target.value})} className="w-full bg-gray-50 border border-gray-100 rounded-2xl p-4 text-sm font-medium" placeholder="Amadou Koné" />
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-[10px] font-bold uppercase tracking-widest text-gray-400 ml-1">Numéro de Permis</label>
                                            <input required name="licenseNumber" onChange={e => setFormData({...formData, licenseNumber: e.target.value})} className="w-full bg-gray-50 border border-gray-100 rounded-2xl p-4 text-sm font-medium" placeholder="CI-789-XP" />
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-[10px] font-bold uppercase tracking-widest text-gray-400 ml-1">Téléphone</label>
                                            <input required name="phone" onChange={e => setFormData({...formData, phone: e.target.value})} className="w-full bg-gray-50 border border-gray-100 rounded-2xl p-4 text-sm font-medium" placeholder="+225 00000000" />
                                        </div>
                                    </>
                                )}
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
                                    {isActionLoading ? "..." : `Confirmer l'ajout`}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Content Area */}
            {isLoading ? (
                <div className="app-card !p-20 flex items-center justify-center">
                    <div className="w-10 h-10 border-4 border-[#116b4a] border-t-transparent rounded-full animate-spin" />
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
       {tab === 'fleets' && fleets.map(f => (
                        <div key={f.id} className="app-card app-card-interactive group">
                           <div className="flex justify-between items-start mb-6">
                               <div className="w-12 h-12 bg-gray-50 rounded-2xl flex items-center justify-center border border-gray-100 group-hover:bg-[#e7f5ef] group-hover:text-[#116b4a] transition-all">
                                    <Shield size={22} />
                               </div>
                               <button 
                                    onClick={() => handleDelete(f.id, f.agencyId)}
                                    className="p-2 text-gray-300 hover:text-red-500 transition-colors"
                                >
                                    <MoreVertical size={18} />
                                </button>
                           </div>
                           <h4 className="text-xl font-bold text-gray-900 mb-1">{f.name}</h4>
                           <p className="text-xs font-medium text-gray-400 mb-6 line-clamp-1">{f.description || 'Flotte opérationnelle'}</p>
                           
                           <div className="pt-4 border-t border-gray-100 flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-gray-400">
                                <span>ID Agence</span>
                                <span className="text-gray-900">#{f.agencyId.slice(0, 8)}</span>
                           </div>
                        </div>
                    ))}

                    {tab === 'trips' && trips.map(trip => (
                        <div key={trip.id} className="app-card app-card-interactive group">
                           <div className="flex justify-between items-start mb-6">
                               <div className="w-12 h-12 bg-gray-50 rounded-2xl flex items-center justify-center border border-gray-100 group-hover:bg-[#e7f5ef] group-hover:text-[#116b4a] transition-all">
                                    <Calendar size={22} />
                               </div>
                               <div className="flex items-center gap-2">
                                   <span className={cn(
                                       "px-2 py-1 rounded-lg text-[9px] font-bold uppercase tracking-wider",
                                       trip.status === 'scheduled' ? "bg-blue-50 text-blue-600" :
                                       trip.status === 'boarding' ? "bg-yellow-50 text-yellow-600" :
                                       "bg-green-50 text-green-600"
                                   )}>
                                       {trip.status}
                                   </span>
                                   <button 
                                        onClick={() => handleDelete(trip.id, trip.agencyId)}
                                        className="p-1 text-gray-300 hover:text-red-500 transition-colors"
                                    >
                                        <MoreVertical size={16} />
                                    </button>
                               </div>
                           </div>
                           <div className="flex items-center gap-3 mb-6">
                               <div className="text-left">
                                   <h4 className="text-lg font-bold text-gray-900">{trip.departureCity}</h4>
                                   <p className="text-[10px] font-bold text-gray-400 uppercase">Départ</p>
                               </div>
                               <ChevronRight className="text-gray-200" size={16} />
                               <div className="text-left">
                                   <h4 className="text-lg font-bold text-gray-900">{trip.arrivalCity}</h4>
                                   <p className="text-[10px] font-bold text-gray-400 uppercase">Arrivée</p>
                               </div>
                           </div>
                           
                           <div className="space-y-4 pt-4 border-t border-gray-100">
                               <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider">
                                   <span className="text-gray-400">Remplissage</span>
                                   <span className="text-gray-900">{trip.totalSeats - trip.availableSeats} / {trip.totalSeats} places</span>
                               </div>
                               <div className="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden">
                                   <div 
                                        className="h-full bg-[#116b4a] rounded-full transition-all" 
                                        style={{ width: `${((trip.totalSeats - trip.availableSeats) / trip.totalSeats) * 100}%` }}
                                   />
                               </div>
                           </div>
                        </div>
                    ))}

                    {tab === 'buses' && buses.map(bus => (
                        <div key={bus.id} className="app-card app-card-interactive group">
                           <div className="flex justify-between items-start mb-6">
                               <div className="w-12 h-12 bg-gray-50 rounded-2xl flex items-center justify-center border border-gray-100 group-hover:bg-[#e7f5ef] group-hover:text-[#116b4a] transition-all">
                                    <Bus size={22} />
                               </div>
                               <button 
                                    onClick={() => handleDelete(bus.id, bus.agencyId)}
                                    className="p-2 text-gray-300 hover:text-red-500 transition-colors"
                                >
                                    <MoreVertical size={18} />
                                </button>
                           </div>
                           <h4 className="text-xl font-bold text-gray-900 mb-1">{bus.plateNumber}</h4>
                           <p className="text-xs font-medium text-gray-400 mb-6">{bus.model} • {bus.capacity} places</p>
                           
                           <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                               <div className="flex items-center gap-2 px-3 py-1 bg-gray-50 rounded-lg text-[9px] font-bold uppercase tracking-wider text-gray-500">
                                   <Tag size={12} />
                                   <span>{bus.type}</span>
                               </div>
                               <span className={cn(
                                   "w-2 h-2 rounded-full",
                                   bus.status === 'active' ? "bg-green-500" : "bg-red-500"
                               )} />
                           </div>
                        </div>
                    ))}

                    {tab === 'drivers' && drivers.map(driver => (
                        <div key={driver.id} className="app-card app-card-interactive group">
                           <div className="flex items-center gap-4 mb-6">
                               <div className="w-14 h-14 bg-gray-50 rounded-2xl border border-gray-100 flex items-center justify-center text-gray-400">
                                   <Users size={24} />
                               </div>
                               <div className="flex-1">
                                    <h4 className="text-lg font-bold text-gray-900 leading-tight">{driver.name}</h4>
                                    <div className="flex items-center gap-2 mt-1">
                                        <div className={cn("w-1.5 h-1.5 rounded-full", driver.status === 'available' ? "bg-green-500" : "bg-yellow-500")} />
                                        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{driver.status}</span>
                                    </div>
                               </div>
                               <button 
                                    onClick={() => handleDelete(driver.id, driver.agencyId)}
                                    className="p-2 text-gray-300 hover:text-red-500 transition-colors self-start"
                                >
                                    <MoreVertical size={18} />
                                </button>
                           </div>
                           <div className="pt-4 border-t border-gray-100 space-y-2">
                               <div className="flex justify-between items-center text-[10px] font-bold uppercase tracking-wider">
                                   <span className="text-gray-400">Permis</span>
                                   <span className="text-gray-900 font-mono">{driver.licenseNumber}</span>
                               </div>
                           </div>
                        </div>
                    ))}

                    {tab === 'routes' && routes.map(route => (
                        <div key={route.id} className="app-card app-card-interactive group">
                           <div className="flex justify-between items-start mb-6">
                               <div className="w-12 h-12 bg-gray-50 rounded-2xl flex items-center justify-center border border-gray-100 group-hover:bg-[#e7f5ef] group-hover:text-[#116b4a] transition-all">
                                    <MapPin size={22} />
                               </div>
                               <div className="text-right">
                                   <p className="text-lg font-bold text-gray-900">{route.basePrice} <span className="text-[10px] text-gray-400 uppercase">F</span></p>
                                   <p className="text-[8px] font-bold text-gray-400 uppercase tracking-widest">Base</p>
                               </div>
                               <button 
                                    onClick={() => handleDelete(route.id, route.agencyId)}
                                    className="p-2 text-gray-300 hover:text-red-500 transition-colors absolute top-4 right-4"
                                >
                                    <MoreVertical size={18} />
                                </button>
                           </div>
                           <h4 className="text-xl font-bold text-gray-900 mb-1">{route.name}</h4>
                           <p className="text-xs font-medium text-gray-400 mb-6">{route.departureCity} ⇄ {route.arrivalCity}</p>
                           
                           <div className="flex flex-wrap gap-2 pt-4 border-t border-gray-100">
                               {route.stops?.map(stop => (
                                   <span key={stop} className="px-2 py-1 bg-gray-50 rounded-lg text-[9px] font-bold text-gray-500">{stop}</span>
                               ))}
                           </div>
                        </div>
                    ))}
                </div>
            )}

            {((tab === 'trips' && trips.length === 0) || 
              (tab === 'buses' && buses.length === 0) || 
              (tab === 'drivers' && drivers.length === 0) ||
              (tab === 'fleets' && fleets.length === 0) ||
              (tab === 'routes' && routes.length === 0)) && !isLoading && (
                <div className="bg-white border border-gray-100 p-20 rounded-[48px] text-center shadow-sm">
                    <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-6 border border-gray-100">
                        <Plus size={32} className="text-gray-200" />
                    </div>
                    <h3 className="text-2xl font-bold text-gray-900">Aucun élément trouvé</h3>
                    <p className="text-xs font-medium text-gray-400 mt-4">Utilisez le bouton ajouter pour commencer à organiser votre logistique.</p>
                </div>
            )}

            <div className="bg-white border border-gray-100 shadow-sm rounded-[32px] p-8 flex items-center gap-6">
                <div className="w-14 h-14 bg-green-50 rounded-2xl flex items-center justify-center border border-green-100 shrink-0">
                    <Shield size={24} className="text-[#116b4a]" />
                </div>
                <div>
                    <h5 className="text-base font-bold text-gray-900">Sécurité & Conformité</h5>
                    <p className="text-xs font-medium text-gray-400 mt-1">Chaque modification est tracée dans le journal d'audit pour garantir la traçabilité des opérations.</p>
                </div>
            </div>
        </div>
    );
};

export default TransportManagement;
