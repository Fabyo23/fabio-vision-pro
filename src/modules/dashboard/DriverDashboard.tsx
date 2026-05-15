import React from 'react';
import {Users} from "lucide-react";
import {card} from "@/COMPONENTS/UICARD";
import {Users} from"lucide-react";
    Clock, 
    Calendar, 
    Bus, 
    Navigation, 
    Navigation2, 
    ShieldCheck,
    AlertTriangle,
    CheckCircle2
} from 'lucide-react';
import { motion } from 'framer-motion';

const DriverDashboard = () => {
    // In a real app, we would fetch the current driver's assignments
    const assignments = [
        { 
            id: 'T-102', 
            route: 'Abidjan ↔ Yamoussoukro', 
            time: '14:30', 
            bus: 'AB-882-CK', 
            status: 'À venir',
            passengers: 42
        },
        { 
            id: 'T-098', 
            route: 'Yamoussoukro ↔ Abidjan', 
            time: '18:00', 
            bus: 'AB-882-CK', 
            status: 'En attente',
            passengers: 38
        }
    ];

    return (
        <div className="space-y-10">
            <header className="space-y-2">
                <div className="flex items-center gap-3">
                    <Navigation size={20} className="text-[#116b4a] fill-[#116b4a]/20" />
                    <span className="text-[10px] font-bold uppercase tracking-widest text-gray-400">Console Opérationnelle</span>
                </div>
                <h2 className="text-5xl font-bold tracking-tight text-gray-900 leading-none">
                    MISSIONS DU <span className="text-gray-300">JOUR</span>
                </h2>
                <p className="text-gray-500 font-medium text-sm pl-0.5">Suivi de vos trajets et état du véhicule assigné.</p>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Vehicle Status */}
                <div className="lg:col-span-1">
                    <div className="bg-white p-8 rounded-[40px] border border-gray-100 shadow-sm relative overflow-hidden group">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-green-50 rounded-full -translate-y-1/2 translate-x-1/2 blur-2xl" />
                        <h3 className="text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-8 flex items-center gap-2">
                            <Bus size={14} /> État du Véhicule
                        </h3>
                        <div className="space-y-8">
                            <div className="flex justify-between items-start">
                                <div>
                                    <p className="text-3xl font-bold tracking-tight text-gray-900 lowercase">ab-882-ck</p>
                                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mt-1">Mercedes Travego 2024</p>
                                </div>
                                <span className="px-3 py-1 bg-green-50 text-green-600 text-[10px] font-bold uppercase tracking-widest rounded-lg border border-green-100">Opérationnel</span>
                            </div>
                            
                            <div className="grid grid-cols-2 gap-4">
                                <div className="p-5 bg-gray-50 rounded-2xl border border-gray-100">
                                    <p className="text-[9px] font-bold uppercase tracking-widest text-gray-400 mb-1">Carburant</p>
                                    <p className="text-xl font-bold text-gray-900">85%</p>
                                </div>
                                <div className="p-5 bg-gray-50 rounded-2xl border border-gray-100">
                                    <p className="text-[9px] font-bold uppercase tracking-widest text-gray-400 mb-1">Pneus</p>
                                    <p className="text-xl font-bold text-[#116b4a]">OK</p>
                                </div>
                            </div>

                            <button className="w-full btn btn-secondary !py-4 flex items-center justify-center gap-2">
                                <AlertTriangle size={16} className="text-amber-500" /> Signaler une anomalie
                            </button>
                        </div>
                    </div>
                </div>

                {/* Assignments */}
                <div className="lg:col-span-2 space-y-6">
                    <h3 className="text-[10px] font-bold uppercase tracking-widest text-gray-400 px-2">Prochaines affectations :</h3>
                    {assignments.map((task, i) => (
                        <motion.div 
                            key={task.id}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: i * 0.1 }}
                            className="bg-white p-8 rounded-[40px] border border-gray-100 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6 group hover:shadow-xl hover:-translate-y-1 transition-all"
                        >
                            <div className="flex gap-6 items-center">
                                <div className="w-16 h-16 bg-green-50 rounded-3xl flex items-center justify-center text-[#116b4a] transition-transform group-hover:scale-110 shadow-sm">
                                    <Navigation2 size={28} />
                                </div>
                                <div>
                                    <div className="flex items-center gap-2 mb-2">
                                        <span className="text-[10px] font-bold uppercase tracking-widest text-gray-400 px-2 py-0.5 bg-gray-50 rounded border border-gray-100">{task.id}</span>
                                        <div className="w-1 h-1 rounded-full bg-gray-200" />
                                        <span className="text-[10px] font-bold uppercase tracking-widest text-[#116b4a] bg-green-50 px-2 py-0.5 rounded border border-green-100">{task.time}</span>
                                    </div>
                                    <h4 className="text-2xl font-bold tracking-tight text-gray-900">{task.route}</h4>
                                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mt-1.5 flex items-center gap-1.5">
                                        <Users size={12} /> {task.passengers} passagers réservés
                                    </p>
                                </div>
                            </div>
                            
                            <div className="flex items-center gap-6">
                                <div className="text-right">
                                    <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-1">Statut</p>
                                    <p className="text-xs font-bold text-gray-900 uppercase tracking-widest">{task.status}</p>
                                </div>
                                <button className="w-14 h-14 bg-[#116b4a] rounded-2xl text-white shadow-lg shadow-green-900/20 hover:scale-105 transition-transform flex items-center justify-center">
                                    <CheckCircle2 size={24} />
                                </button>
                            </div>
                        </motion.div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default DriverDashboard;
