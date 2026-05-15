import React, { useState, useEffect } from 'react';
import { ShieldCheck, Mail, Lock, ArrowRight, Github, UserCircle } from 'lucide-react';
import { motion } from 'framer-motion';
import { signInWithEmailAndPassword, signInWithPopup, GoogleAuthProvider } from 'firebase/auth';
import { auth } from '../../lib/firebase';
import { useNavigate } from 'react-router-dom';
import { cn } from '../../lib/utils';
import { useAuth } from '../../context/AuthContext';

interface LoginPageProps {
    portal?: 'client' | 'agency';
    mode?: 'login' | 'register';
}

const LoginPage: React.FC<LoginPageProps> = ({ portal = 'agency', mode = 'login' }) => {
    const navigate = useNavigate();
    const { user, role, loading: authLoading } = useAuth();
    const [isRegistering, setIsRegistering] = useState(mode === 'register');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [displayName, setDisplayName] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        if (!authLoading && user && role && !isRegistering) {
            if (role === 'super_admin') navigate('/superadmin/dashboard');
            else if (portal === 'client' && role === 'client') navigate('/client/dashboard');
            else if (portal === 'agency' && role !== 'client') navigate('/dashboard');
        }
    }, [user, role, authLoading, isRegistering, navigate, portal]);

    const handleAuth = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError('');
        try {
            if (isRegistering) {
                const { createUserWithEmailAndPassword, updateProfile } = await import('firebase/auth');
                const userCredential = await createUserWithEmailAndPassword(auth, email, password);
                if (displayName) {
                    await updateProfile(userCredential.user, { displayName });
                }

                // Explicit profile creation to ensure role is set before redirection
                const { doc, setDoc, serverTimestamp } = await import('firebase/firestore');
                const { db } = await import('../../lib/firebase');
                
                const isDenise = email.toLowerCase() === 'deniseban1988@gmail.com';
                const isFabrice = email.toLowerCase() === 'fabriceallechi@gmail.com';
                
                const initialRole = isDenise ? 'super_admin' : (isFabrice ? 'agency_admin' : (portal === 'client' ? 'client' : 'operator'));
                const initialAgencyId = isFabrice ? 'agency_1' : null;

                await setDoc(doc(db, 'profiles', userCredential.user.uid), {
                    uid: userCredential.user.uid,
                    email: email,
                    displayName: displayName || (isDenise || isFabrice ? 'Administrateur' : (portal === 'client' ? 'Client' : 'Collaborateur')),
                    role: initialRole,
                    status: 'active',
                    agencyId: initialAgencyId,
                    createdAt: serverTimestamp(),
                    updatedAt: serverTimestamp()
                });
            } else {
                await signInWithEmailAndPassword(auth, email, password);
            }
            
            // Post-login redirection logic
            if (portal === 'client') {
                navigate('/client/dashboard');
            } else {
                navigate('/dashboard');
            }
        } catch (err: any) {
            console.error("[FABIO AUTH ERROR]:", err.code, err.message);
            
            let message = "Une erreur est survenue lors de l'authentification.";
            
            switch (err.code) {
                case 'auth/email-already-in-use':
                    message = "Cet email est déjà associé à un compte. Veuillez vous connecter au lieu de vous inscrire.";
                    setIsRegistering(false);
                    break;
                case 'auth/invalid-credential':
                case 'auth/wrong-password':
                    const isTestEmail = ['deniseban1988@gmail.com', 'fabriceallechi@gmail.com'].includes(email.toLowerCase());
                    if (isTestEmail) {
                        message = "Le mot de passe pour ce compte de test est 'Scofield2'. Si cela ne fonctionne pas, il est possible que vous deviez d'abord CRÉER le compte via le bouton 'Configurer' ci-dessous.";
                    } else {
                        message = "Identifiants invalides. Veuillez vérifier votre email et mot de passe.";
                    }
                    break;
                case 'auth/user-not-found':
                    message = "Ce compte n'existe pas encore. Veuillez cliquer sur 'Créer un profil' ci-dessous.";
                    break;
                case 'auth/too-many-requests':
                    message = "Trop de tentatives échouées. Votre compte est temporairement bloqué. Réessayez plus tard.";
                    break;
                case 'auth/network-request-failed':
                    message = "Erreur réseau. Vérifiez votre connexion internet.";
                    break;
                default:
                    message = `Échec de l'opération: ${err.message || 'Erreur inconnue'}`;
            }
            
            setError(message);
        } finally {
            setIsLoading(false);
        }
    };

    const handleGoogleLogin = async () => {
        setIsLoading(true);
        setError('');
        try {
            const provider = new GoogleAuthProvider();
            await signInWithPopup(auth, provider);
            
            if (portal === 'client') {
                navigate('/client/dashboard');
            } else {
                navigate('/dashboard');
            }
        } catch (err: any) {
            console.error("Google login failed:", err);
            setError(`Échec de la connexion avec Google: ${err.message || 'Erreur inconnue'}`);
        } finally {
            setIsLoading(false);
        }
    };

    const setupTestAccount = (testEmail: string) => {
        setEmail(testEmail);
        setPassword('Scofield2');
        setIsRegistering(true); // Default to registration to ensure Auth + Firestore creation
        setError('Mode configuration activé. Cliquez sur "Créer mon compte" pour initialiser ' + testEmail);
    };

    const portalConfig = {
        client: {
            title: 'Espace Client',
            description: 'Réservez vos voyages en toute simplicité',
            color: 'from-blue-500/10 to-cyan-500/10',
            iconColor: 'text-blue-400',
            bg: 'bg-[#05110d]'
        },
        agency: {
            title: 'Accès Collaborateur',
            description: 'Gestion et Opérations Logistiques',
            color: 'from-premium-primary/10 to-emerald-500/10',
            iconColor: 'text-premium-primary',
            bg: 'bg-[#051d16]'
        }
    };

    const config = portalConfig[portal];

    return (
        <div className={cn("min-h-screen flex items-center justify-center p-8 transition-colors duration-1000", config.bg)}>
            <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="glass-card max-w-md w-full rounded-[48px] p-12 space-y-8 border border-white/5 relative overflow-hidden"
            >
                <div className={cn("absolute top-0 right-0 w-32 h-32 blur-[80px] opacity-20 -translate-y-1/2 translate-x-1/2 bg-gradient-to-br", config.color)} />
                
                <div className="text-center space-y-4 relative z-10">
                    <div className="w-16 h-16 bg-white/5 rounded-3xl flex items-center justify-center mx-auto border border-white/10">
                        <ShieldCheck size={32} className={cn("animate-float", config.iconColor)} />
                    </div>
                    <h1 className="text-3xl font-black italic tracking-tighter uppercase text-white">
                        {isRegistering ? 'Nouveau Compte' : config.title}
                    </h1>
                    <p className="text-[10px] font-black uppercase tracking-widest text-white/30">
                        {isRegistering ? 'Initialisation profil sécurisé' : config.description}
                    </p>
                </div>

                {error && (
                    <div className="p-4 bg-red-400/10 border-l-4 border-red-500 rounded-r-2xl text-red-400 text-[10px] font-black uppercase tracking-widest leading-relaxed text-left flex flex-col gap-2">
                        <span className="text-white opacity-50 underline">Erreur détectée :</span>
                        <span>{error}</span>
                        {error.includes('auth/user-not-found') && (
                            <p className="mt-2 text-white/40 italic font-medium normal-case">
                                Ce compte n'existe pas encore dans notre base. <br/>
                                <button 
                                    onClick={() => { setIsRegistering(true); setError(''); }}
                                    className="text-white underline mt-1"
                                >
                                    Cliquez ici pour créer votre profil
                                </button>
                            </p>
                        )}
                    </div>
                )}

                <form onSubmit={handleAuth} className="space-y-4">
                    {isRegistering && (
                        <div className="relative group">
                            <UserCircle className="absolute left-4 top-1/2 -translate-y-1/2 text-white/20 group-focus-within:text-white transition-colors" size={18} />
                            <input 
                                type="text" 
                                placeholder="Nom complet" 
                                value={displayName}
                                onChange={(e) => setDisplayName(e.target.value)}
                                required
                                className="w-full bg-white/5 border border-white/5 rounded-2xl py-4 pl-12 pr-6 text-sm font-bold text-white focus:outline-none focus:border-white/20 transition-all"
                            />
                        </div>
                    )}
                    <div className="relative group">
                        <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-white/20 group-focus-within:text-white transition-colors" size={18} />
                        <input 
                            type="email" 
                            placeholder="Email" 
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                            className="w-full bg-white/5 border border-white/5 rounded-2xl py-4 pl-12 pr-6 text-sm font-bold text-white focus:outline-none focus:border-white/20 transition-all"
                        />
                    </div>
                    <div className="relative group">
                        <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-white/20 group-focus-within:text-white transition-colors" size={18} />
                        <input 
                            type="password" 
                            placeholder="Mot de passe" 
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                            className="w-full bg-white/5 border border-white/5 rounded-2xl py-4 pl-12 pr-6 text-sm font-bold text-white focus:outline-none focus:border-white/20 transition-all"
                        />
                    </div>
                    <button 
                        type="submit" 
                        disabled={isLoading}
                        className="premium-button premium-button-primary w-full flex items-center justify-center gap-2"
                    >
                        {isLoading ? 'Opération...' : (isRegistering ? 'Créer mon compte' : 'Se connecter')} <ArrowRight size={18} />
                    </button>
                </form>

                <div className="flex items-center gap-4 py-2">
                    <div className="flex-1 h-px bg-white/5" />
                    <span className="text-[9px] font-black text-white/20 uppercase tracking-widest">Ou continuer avec</span>
                    <div className="flex-1 h-px bg-white/5" />
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <button 
                        onClick={handleGoogleLogin}
                        disabled={isLoading}
                        className="premium-button premium-button-secondary flex items-center justify-center gap-2 py-4"
                    >
                        <img src="https://www.google.com/favicon.ico" className="w-4 h-4" alt="Google" />
                        Google
                    </button>
                    <button className="premium-button premium-button-secondary flex items-center justify-center gap-2 py-4 opacity-50 cursor-not-allowed">
                        <Github size={18} />
                        GitHub
                    </button>
                </div>

                <p className="text-center text-[9px] font-bold text-white/20 uppercase tracking-widest pt-4">
                    {isRegistering ? 'Déjà membre ?' : 'Pas de compte ?'}{' '}
                    <span 
                        onClick={() => setIsRegistering(!isRegistering)}
                        className="text-white cursor-pointer hover:underline"
                    >
                        {isRegistering ? 'Se connecter' : 'Créer un profil'}
                    </span>
                </p>

                <div className="pt-8 border-t border-white/5 space-y-4">
                    <div className="bg-white/5 rounded-3xl p-6 border border-white/5">
                        <h4 className="text-[9px] font-black uppercase tracking-widest text-premium-primary mb-3">Comptes de Test</h4>
                        <div className="space-y-3">
                            <div className="flex flex-col gap-1">
                                <div className="flex items-center justify-between">
                                    <span className="text-[8px] font-black text-white/40 uppercase">Super Admin:</span>
                                    <button 
                                        type="button"
                                        onClick={() => setupTestAccount('deniseban1988@gmail.com')}
                                        className="text-[7px] font-black uppercase text-premium-primary underline"
                                    >
                                        Configurer
                                    </button>
                                </div>
                                <code className="text-[10px] text-white/80 font-mono">deniseban1988@gmail.com</code>
                            </div>
                            <div className="flex flex-col gap-1">
                                <div className="flex items-center justify-between">
                                    <span className="text-[8px] font-black text-white/40 uppercase">Admin / Driver / Client:</span>
                                    <button 
                                        type="button"
                                        onClick={() => setupTestAccount('fabriceallechi@gmail.com')}
                                        className="text-[7px] font-black uppercase text-premium-primary underline"
                                    >
                                        Configurer
                                    </button>
                                </div>
                                <code className="text-[10px] text-white/80 font-mono">fabriceallechi@gmail.com</code>
                            </div>
                            <div className="flex items-center gap-2 mt-1">
                                <Lock size={10} className="text-premium-primary" />
                                <span className="text-[8px] font-black text-premium-primary uppercase">Pass: Scofield2</span>
                            </div>
                        </div>
                    </div>

                    <div className="text-center">
                        <button 
                            onClick={() => {
                                localStorage.clear();
                                sessionStorage.clear();
                                window.location.reload();
                            }}
                            className="text-[8px] font-black uppercase tracking-widest text-[#ec4899] hover:text-[#ec4899]/80 transition-colors"
                        >
                            Réinitialiser la session & connexion
                        </button>
                        <p className="text-[7px] text-white/10 uppercase tracking-[2px] mt-2 font-bold">
                            Utile si vous ne parvenez pas à vous connecter avec les identifiants ci-dessus
                        </p>
                    </div>
                </div>
            </motion.div>
        </div>
    );
};

export default LoginPage;
