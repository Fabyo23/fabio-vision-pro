import React, { useState, useEffect } from 'react';
import { 
    Users, 
    UserPlus, 
    Shield, 
    Mail, 
    Search, 
    MoreVertical,
    UserCheck,
    UserX,
    UserMinus,
    ArrowLeft
} from 'lucide-react';
import { cn } from '../../lib/utils';
import { useNavigate } from 'react-router-dom';
import { useAgency } from '../../context/AgencyContext';
import { useAuth } from '../../context/AuthContext';
import { userService, Profile } from '../../services/userService';

const UserManagement = () => {
    const navigate = useNavigate();
    const { activeAgencyId } = useAgency();
    const { role } = useAuth();
    const [profiles, setProfiles] = useState<Profile[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [isActionLoading, setIsActionLoading] = useState(false);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [formData, setFormData] = useState({ email: '', displayName: '', role: 'operator' as Profile['role'], agencyId: activeAgencyId || '' });

    useEffect(() => {
        loadProfiles();
        if (activeAgencyId) {
            setFormData(prev => ({ ...prev, agencyId: activeAgencyId }));
        }
    }, [activeAgencyId]);

    const handleCreateUser = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!formData.agencyId && role !== 'super_admin') {
            alert("Veuillez sélectionner une agence.");
            return;
        }

        setIsActionLoading(true);
        try {
            await userService.inviteUser({
                email: formData.email,
                displayName: formData.displayName,
                role: formData.role,
                agencyId: formData.agencyId
            });
            await loadProfiles();
            setIsModalOpen(false);
            setFormData({ email: '', displayName: '', role: 'operator', agencyId: activeAgencyId || '' });
        } catch (error) {
            console.error('Failed to invite user:', error);
        } finally {
            setIsActionLoading(false);
        }
    };

    const loadProfiles = async () => {
        setIsLoading(true);
        try {
            const data = await userService.getProfiles(role === 'super_admin' ? undefined : (activeAgencyId || undefined));
            
            // Client side filter if needed (extra isolation)
            let filtered = data;
            if (activeAgencyId && role !== 'super_admin') {
                filtered = data.filter(p => p.agencyId === activeAgencyId);
            }

            setProfiles(filtered || []);
        } catch (error) {
            console.error('Error loading profiles:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const updateUserRole = async (userId: string, newRole: string) => {
        if (!window.confirm(`Confirmer le changement de rôle vers ${newRole} ?`)) return;
        
        setIsActionLoading(true);
        try {
            await userService.updateProfileRole(userId, newRole as Profile['role']);
            await loadProfiles();
        } catch (error) {
            console.error('Failed to update role:', error);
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
                            <Users size={20} className="text-[#116b4a] fill-[#116b4a]/20" />
                            <span className="text-[10px] font-bold uppercase tracking-widest text-gray-400">Capital Humain</span>
                        </div>
                        <h2 className="text-4xl font-bold tracking-tight text-gray-900 leading-none">
                            ÉQUIPAGE <span className="text-[#116b4a]">VISION</span>
                        </h2>
                        <p className="text-gray-500 font-medium text-sm pl-0.5">Gérez les rôles, les accès et les habilitations de tous les collaborateurs.</p>
                    </div>
                </div>
                <button 
                    onClick={() => setIsModalOpen(true)}
                    className="btn btn-primary flex items-center gap-2 shadow-lg shadow-green-900/10"
                >
                    <UserPlus size={18} /> Ajouter Staff
                </button>
            </header>

            {isModalOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-gray-900/20 backdrop-blur-sm overflow-y-auto">
                    <div className="bg-white w-full max-w-xl p-8 md:p-12 rounded-[32px] border border-gray-100 relative my-8 shadow-2xl">
                        <div className="flex justify-between items-center mb-10">
                                <div className="space-y-1">
                                    <h3 className="text-2xl font-bold text-gray-900">Habilitation</h3>
                                    <p className="text-xs font-medium text-gray-400">Enrôlement d'un nouveau collaborateur</p>
                                </div>
                                <button 
                                     onClick={() => setIsModalOpen(false)}
                                     className="p-2 hover:bg-gray-50 rounded-xl transition-colors text-gray-400 hover:text-gray-600"
                                 >
                                     <span className="text-xl font-bold">×</span>
                                 </button>
                        </div>

                        <form onSubmit={handleCreateUser} className="space-y-6">
                            <div className="space-y-6">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-bold uppercase tracking-widest text-gray-400 ml-1">Nom Complet</label>
                                    <input 
                                        required 
                                        value={formData.displayName}
                                        onChange={e => setFormData({...formData, displayName: e.target.value})}
                                        className="w-full bg-gray-50 border border-gray-100 rounded-2xl p-4 text-sm font-medium focus:outline-none focus:border-green-500/50 transition-all font-medium" 
                                        placeholder="ex: Jean Dupont" 
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-bold uppercase tracking-widest text-gray-400 ml-1">Email Professionnel</label>
                                    <input 
                                        required 
                                        type="email"
                                        value={formData.email}
                                        onChange={e => setFormData({...formData, email: e.target.value})}
                                        className="w-full bg-gray-50 border border-gray-100 rounded-2xl p-4 text-sm font-medium focus:outline-none focus:border-green-500/50" 
                                        placeholder="email@agence.com" 
                                    />
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-bold uppercase tracking-widest text-gray-400 ml-1">Rôle Attribué</label>
                                        <select 
                                            value={formData.role}
                                            onChange={e => setFormData({...formData, role: e.target.value as Profile['role']})}
                                            className="w-full bg-gray-50 border border-gray-100 rounded-2xl p-4 text-sm font-medium focus:outline-none"
                                        >
                                            <option value="operator">Opérateur</option>
                                            <option value="driver">Chauffeur</option>
                                            <option value="scanner">Scanneur</option>
                                            <option value="agency_admin">Admin Agence</option>
                                        </select>
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-bold uppercase tracking-widest text-gray-400 ml-1">ID Agence</label>
                                        <input 
                                            value={formData.agencyId}
                                            disabled={role !== 'super_admin'}
                                            onChange={e => setFormData({...formData, agencyId: e.target.value})}
                                            className="w-full bg-gray-50 border border-gray-100 rounded-2xl p-4 text-sm font-medium disabled:opacity-30" 
                                            placeholder="AUTO" 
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
                                    className="flex-[2] btn btn-primary !py-4 shadow-lg shadow-green-900/10"
                                >
                                    INVITER LE COLLABORATEUR
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            <div className="bg-white border border-gray-100 shadow-sm rounded-[32px] overflow-hidden">
                <div className="p-6 border-b border-gray-50 flex flex-col md:flex-row gap-4 justify-between items-center">
                    <div className="relative w-full md:w-96 group">
                        <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-gray-600 transition-colors" size={18} />
                        <input 
                            type="text" 
                            placeholder="Filtrer les membres..."
                            className="w-full bg-gray-50 border border-gray-100 rounded-2xl py-3.5 pl-14 pr-6 text-sm font-medium focus:outline-none focus:border-[#116b4a]/50 focus:bg-white transition-all"
                        />
                    </div>
                    <div className="flex items-center gap-4">
                         <span className="text-[10px] font-bold uppercase tracking-widest text-gray-400">{profiles.length} Membres Actifs</span>
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="text-[9px] font-bold uppercase tracking-widest text-gray-400 border-b border-gray-50">
                                <th className="px-8 py-5">Collaborateur</th>
                                <th className="px-8 py-5">Rôle</th>
                                <th className="px-8 py-5">Agence</th>
                                <th className="px-8 py-5 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="text-sm">
                            {profiles.map((profile) => (
                                <tr key={profile.id} className="group hover:bg-gray-50/50 transition-all">
                                    <td className="px-8 py-5 border-b border-gray-50">
                                        <div className="flex items-center gap-4">
                                            <div className="w-10 h-10 bg-gray-50 rounded-xl border border-gray-100 flex items-center justify-center text-[#116b4a] font-bold">
                                                {profile.displayName?.charAt(0) || <Users size={18} />}
                                            </div>
                                            <div>
                                                <p className="text-gray-900 font-bold group-hover:text-[#116b4a] transition-colors">{profile.displayName || 'Sans nom'}</p>
                                                <p className="text-[10px] font-medium text-gray-400 lowercase">{profile.email}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-8 py-5 border-b border-gray-50">
                                        <select 
                                            value={profile.role}
                                            disabled={isActionLoading}
                                            onChange={(e) => updateUserRole(profile.id, e.target.value)}
                                            className="bg-gray-50 border border-gray-100 rounded-lg px-3 py-1.5 text-[9px] font-bold uppercase tracking-widest text-gray-600 focus:outline-none focus:border-[#116b4a]/50 cursor-pointer disabled:opacity-50"
                                        >
                                            <option value="client">Client</option>
                                            <option value="operator">Opérateur</option>
                                            <option value="driver">Chauffeur</option>
                                            <option value="scanner">Scanneur</option>
                                            <option value="agency_admin">Admin Agence</option>
                                            <option value="super_admin">Super Admin</option>
                                        </select>
                                    </td>
                                    <td className="px-8 py-5 border-b border-gray-50 text-gray-400 text-xs font-mono">{profile.agencyId || 'Global'}</td>
                                    <td className="px-8 py-5 border-b border-gray-50 text-right space-x-2">
                                        <button className="p-2 hover:bg-gray-50 rounded-xl transition-colors text-gray-300 hover:text-gray-600">
                                            <Shield size={16} />
                                        </button>
                                        <button className="p-2 hover:bg-gray-50 rounded-xl transition-colors text-gray-300 hover:text-red-500">
                                            <UserX size={16} />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="bg-white border border-gray-100 p-8 rounded-[32px] shadow-sm">
                    <UserCheck className="text-[#116b4a] mb-4" size={24} />
                    <h5 className="text-base font-bold text-gray-900 mb-2">Habilitations Vérifiées</h5>
                    <p className="text-xs font-medium text-gray-400 leading-relaxed">Le protocole de sécurité Fabio Vision Pro impose une vérification d'identité pour chaque collaborateur avant l'activation.</p>
                </div>
                <div className="bg-white border border-gray-100 p-8 rounded-[32px] shadow-sm">
                    <Shield className="text-[#116b4a] mb-4" size={24} />
                    <h5 className="text-base font-bold text-gray-900 mb-2">Logs de Connexion</h5>
                    <p className="text-xs font-medium text-gray-400 leading-relaxed">Chaque session administrative est enregistrée et archivée. Les tentatives suspectes sont bloquées automatiquement.</p>
                </div>
            </div>
        </div>
    );
};

export default UserManagement;
