import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, Shield, Building2, Navigation, ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';

const PortalSelector = () => {
    const navigate = useNavigate();
    const { user, role, loading } = useAuth();

    useEffect(() => {
        if (!loading && user && role) {
            // Redirect based on role
            if (role === 'super_admin') navigate('/superadmin/dashboard');
            else if (role === 'client') navigate('/client/dashboard');
            else navigate('/agency/dashboard');
        }
    }, [user, role, loading, navigate]);

    const portals = [
        {
            id: 'client',
            title: 'Espace Client',
            description: 'Réservations, billets et suivi de trajets',
            icon: User,
            color: 'from-blue-500/20 to-cyan-500/20',
            borderColor: 'border-blue-500/20',
            path: '/client/login'
        },
        {
            id: 'staff',
            title: 'Membre d\'Agence',
            description: 'Gestion, opérations et logistique',
            icon: Shield,
            color: 'from-premium-primary/20 to-emerald-500/20',
            borderColor: 'border-premium-primary/20',
            path: '/agency/login'
        }
    ];

    return (
        <div className="min-h-screen bg-[#05110d] flex items-center justify-center p-6 relative overflow-hidden">
            {/* Background Effects */}
            <div className="fixed inset-0 overflow-hidden pointer-events-none">
                <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-premium-primary/10 rounded-full blur-[120px]" />
                <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-500/10 rounded-full blur-[120px]" />
            </div>

            <div className="max-w-4xl w-full relative z-10">
                <div className="text-center mb-16">
                    <motion.div 
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="inline-block px-4 py-2 bg-white/5 border border-white/10 rounded-full mb-6"
                    >
                        <span className="text-[10px] font-black uppercase tracking-[0.4em] text-premium-primary">Fabio Vision Pro v2.0</span>
                    </motion.div>
                    <motion.h1 
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                        className="text-5xl md:text-7xl font-black italic tracking-tighter text-white uppercase"
                    >
                        Choisissez votre <span className="text-transparent bg-clip-text bg-gradient-to-r from-premium-primary to-emerald-400">Portail</span>
                    </motion.h1>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {portals.map((portal, index) => (
                        <motion.button
                            key={portal.id}
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: index * 0.1 + 0.2 }}
                            onClick={() => navigate(portal.path)}
                            className={`group relative glass-card p-10 rounded-[48px] border ${portal.borderColor} text-left transition-all hover:scale-[1.02] active:scale-[0.98] overflow-hidden`}
                        >
                            <div className={`absolute inset-0 bg-gradient-to-br ${portal.color} opacity-0 group-hover:opacity-100 transition-opacity`} />
                            
                            <div className="relative z-10">
                                <div className="w-16 h-16 bg-white/5 border border-white/10 rounded-2xl flex items-center justify-center mb-8 group-hover:scale-110 transition-transform group-hover:bg-premium-primary/20 group-hover:border-premium-primary/40">
                                    <portal.icon size={32} className="text-white group-hover:text-premium-primary transition-colors" />
                                </div>
                                <h2 className="text-3xl font-black italic tracking-tighter text-white mb-2 uppercase">{portal.title}</h2>
                                <p className="text-white/40 text-sm font-medium leading-relaxed mb-8">{portal.description}</p>
                                
                                <div className="flex items-center gap-3 text-white font-black uppercase tracking-widest text-[10px]">
                                    Accéder au portail
                                    <ArrowRight size={16} className="group-hover:translate-x-2 transition-transform text-premium-primary" />
                                </div>
                            </div>
                        </motion.button>
                    ))}
                </div>

                {/* Role Specific Quick Links (Secondary) */}
                <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.6 }}
                    className="mt-12 flex flex-wrap justify-center gap-6"
                >
                    <div className="text-[10px] font-black uppercase tracking-widest text-white/20 italic">Accès directs collaborateurs :</div>
                    <button onClick={() => navigate('/agency/login')} className="text-[10px] font-black uppercase tracking-widest text-white/40 hover:text-premium-primary transition-colors flex items-center gap-2">
                        <Building2 size={14} /> Admin Agence
                    </button>
                    <button onClick={() => navigate('/agency/login')} className="text-[10px] font-black uppercase tracking-widest text-white/40 hover:text-emerald-400 transition-colors flex items-center gap-2">
                        <Navigation size={14} /> Chauffeur
                    </button>
                </motion.div>
            </div>
        </div>
    );
};

export default PortalSelector;
