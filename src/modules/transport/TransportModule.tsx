import React, { useState, useEffect } from 'react';
import { 
    Search, 
    Calendar, 
    MapPin, 
    Bus, 
    Clock, 
    ChevronRight,
    Users,
    CreditCard,
    CheckCircle2,
    Filter,
    Navigation2,
    Info,
    ArrowRightLeft,
    Ticket as TicketIcon,
    ShieldCheck,
    Shield,
    X
} from 'lucide-react';
import { cn } from '../../lib/utils';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { transportService, Trip, Booking } from '../../services/transportService';
import { useAgency } from '../../context/AgencyContext';
import { useAuth } from '../../context/AuthContext';
import { QRCodeSVG } from 'qrcode.react';

const SeatMap = ({ occupied = [], total, onSelect, selectedSeat }: any) => {
    const seats = Array.from({ length: total }, (_, i) => `${i + 1}`);

    return (
        <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-3 sm:gap-4 p-6 sm:p-8 bg-gray-50 rounded-[32px] border border-gray-100">
            {seats.map((seat) => (
                <button
                    key={seat}
                    disabled={occupied.includes(seat)}
                    onClick={() => onSelect(seat)}
                    className={cn(
                        "h-10 w-10 sm:h-12 sm:w-12 rounded-xl flex items-center justify-center text-xs font-bold transition-all duration-200",
                        occupied.includes(seat) 
                            ? "bg-gray-200 text-gray-400 cursor-not-allowed border border-gray-200" 
                            : selectedSeat === seat
                                ? "bg-[#111827] text-white scale-110 shadow-lg z-10"
                                : "bg-white text-gray-700 hover:bg-gray-100 border border-gray-200"
                    )}
                >
                    {seat}
                </button>
            ))}
        </div>
    );
};

const TripCard = ({ trip, onBook }: { trip: Trip, onBook: (trip: Trip) => void }) => (
    <div className="app-card app-card-interactive group">
        <div className="flex flex-col xl:flex-row items-center gap-8">
            <div className="flex items-center gap-4 min-w-[200px]">
                <div className="w-14 h-14 rounded-2xl bg-gray-50 flex items-center justify-center border border-gray-100 group-hover:bg-[#e7f5ef] group-hover:text-[#116b4a] transition-all">
                    <Bus size={24} />
                </div>
                <div>
                    <h4 className="text-sm font-bold text-gray-900">{trip.operator}</h4>
                    <div className="flex items-center gap-2 mt-1">
                        <div className="w-1.5 h-1.5 rounded-full bg-green-500" />
                        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Garanti</span>
                    </div>
                </div>
            </div>

            <div className="flex-1 w-full grid grid-cols-1 md:grid-cols-3 items-center gap-6 px-4">
                <div className="text-center md:text-left">
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2">Départ</p>
                    <h5 className="text-lg font-bold text-gray-900">{trip.departureCity}</h5>
                    <div className="flex items-center gap-2 mt-1 justify-center md:justify-start text-xs text-gray-500">
                        <Clock size={14} className="text-gray-400" />
                        <span>{trip.departureTime?.toDate ? trip.departureTime.toDate().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) : trip.departureTime}</span>
                    </div>
                </div>

                <div className="flex flex-col items-center justify-center px-4">
                    <div className="relative w-full flex items-center justify-center">
                        <div className="h-px w-full bg-gray-100" />
                        <div className="absolute inset-0 flex items-center justify-center">
                            <div className="w-8 h-8 rounded-full bg-white border border-gray-100 flex items-center justify-center shadow-sm">
                                <ChevronRight size={14} className="text-gray-400" />
                            </div>
                        </div>
                    </div>
                </div>

                <div className="text-center md:text-right">
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2">Arrivée</p>
                    <h5 className="text-lg font-bold text-gray-900">{trip.arrivalCity}</h5>
                    <div className="flex items-center gap-2 mt-1 justify-center md:justify-end text-xs text-gray-500">
                        <MapPin size={14} className="text-gray-400" />
                        <span>Gare Centrale</span>
                    </div>
                </div>
            </div>

            <div className="flex flex-row xl:flex-col items-center justify-between xl:justify-center gap-6 xl:min-w-[180px] w-full xl:w-auto xl:border-l border-gray-100 xl:pl-8">
                <div className="text-left xl:text-center">
                    <p className="text-2xl font-bold text-gray-900">{trip.price} <span className="text-xs text-gray-400 font-medium">FCFA</span></p>
                    <p className="text-[10px] font-bold text-green-600 mt-1 uppercase tracking-wider">{trip.availableSeats} places</p>
                </div>
                {(onBook as any) !== null && (
                    <button 
                        onClick={() => onBook(trip)}
                        className="btn btn-primary w-full shadow-lg shadow-green-900/10"
                    >
                        Réserver
                    </button>
                )}
            </div>
        </div>
    </div>
);

