import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { 
    LayoutDashboard, 
    Bus, 
    Tv, 
    Users, 
    ShieldAlert, 
    LogOut, 
    Bell, 
    Building2,
    Search,
    UserCircle
} from 'lucide-react';
import { cn } from '../../lib/utils';
import { useAuth } from '../../context/AuthContext';
import { useAgency } from '../../context/AgencyContext';
import { motion, AnimatePresence } from 'framer-motion';
import RoleSwitcher from '../auth/RoleSwitcher';

const Sidebar = ({ isOpen, onClose }: { isOpen: boolean, onClose: () => void }) => {
    const { logout, user, role, profile } = useAuth();
    const navigate = useNavigate();

    const handleLogout = async () => {
        await logout();
        navigate('/');
    };

    const getMenuItems = () => {
        const items = [];
        
        switch (role) {
            case 'super_admin':
                return [
                    { id: 'sa-dash', icon: LayoutDashboard, label: 'Tableau de Bord', path: '/dashboard' },
                    { id: 'sa-transport', icon: Bus, label: 'Transport Pro', path: '/transport' },
                    { id: 'sa-iptv', icon: Tv, label: 'IPTV Stream', path: '/iptv' },
                    { id: 'sa-agencies', icon: Building2, label: 'Agences Réseau', path: '/agencies' },
                    { id: 'sa-users', icon: Users, label: 'Master Database', path: '/users' },
                    { id: 'sa-logs', icon: ShieldAlert, label: 'Logs Système', path: '/admin/logs' }
                ];
            case 'agency_admin':
                return [
                    { id: 'aa-dash', icon: LayoutDashboard, label: 'Tableau de Bord', path: '/dashboard' },
                    { id: 'aa-iptv', icon: Tv, label: 'IPTV Stream', path: '/iptv' },
                    { id: 'aa-users', icon: Users, label: 'Gestion Staff (Chauffeurs)', path: '/users' },
                    { id: 'aa-fleet', icon: Bus, label: 'Flotte & Voyages', path: '/transport/admin' }
                ];
            case 'operator':
                return [
                    { id: 'op-dash', icon: LayoutDashboard, label: 'Tableau de Bord', path: '/dashboard' },
                    { id: 'op-iptv', icon: Tv, label: 'IPTV Stream', path: '/iptv' },
                    { id: 'op-fleet', icon: Bus, label: 'Gestion Trafic', path: '/transport/admin' }
                ];
            case 'client':
                return [
                    { id: 'cl-dash', icon: LayoutDashboard, label: 'Tableau de Bord', path: '/client/dashboard' },
                    { id: 'cl-iptv', icon: Tv, label: 'Divertissement', path: '/iptv' }
                ];
            case 'driver':
                return [
                    { id: 'dr-dash', icon: LayoutDashboard, label: 'Mon Dashboard', path: '/dashboard' },
                    { id: 'dr-iptv', icon: Tv, label: 'Stream Cabine', path: '/iptv' }
                ];
            default:
                return [];
        }
    };

    const menuItems = getMenuItems();

    return (
        <>
            {/* Mobile Overlay */}
            <AnimatePresence>
                {isOpen && (
                    <motion.div 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[60] lg:hidden"
                    />
                )}
            </AnimatePresence>

            <aside className={cn(
                "w-72 bg-white border-r border-gray-100 flex flex-col h-screen fixed left-0 top-0 z-[70] transition-transform duration-500 lg:translate-x-0 shadow-sm",
                isOpen ? "translate-x-0" : "-translate-x-full"
            )}>
                <div className="p-8">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-[#116b4a] rounded-xl flex items-center justify-center shadow-lg shadow-green-900/10">
                            <Bus className="text-white" size={20} />
                        </div>
                        <div>
                            <h1 className="text-lg font-bold tracking-tight text-gray-900 leading-none">
                                FABIO PRO
                            </h1>
                            <span className="text-[10px] font-medium text-gray-400">Transport Solutions</span>
                        </div>
                    </div>
                </div>

                <div className="px-6 mb-6">
                    <div className="p-4 bg-gray-50 border border-gray-100 rounded-2xl">
                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">{user?.email?.split('@')[0] || 'Utilisateur'}</p>
                        <div className="flex items-center gap-2">
                            <p className="text-xs font-bold text-[#116b4a] uppercase tracking-wide">{role?.replace('_', ' ') || 'Membre'}</p>
                        </div>
                    </div>
                </div>

                <nav className="flex-1 px-4 space-y-1 overflow-y-auto">
                    {menuItems.map((item) => (
                        <NavLink
                            key={item.id}
                            to={item.path}
                            onClick={onClose}
                            className={({ isActive }) => cn(
                                "nav-link",
                                isActive 
                                    ? "nav-link-active" 
                                    : "hover:bg-gray-50 hover:text-gray-900"
                            )}
                        >
                            <item.icon size={20} />
                            <span className="text-sm">{item.label}</span>
                        </NavLink>
                    ))}
                </nav>

                <div className="p-6 border-t border-gray-100">
                    <button 
                        onClick={handleLogout}
                        className="flex items-center justify-center gap-3 px-6 py-4 w-full rounded-2xl text-sm font-bold text-red-600 bg-red-50 hover:bg-red-100 transition-colors"
                    >
                        <LogOut size={18} />
                        <span>Déconnexion</span>
                    </button>
                </div>
            </aside>
        </>
    );
};

const Topbar = ({ onOpenMenu }: { onOpenMenu: () => void }) => {
    const { activeAgencyId, setActiveAgencyId, agencies } = useAgency();
    const { profile, user, role } = useAuth();
    
    return (
        <header className="h-20 bg-white border-b border-gray-100 sticky top-0 z-40 flex items-center justify-between px-6 lg:px-10 shadow-sm">
            <div className="flex items-center gap-4 lg:gap-8">
                <button 
                    onClick={onOpenMenu}
                    className="p-3 rounded-xl bg-gray-50 border border-gray-100 text-gray-600 lg:hidden"
                >
                    <LayoutDashboard size={20} />
                </button>

                <div className="relative group hidden md:block">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-[#116b4a] transition-colors" size={16} />
                    <input 
                        type="text" 
                        placeholder="Rechercher un voyage, une agence..." 
                        className="bg-gray-50 border border-gray-100 rounded-xl py-3 pl-12 pr-6 text-sm focus:outline-none focus:border-[#116b4a]/50 w-64 lg:w-80 transition-all"
                    />
                </div>

                {role !== 'client' && (
                    <div className="flex items-center gap-3 bg-gray-50 p-2 rounded-xl border border-gray-100 max-w-[220px]">
                        <Building2 size={16} className="text-gray-400 shrink-0" />
                        {role === 'super_admin' ? (
                            <select 
                                value={activeAgencyId || ''}
                                onChange={(e) => setActiveAgencyId(e.target.value)}
                                className="bg-transparent text-xs font-bold text-gray-700 focus:outline-none cursor-pointer w-full"
                            >
                                <option value="">Toutes les Agences</option>
                                {agencies.map(a => (
                                    <option key={a.id} value={a.id}>{a.name}</option>
                                ))}
                            </select>
                        ) : (
                            <div className="text-xs font-bold text-gray-700 truncate">
                                {agencies.find(a => a.id === activeAgencyId)?.name || 'Agence Actuelle'}
                            </div>
                        )}
                    </div>
                )}
            </div>

            <div className="flex items-center gap-4">
                <button className="w-10 h-10 rounded-xl bg-gray-50 border border-gray-100 flex items-center justify-center text-gray-400 hover:text-gray-900 transition-colors relative">
                    <Bell size={20} />
                    <span className="absolute top-2.5 right-2.5 w-2 h-2 bg-red-500 rounded-full border-2 border-white" />
                </button>

                <div className="h-8 w-px bg-gray-100" />

                <div className="flex items-center gap-3 pl-2 group cursor-pointer">
                    <div className="text-right hidden sm:block">
                        <p className="text-sm font-bold text-gray-900 group-hover:text-[#116b4a] transition-colors">
                            {profile?.displayName || user?.email?.split('@')[0] || 'Utilisateur'}
                        </p>
                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                            {role === 'super_admin' ? 'Administrateur' : (role || 'Membre')}
                        </p>
                    </div>
                    <div className="w-10 h-10 bg-gray-100 rounded-xl flex items-center justify-center text-gray-400 border border-gray-200">
                        <UserCircle size={24} />
                    </div>
                </div>
            </div>
        </header>
    );
};

const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [isSidebarOpen, setIsSidebarOpen] = React.useState(false);

    return (
        <div className="min-h-screen bg-gray-50 selection:bg-[#116b4a] selection:text-white">
            <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />
            
            <div className="flex flex-col min-w-0 lg:pl-72 min-h-screen">
                <Topbar onOpenMenu={() => setIsSidebarOpen(true)} />
                <main className="p-4 md:p-8 lg:p-10 flex-1">
                    <div className="max-w-[1400px] mx-auto animate-slide-up">
                        {children}
                    </div>
                </main>
            </div>
            
            <RoleSwitcher />
        </div>
    );
};

export default Layout;
