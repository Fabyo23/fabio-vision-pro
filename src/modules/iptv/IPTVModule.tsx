import React, { useState, useRef, useEffect } from 'react';
import { 
    Play, 
    Info, 
    Plus, 
    ChevronRight, 
    ChevronLeft,
    Star,
    Volume2,
    MonitorPlay,
    Zap,
    TrendingUp,
    List,
    X
} from 'lucide-react';
import { cn } from '../../lib/utils';
import { motion, AnimatePresence } from 'framer-motion';
import { iptvService, VideoContent } from '../../services/iptvService';
import { useAgency } from '../../context/AgencyContext';
import { useAuth } from '../../context/AuthContext';

const ContentRow = ({ title, items, onSelect }: { title: string, items: VideoContent[], onSelect: (item: VideoContent) => void }) => {
    const scrollRef = useRef<HTMLDivElement>(null);

    const scroll = (direction: 'left' | 'right') => {
        if (scrollRef.current) {
            const { scrollLeft, clientWidth } = scrollRef.current;
            const scrollTo = direction === 'left' ? scrollLeft - clientWidth * 0.8 : scrollLeft + clientWidth * 0.8;
            scrollRef.current.scrollTo({ left: scrollTo, behavior: 'smooth' });
        }
    };

    if (items.length === 0) return null;

    return (
        <div className="space-y-6 group/row relative">
            <div className="flex items-center justify-between px-4 mt-6">
                <h3 className="text-sm font-bold uppercase tracking-widest text-gray-900 flex items-center gap-3">
                    <span className="w-1 h-5 bg-[#116b4a] rounded-full" />
                    {title}
                </h3>
                <button className="text-[10px] font-bold uppercase tracking-widest text-gray-400 hover:text-[#116b4a] transition-colors flex items-center gap-2">
                    Voir Tout <ChevronRight size={14} />
                </button>
            </div>
            
            <div className="relative">
                <button 
                    onClick={() => scroll('left')}
                    className="absolute left-4 top-1/2 -translate-y-1/2 z-20 w-12 h-12 bg-white/90 shadow-xl rounded-full flex items-center justify-center opacity-0 group-hover/row:opacity-100 transition-all duration-300 backdrop-blur-sm border border-gray-100 hover:bg-white"
                >
                    <ChevronLeft size={24} className="text-gray-900" />
                </button>

                <div 
                    ref={scrollRef}
                    className="flex gap-4 md:gap-6 overflow-x-auto scrollbar-hide px-4 py-4 pb-8 snap-x"
                    style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
                >
                    {items.map((item) => (
                        <div 
                            key={item.id}
                            className="flex-none w-[280px] md:w-[340px] aspect-[16/9] relative group/card cursor-pointer snap-start"
                            onClick={() => onSelect(item)}
                        >
                            <div className="absolute inset-0 bg-gray-50 rounded-[24px] md:rounded-[32px] overflow-hidden border border-gray-100 transition-all duration-500 group-hover/card:shadow-xl group-hover/card:border-green-100">
                                <img 
                                    src={item.poster || "https://images.unsplash.com/photo-1626814026160-2237a95fc5a0?auto=format&fit=crop&q=80&w=800"} 
                                    referrerPolicy="no-referrer"
                                    alt={item.title}
                                    className="w-full h-full object-cover transition-all duration-700 group-hover/card:opacity-40"
                                />
                                
                                <div className="absolute inset-0 p-6 flex flex-col justify-end opacity-0 group-hover/card:opacity-100 transition-all duration-500 translate-y-4 group-hover/card:translate-y-0 bg-gradient-to-t from-white via-white/20 to-transparent">
                                    <div className="flex items-center gap-2 mb-3">
                                        <div className="px-2 py-1 bg-white border border-gray-100 rounded-md text-[9px] font-bold uppercase tracking-widest text-gray-900 shadow-sm">4K HDR</div>
                                        {item.isPremium && (
                                            <div className="px-2 py-1 bg-amber-50 text-amber-600 rounded-md border border-amber-100 text-[9px] font-bold uppercase tracking-widest">Premium</div>
                                        )}
                                    </div>
                                    <h4 className="text-base md:text-xl font-bold text-gray-900 mb-4 leading-tight">{item.title}</h4>
                                    
                                    <div className="flex items-center gap-2">
                                        <button className="flex-1 btn btn-primary !py-2.5 !rounded-xl !text-[9px] flex items-center justify-center gap-2">
                                            <Play size={14} fill="currentColor" /> Lecture
                                        </button>
                                        <button className="w-10 h-10 rounded-xl bg-white border border-gray-100 flex items-center justify-center hover:bg-gray-50 transition-colors shadow-sm">
                                            <Plus size={16} className="text-gray-400" />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                <button 
                    onClick={() => scroll('right')}
                    className="absolute right-4 top-1/2 -translate-y-1/2 z-20 w-12 h-12 bg-white/90 shadow-xl rounded-full flex items-center justify-center opacity-0 group-hover/row:opacity-100 transition-all duration-300 backdrop-blur-sm border border-gray-100 hover:bg-white"
                >
                    <ChevronRight size={24} className="text-gray-900" />
                </button>
            </div>
        </div>
    );
};

const IPTVModule = () => {
    const { activeAgencyId } = useAgency();
    const { user } = useAuth();
    const [content, setContent] = useState<VideoContent[]>([]);
    const [selectedContent, setSelectedContent] = useState<VideoContent | null>(null);
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
        if (user) {
            loadContent();
        }
    }, [activeAgencyId, user]);

    const loadContent = async () => {
        if (!user) return;
        setIsLoading(true);
        try {
            const data = await iptvService.getContent(activeAgencyId || undefined);
            setContent(data);
        } catch (error) {
            console.error('Error loading content:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const categories = Array.from(new Set(content.map(c => c.category)));

    return (
        <div className="space-y-12 pb-32">
            {/* Cinematic Hero */}
            <div className="relative h-[60vh] rounded-[48px] overflow-hidden group shadow-2xl">
                <img 
                    src="https://images.unsplash.com/photo-1574375927938-d5a98e8ffe85?auto=format&fit=crop&q=80&w=2000" 
                    alt="Hero"
                    className="w-full h-full object-cover transition-transform duration-[30s] group-hover:scale-105 ease-linear"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-white via-white/10 to-transparent" />
                
                <div className="absolute bottom-12 left-12 right-12 flex flex-col md:flex-row items-end justify-between gap-8 z-10">
                    <div className="max-w-2xl space-y-6">
                        <div className="flex flex-wrap items-center gap-4">
                            <div className="flex items-center gap-2 px-4 py-2 bg-[#116b4a] rounded-full shadow-lg shadow-green-900/20">
                                <Zap size={14} fill="currentColor" className="text-white" />
                                <span className="text-[10px] font-bold uppercase tracking-widest text-white">EXCLUSIF</span>
                            </div>
                            <div className="flex items-center gap-2 px-4 py-2 bg-white/90 backdrop-blur-md rounded-full border border-gray-100 shadow-sm">
                                <TrendingUp size={14} className="text-green-600" />
                                <span className="text-[10px] font-bold uppercase tracking-widest text-gray-900">N°1 EN AFRIQUE</span>
                            </div>
                        </div>

                        <h1 className="text-6xl lg:text-8xl font-bold tracking-tight uppercase leading-[0.85] text-gray-900">
                            VIRTUAL <br /> <span className="text-gray-200">REVOLUTION</span>
                        </h1>
                        
                        <p className="text-base lg:text-lg font-medium text-gray-500 leading-relaxed max-w-lg">
                            L'expérience IPTV ultime. Plus de 3000 chaînes en 4K UHD.
                        </p>

                        <div className="flex flex-wrap items-center gap-4 lg:gap-6">
                            <button className="btn btn-primary !px-8 lg:!px-10 !py-4 flex items-center gap-4 text-sm hover:scale-105 shadow-xl shadow-green-900/10 transition-transform">
                                <Play size={20} fill="currentColor" /> Regarder
                            </button>
                            <button className="btn btn-secondary !px-8 lg:!px-10 !py-4 flex items-center gap-4 text-sm bg-white/80 backdrop-blur-md hover:bg-white">
                                <Info size={20} /> Détails
                            </button>
                        </div>
                    </div>

                    <div className="hidden xl:flex items-center gap-6">
                        <button className="w-14 h-14 rounded-full border border-gray-200 bg-white/50 backdrop-blur-md flex items-center justify-center hover:bg-white transition-all group/vol shadow-sm">
                            <Volume2 size={24} className="group-hover:scale-110 transition-transform text-gray-900" />
                        </button>
                        <div className="text-right">
                            <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-2">Classé</p>
                            <div className="bg-white/80 border border-gray-100 px-6 py-2 text-xs font-bold uppercase backdrop-blur-md rounded-xl text-gray-900 shadow-sm">
                                18+ TV-MA
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Quick Filters */}
            <div className="relative z-20">
                <div className="bg-white p-3 rounded-[32px] flex items-center gap-3 border border-gray-100 shadow-xl overflow-x-auto scrollbar-hide">
                    <button className="flex-none px-8 py-3 rounded-2xl bg-gray-900 text-white text-[10px] font-bold uppercase tracking-widest shadow-lg shadow-gray-900/10">Tout</button>
                    <button className="flex-none px-8 py-3 rounded-2xl bg-gray-50 hover:bg-gray-100 text-[10px] font-bold uppercase tracking-widest transition-colors flex items-center gap-2 border border-gray-100">
                        <Zap size={14} className="text-[#116b4a]" /> Action
                    </button>
                    <button className="flex-none px-8 py-3 rounded-2xl bg-gray-50 hover:bg-gray-100 text-[10px] font-bold uppercase tracking-widest transition-colors border border-gray-100">Séries RTI</button>
                    <button className="flex-none px-8 py-3 rounded-2xl bg-gray-50 hover:bg-gray-100 text-[10px] font-bold uppercase tracking-widest transition-colors border border-gray-100">Documentaires</button>
                    <button className="flex-none px-8 py-3 rounded-2xl bg-gray-50 hover:bg-gray-100 text-[10px] font-bold uppercase tracking-widest transition-colors border border-gray-100 text-green-700">Sports Live</button>
                    <button className="flex-none px-8 py-3 rounded-2xl bg-gray-50 hover:bg-gray-100 text-[10px] font-bold uppercase tracking-widest transition-colors border border-gray-100">Cinéma Mondial</button>
                    <div className="hidden sm:block flex-1" />
                    <button className="flex-none w-12 h-12 rounded-2xl bg-gray-50 border border-gray-100 flex items-center justify-center hover:bg-gray-100 transition-all">
                        <List size={20} className="text-gray-400" />
                    </button>
                </div>
            </div>

            {/* Content ROWS */}
            <div className="space-y-12 pb-40">
                {isLoading ? (
                    <div className="flex justify-center p-20">
                         <div className="w-10 h-10 border-4 border-[#116b4a] border-t-transparent rounded-full animate-spin" />
                    </div>
                ) : categories.length > 0 ? (
                    categories.map((cat, i) => (
                        <ContentRow 
                            key={i} 
                            title={cat} 
                            items={content.filter(c => c.category === cat)} 
                            onSelect={setSelectedContent}
                        />
                    ))
                ) : (
                    <div className="bg-white border border-gray-100 p-20 rounded-[48px] text-center shadow-sm">
                        <MonitorPlay size={48} className="mx-auto mb-6 text-gray-200" />
                        <h3 className="text-2xl font-bold text-gray-900">Aucun contenu trouvé</h3>
                        <p className="text-xs font-medium text-gray-400 mt-4">Le catalogue est en cours de mise à jour.</p>
                    </div>
                )}
            </div>

            {/* Player Preview Modal */}
            <AnimatePresence>
                {selectedContent && (
                    <motion.div 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-[100] bg-gray-900/50 backdrop-blur-md flex items-center justify-center p-4 md:p-8"
                    >
                         <div className="relative w-full max-w-6xl aspect-video bg-black rounded-[48px] overflow-hidden shadow-2xl border-4 border-white">
                             <div className="absolute inset-0 flex items-center justify-center">
                                 <div className="text-center space-y-6">
                                     <div className="w-20 h-20 rounded-full bg-white/10 flex items-center justify-center border border-white/20 mx-auto animate-pulse">
                                         <Play size={40} className="text-white translate-x-1" fill="currentColor" />
                                     </div>
                                     <h3 className="text-3xl font-bold text-white tracking-tight">Lecture de {selectedContent.title}</h3>
                                     <p className="text-white/40 font-bold uppercase tracking-widest text-[10px]">Chargement des flux sécurisés...</p>
                                 </div>
                             </div>

                             <button 
                                onClick={() => setSelectedContent(null)}
                                className="absolute top-8 right-8 p-4 rounded-2xl bg-white/10 hover:bg-white/20 transition-colors z-50 text-white"
                             >
                                <X size={24} />
                             </button>

                             {/* Player Controls Overlay Placeholder */}
                             <div className="absolute bottom-0 inset-x-0 p-12 bg-gradient-to-t from-black to-transparent flex items-end justify-between">
                                 <div className="space-y-1">
                                     <h4 className="text-2xl font-bold text-white">{selectedContent.title}</h4>
                                     <p className="text-sm font-medium text-white/40">{selectedContent.category} • 2160p HDR</p>
                                 </div>
                                 <div className="flex items-center gap-6">
                                     <Volume2 size={24} className="text-white/40" />
                                     <div className="w-48 h-1.5 bg-white/10 rounded-full relative overflow-hidden">
                                         <div className="absolute inset-y-0 left-0 w-1/3 bg-white rounded-full" />
                                     </div>
                                 </div>
                             </div>
                         </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default IPTVModule;
