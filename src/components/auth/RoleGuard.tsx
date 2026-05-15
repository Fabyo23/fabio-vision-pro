import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { Navigate } from 'react-router-dom';
import { ShieldAlert, Lock } from 'lucide-react';

interface RoleGuardProps {
    children: React.ReactNode;
    allowedRoles: string[];
    redirectTo?: string;
    showError?: boolean;
}

const RoleGuard: React.FC<RoleGuardProps> = ({ 
    children, 
    allowedRoles, 
    redirectTo = '/dashboard',
    showError = true 
}) => {
    const { role, loading } = useAuth();

    if (loading) {
        return (
            <div className="flex items-center justify-center p-20">
                <div className="w-8 h-8 border-2 border-premium-primary border-t-transparent rounded-full animate-spin" />
            </div>
        );
    }

    const hasAccess = role && allowedRoles.includes(role);

    if (!hasAccess) {
        if (showError) {
            return (
                <div className="glass-card p-20 rounded-[48px] border border-white/5 bg-red-500/5 text-center space-y-6">
                    <div className="w-20 h-20 bg-red-500/10 rounded-full flex items-center justify-center mx-auto border border-red-500/20">
                        <Lock size={32} className="text-red-500" />
                    </div>
                    <div>
                        <h2 className="text-3xl font-black italic tracking-tighter uppercase text-red-500">ACCÈS RESTREINT</h2>
                        <p className="text-[10px] font-black uppercase tracking-[0.3em] text-white/20 mt-2 italic">Protocole de sécurité Fabio Vision Pro : Zone hors périmètre</p>
                    </div>
                    <p className="text-white/40 text-xs font-bold max-w-md mx-auto italic">
                        Votre rôle actuel (<span className="text-white">{role || 'Invite'}</span>) ne dispose pas des autorisations nécessaires pour accéder à ce module.
                        Toute tentative d'accès non autorisée est enregistrée dans le journal d'audit.
                    </p>
                    <button 
                        onClick={() => window.location.href = redirectTo}
                        className="premium-button premium-button-primary !py-4"
                    >
                        Retour au Dashboard Sécurisé
                    </button>
                </div>
            );
        }
        return <Navigate to={redirectTo} replace />;
    }

    return <>{children}</>;
};

export default RoleGuard;
