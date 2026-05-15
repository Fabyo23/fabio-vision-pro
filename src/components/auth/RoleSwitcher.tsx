import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Shield, User, Navigation, Building2, ChevronUp, ChevronDown, FlaskConical } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const RoleSwitcher = () => {
    const { user, role, switchRole } = useAuth();
    const [isExpanded, setIsExpanded] = useState(false);

    // Only allow specific debug accounts or development mode
    const isDev = (import.meta as any).env.DEV;
    const isBootstrap = user?.email?.toLowerCase() === 'fabriceallechi@gmail.com' || user?.email?.toLowerCase() === 'deniseban1988@gmail.com';
    
    if (!isDev && !isBootstrap) return null;

    const roles = [
        { id: 'super_admin', label: 'Super Admin', icon: Shield, agencyId: null },
        { id: 'agency_admin', label: 'Admin Agence', icon: Building2, agencyId: 'agency_1' },
        { id: 'driver', label: 'Chauffeur', icon: Navigation, agencyId: 'agency_1' },
        { id: 'client', label: 'Client', icon: User, agencyId: null },
    ];

    return (
        <div className="fixed bottom-6 right-6 z-[100] flex flex-col items-end gap-3">
            <AnimatePresence>
                {isExpanded && (
                    <motion.div 
                        initial={{ opacity: 0, scale: 0.9, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.9, y: 20 }}
                        className="bg-[#051c15]/95 backdrop-blur-2xl border border-white/10 p-4 rounded-[24px] shadow-[0_0_50px_rgba(0,0,0,0.5)] flex flex-col gap-3 min-w-[180px]"
                    >
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <FlaskConical size={12} className="text-premium-primary" />
                                <span className="text-[9px] font-black uppercase tracking-widest text-white/60">Labo RBAC</span>
                            </div>
                            <div className="px-2 py-0.5 bg-premium-primary/20 rounded-full border border-premium-primary/30">
                                <span className="text-[7px] font-black uppercase text-premium-primary tracking-tighter">{role?.replace('_', ' ')}</span>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-1.5">
                            {roles.map((r) => (
                                <button
                                    key={r.id}
                                    onClick={() => {
                                        switchRole(r.id, r.agencyId);
                                        setIsExpanded(false);
                                    }}
                                    className={`p-2.5 rounded-xl flex flex-col items-center gap-1 transition-all relative group ${
                                        role === r.id 
                                            ? 'bg-premium-primary text-[#051c15] shadow-lg shadow-premium-primary/20' 
                                            : 'bg-white/5 text-white/40 hover:bg-white/10 hover:text-white border border-white/5'
                                    }`}
                                >
                                    <r.icon size={14} />
                                    <span className="text-[6px] font-black uppercase tracking-tight text-center leading-tight">{r.label}</span>
                                    {role === r.id && (
                                        <motion.div 
                                            layoutId="active-role"
                                            className="absolute inset-0 border-2 border-white/20 rounded-xl"
                                        />
                                    )}
                                </button>
                            ))}
                        </div>
                        
                        <p className="text-[6px] font-black uppercase tracking-[0.1em] text-white/20 text-center">
                            Synchronisation Firestore
                        </p>
                    </motion.div>
                )}
            </AnimatePresence>

            <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setIsExpanded(!isExpanded)}
                className={`p-3 rounded-full border backdrop-blur-xl shadow-2xl flex items-center gap-2 transition-all ${
                    isExpanded 
                        ? 'bg-white/10 border-white/20 text-white' 
                        : 'bg-premium-primary border-premium-primary text-[#051c15]'
                }`}
            >
                {isExpanded ? <ChevronDown size={18} /> : <FlaskConical size={18} />}
                {!isExpanded && <span className="text-[10px] font-black uppercase tracking-widest pr-1">RBAC Switch</span>}
            </motion.button>
        </div>
    );
};

export default RoleSwitcher;