const TransportModule = () => {
    const navigate = useNavigate();
    const { activeAgencyId } = useAgency();
    const { user, role } = useAuth();
    const [trips, setTrips] = useState<Trip[]>([]);
    const [myBookings, setMyBookings] = useState<Booking[]>([]);
    const [selectedTrip, setSelectedTrip] = useState<Trip | null>(null);
    const [selectedSeat, setSelectedSeat] = useState<string | null>(null);
    const [passengerName, setPassengerName] = useState('');
    const [view, setView] = useState<'search' | 'history'>('search');
    const [isLoading, setIsLoading] = useState(false);
    const [bookingSuccess, setBookingSuccess] = useState<any>(null);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);

    useEffect(() => {
        if (user && activeAgencyId) {
            loadData();
        }
    }, [activeAgencyId, user]);

    const loadData = async () => {
        if (!user) return;
        setIsLoading(true);
        setErrorMessage(null);
        try {
            const [fetchedTrips, fetchedBookings] = await Promise.all([
                transportService.getTrips(activeAgencyId || undefined),
                transportService.getMyBookings()
            ]);
            setTrips(fetchedTrips);
            setMyBookings(fetchedBookings);
        } catch (error) {
            console.error('Error loading transport data:', error);
            setErrorMessage("Erreur lors de la récupération des données.");
        } finally {
            setIsLoading(false);
        }
    };

    const handleBooking = async () => {
        if (!selectedTrip || !selectedSeat || !passengerName) return;
        
        if (role !== 'client' && role !== 'super_admin') {
            setErrorMessage("Seuls les clients peuvent effectuer des réservations.");
            return;
        }

        setIsLoading(true);
        setErrorMessage(null);
        try {
            const result = await transportService.bookSeat(
                selectedTrip.id, 
                selectedSeat, 
                passengerName, 
                selectedTrip.agencyId
            );
            setBookingSuccess(result);
            await loadData();
        } catch (error: any) {
            setErrorMessage(error.message || "Échec de la réservation.");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="space-y-12 pb-32">
            {errorMessage && (
                <div className="fixed top-24 left-1/2 -translate-x-1/2 z-[110] bg-red-500/90 backdrop-blur-xl text-white px-8 py-4 rounded-2xl shadow-2xl border border-white/20 animate-in fade-in slide-in-from-top-4 font-black uppercase text-[10px] tracking-widest flex items-center gap-3">
                    <X size={16} className="cursor-pointer" onClick={() => setErrorMessage(null)} />
                    {errorMessage}
                </div>
            )}
            <header className="flex flex-col md:flex-row md:items-end justify-between gap-8">
                <div className="space-y-3">
                    <div className="flex items-center gap-3">
                        <Navigation2 size={20} className="text-[#116b4a] fill-[#116b4a]/20" />
                        <span className="text-[10px] font-bold uppercase tracking-widest text-gray-400">Services de Mobilité</span>
                    </div>
                    <h2 className="text-4xl font-bold tracking-tight text-gray-900">
                        Réserver un <span className="text-[#116b4a]">Voyage</span>
                    </h2>
                    <p className="text-gray-500 font-medium text-sm pl-0.5">Explorez les destinations et voyagez en toute sécurité.</p>
                </div>

                <div className="flex items-center bg-white p-1 rounded-2xl border border-gray-100 shadow-sm">
                    <button 
                        onClick={() => setView('search')}
                        className={cn(
                            "px-6 py-3 rounded-xl text-xs font-bold tracking-wide transition-all", 
                            view === 'search' ? "bg-[#111827] text-white shadow-md" : "text-gray-400 hover:text-gray-600"
                        )}
                    >
                        Rechercher
                    </button>
                    <button 
                        onClick={() => setView('history')}
                        className={cn(
                            "px-6 py-3 rounded-xl text-xs font-bold tracking-wide transition-all", 
                            view === 'history' ? "bg-[#111827] text-white shadow-md" : "text-gray-400 hover:text-gray-600"
                        )}
                    >
                        Mes Billets
                    </button>
                </div>
            </header>

            {view === 'search' ? (
                <>
                    <div className="app-card !p-8 relative overflow-hidden bg-[#111827]">
                        <div className="absolute top-0 right-0 w-64 h-64 bg-green-500/10 rounded-full blur-3xl" />
                        
                        <div className="relative z-10 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-10 gap-4">
                            <div className="xl:col-span-3 space-y-2">
                                <label className="text-[10px] font-bold uppercase tracking-widest text-gray-400 ml-2">Origine</label>
                                <div className="relative">
                                    <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
                                    <input 
                                        type="text" 
                                        placeholder="Ville de départ" 
                                        className="w-full bg-white/10 border border-white/10 rounded-2xl py-4 pl-12 pr-4 text-sm font-medium text-white focus:outline-none focus:border-green-500/50 transition-all placeholder:text-gray-500"
                                    />
                                </div>
                            </div>

                            <div className="xl:col-span-3 space-y-2">
                                <label className="text-[10px] font-bold uppercase tracking-widest text-gray-400 ml-2">Destination</label>
                                <div className="relative">
                                    <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
                                    <input 
                                        type="text" 
                                        placeholder="Ville d'arrivée" 
                                        className="w-full bg-white/10 border border-white/10 rounded-2xl py-4 pl-12 pr-4 text-sm font-medium text-white focus:outline-none focus:border-green-500/50 transition-all placeholder:text-gray-500"
                                    />
                                </div>
                            </div>

                            <div className="xl:col-span-3 space-y-2">
                                <label className="text-[10px] font-bold uppercase tracking-widest text-gray-400 ml-2">Date</label>
                                <div className="relative">
                                    <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
                                    <input 
                                        type="date" 
                                        className="w-full bg-white/10 border border-white/10 rounded-2xl py-4 pl-12 pr-4 text-sm font-medium text-white focus:outline-none focus:border-green-500/50 transition-all"
                                    />
                                </div>
                            </div>

                            <div className="xl:col-span-1 flex items-end">
                                <button className="w-full h-14 rounded-2xl bg-[#116b4a] text-white flex items-center justify-center shadow-lg hover:bg-[#0d543a] transition-all">
                                    <Search size={22} />
                                </button>
                            </div>
                        </div>
                    </div>

                    <div className="space-y-6">
                        {isLoading ? (
                            <div className="flex justify-center p-12">
                                <div className="w-12 h-12 border-4 border-premium-primary border-t-transparent rounded-full animate-spin" />
                            </div>
                        ) : trips.length > 0 ? (
                            trips.map(trip => (
                                <TripCard 
                                    key={trip.id} 
                                    trip={trip} 
                                    onBook={(role === 'client' || role === 'super_admin') ? setSelectedTrip : (null as any)} 
                                />
                            ))
                        ) : (
                            <div className="glass-card p-20 rounded-[48px] text-center">
                                <Bus size={48} className="mx-auto text-white/10 mb-6" />
                                <h3 className="text-2xl font-black italic tracking-tighter uppercase text-white/20">Aucun trajet disponible</h3>
                            </div>
                        )}
                    </div>
                </>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {myBookings.map(booking => (
                        <div key={booking.id} className="glass-card p-8 rounded-[40px] flex flex-col sm:flex-row gap-8 items-center bg-gradient-to-br from-white/5 to-transparent border border-white/5 relative overflow-hidden group">
                           <div className="absolute top-0 right-0 w-32 h-32 bg-premium-primary/5 rounded-full -translate-y-1/2 translate-x-1/2 blur-2xl group-hover:bg-premium-primary/10 transition-colors" />
                           <div className="w-32 h-32 bg-white rounded-3xl p-3 flex items-center justify-center relative z-10 shrink-0">
                               <QRCodeSVG value={booking.ticketCode} size={128} />
                           </div>
                           <div className="space-y-3 relative z-10 flex-1">
                               <div className="flex items-center gap-2">
                                   <TicketIcon size={14} className="text-premium-primary" />
                                   <span className="text-[10px] font-black uppercase tracking-[0.3em] text-white/40">{booking.ticketCode}</span>
                               </div>
                               <h4 className="text-2xl font-black italic tracking-tighter text-white">{booking.passengerName}</h4>
                               <div className="flex flex-wrap items-center gap-4 text-xs font-bold text-white/50">
                                   <div className="flex items-center gap-1">
                                       <Navigation2 size={12} /> Place {booking.seatNumber}
                                   </div>
                                   <div className="w-1.5 h-1.5 rounded-full bg-green-500" />
                                   <span>{booking.status === 'confirmed' ? 'Confirmé' : booking.status}</span>
                               </div>
                               <div className="pt-2">
                                   <button className="text-[9px] font-black uppercase tracking-widest text-premium-primary hover:text-white transition-colors">Détails du trajet →</button>
                               </div>
                           </div>
                        </div>
                    ))}
                    {myBookings.length === 0 && !isLoading && (
                        <div className="col-span-full glass-card p-20 rounded-[48px] text-center opacity-20">
                            <TicketIcon size={48} className="mx-auto mb-6" />
                            <h3 className="text-2xl font-black italic tracking-tighter uppercase">Historique vide</h3>
                        </div>
                    )}
                </div>
            )}

            {/* Booking Modal */}
            <AnimatePresence>
                {selectedTrip && (
                    <motion.div 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-[100] bg-black/90 backdrop-blur-2xl flex items-center justify-center p-4 md:p-8"
                    >
                        <motion.div 
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.9, opacity: 0 }}
                            className="bg-white w-full max-w-5xl rounded-[32px] overflow-hidden flex flex-col md:flex-row h-full max-h-[90vh] relative shadow-2xl"
                        >
                            <button 
                                onClick={() => { setSelectedTrip(null); setBookingSuccess(null); setSelectedSeat(null); setErrorMessage(null); }}
                                className="absolute top-6 right-6 p-3 rounded-xl bg-gray-50 border border-gray-100 text-gray-500 hover:bg-gray-100 transition-all z-[110]"
                            >
                                <X size={20} />
                            </button>

                            <div className="flex-1 overflow-y-auto flex flex-col md:flex-row">
                                <div className="flex-1 p-8 md:p-12">
                                    <div className="mb-10">
                                        <h3 className="text-3xl font-bold text-gray-900">Choix du siège</h3>
                                        <p className="text-sm font-medium text-gray-400 mt-1">Sélectionnez votre place préférée</p>
                                    </div>

                                    {bookingSuccess ? (
                                        <div className="flex flex-col items-center justify-center py-12 text-center">
                                            <div className="w-20 h-20 rounded-full bg-green-50 flex items-center justify-center mb-8">
                                                <CheckCircle2 size={40} className="text-green-600" />
                                            </div>
                                            <h4 className="text-3xl font-bold text-gray-900 mb-2">Billet Confirmé</h4>
                                            <p className="text-sm font-medium text-gray-400 max-w-xs mb-10">Votre réservation est validée. ticket disponible dans l'historique.</p>
                                            <div className="bg-white p-6 border border-gray-100 rounded-[32px] mb-10 shadow-sm">
                                                <QRCodeSVG value={bookingSuccess.ticketCode} size={200} />
                                            </div>
                                            <button 
                                                onClick={() => { setSelectedTrip(null); setBookingSuccess(null); setView('history'); }}
                                                className="btn btn-primary !px-12"
                                            >
                                                Voir mon billet
                                            </button>
                                        </div>
                                    ) : (
                                        <div className="space-y-12">
                                            <SeatMap 
                                                total={selectedTrip.totalSeats} 
                                                occupied={selectedTrip.occupiedSeats} 
                                                selectedSeat={selectedSeat}
                                                onSelect={setSelectedSeat}
                                            />
                                            
                                            <div className="flex flex-wrap justify-center gap-8 pt-8 border-t border-gray-100">
                                                <div className="flex items-center gap-2">
                                                    <div className="w-3 h-3 rounded-full bg-gray-200" />
                                                    <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Libre</span>
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <div className="w-3 h-3 rounded-full bg-[#111827]" />
                                                    <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Selectionné</span>
                                                </div>
                                                <div className="flex items-center gap-2 opacity-50">
                                                    <div className="w-3 h-3 rounded-full bg-gray-50 border border-gray-100" />
                                                    <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Occupé</span>
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                </div>

                                {!bookingSuccess && (
                                    <div className="w-full md:w-[400px] bg-gray-50 border-t md:border-t-0 md:border-l border-gray-100 p-8 md:p-12 flex flex-col shrink-0">
                                        <div className="space-y-10">
                                            <div className="space-y-4">
                                                <label className="text-[11px] font-bold uppercase tracking-widest text-gray-400 ml-1">Passager</label>
                                                <input 
                                                    type="text" 
                                                    value={passengerName}
                                                    onChange={(e) => setPassengerName(e.target.value)}
                                                    placeholder="Nom complet"
                                                    className="w-full bg-white border border-gray-100 rounded-2xl py-4 px-6 text-sm focus:outline-none focus:border-green-500 transition-all shadow-sm"
                                                />
                                            </div>

                                            <div className="p-8 rounded-[32px] bg-white border border-gray-100 space-y-6 shadow-sm">
                                                <div className="flex justify-between items-center text-[10px] font-bold uppercase tracking-wider text-gray-400">
                                                    <span>Prix unitaire</span>
                                                    <span>{selectedTrip.price} FCFA</span>
                                                </div>
                                                <div className="flex justify-between items-center text-[10px] font-bold uppercase tracking-wider text-gray-400">
                                                    <span>Siège</span>
                                                    <span className="text-[#116b4a]">{selectedSeat || 'Non choisi'}</span>
                                                </div>
                                                <div className="h-px w-full bg-gray-100" />
                                                <div className="space-y-1">
                                                    <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400">Total</p>
                                                    <p className="text-3xl font-bold text-gray-900">{selectedTrip.price} FCFA</p>
                                                </div>
                                            </div>

                                            <button 
                                                onClick={handleBooking}
                                                disabled={!selectedSeat || !passengerName || isLoading}
                                                className="btn btn-primary w-full h-16 shadow-lg shadow-green-900/10 disabled:opacity-50 transition-all"
                                            >
                                                {isLoading ? (
                                                    <div className="w-5 h-5 border-3 border-white/30 border-t-white rounded-full animate-spin" />
                                                ) : (
                                                    'Confirmer la réservation'
                                                )}
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            <div className="app-card flex flex-col md:flex-row items-center gap-6 border-gray-100">
                <div className="w-16 h-16 bg-green-50 rounded-full flex items-center justify-center border border-green-100">
                    <ShieldCheck size={32} className="text-[#116b4a]" />
                </div>
                <div className="flex-1 space-y-1 text-center md:text-left">
                    <h5 className="text-base font-bold text-gray-900">Voyagez l'esprit tranquille</h5>
                    <p className="text-xs font-medium text-gray-400 max-w-2xl">Tous les trajets sont suivis par GPS en temps réel. Assistance proactive 24/7 pour une sécurité optimale.</p>
                </div>
                <button className="btn btn-outline text-xs">En savoir plus</button>
            </div>
        </div>
    );
};

export default TransportModule;
