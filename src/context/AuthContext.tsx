import React, { createContext, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { doc, getDoc, setDoc, serverTimestamp, updateDoc } from 'firebase/firestore';
import { auth, db } from '../lib/firebase';
import { handleFirestoreError, OperationType } from '../lib/firestoreUtils';

interface AuthContextType {
    user: User | null;
    loading: boolean;
    role: string | null;
    agencyId: string | null;
    profile: any | null;
    logout: () => Promise<void>;
    switchRole: (role: string, agencyId?: string | null) => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
    user: null,
    loading: true,
    role: null,
    agencyId: null,
    profile: null,
    logout: async () => {},
    switchRole: async () => {},
});

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);
    const [role, setRole] = useState<string | null>(null);
    const [agencyId, setAgencyId] = useState<string | null>(null);
    const [profile, setProfile] = useState<any | null>(null);

    const logout = async () => {
        try {
            await auth.signOut();
            localStorage.clear();
            sessionStorage.clear();
            setProfile(null);
            setRole(null);
            setAgencyId(null);
            console.log("User signed out and session cleared");
        } catch (error) {
            console.error("Logout error:", error);
        }
    };

    const isBootstrapAdminEmail = (email: string | null | undefined) => {
        if (!email) return false;
        const bootstrapAdmins = ['deniseban1988@gmail.com', 'fabriceallechi@gmail.com'];
        return bootstrapAdmins.includes(email.toLowerCase());
    };

    const isSuperAdminEmail = (email: string | null | undefined) => {
        if (!email) return false;
        const admins = ['deniseban1988@gmail.com'];
        return admins.includes(email.toLowerCase());
    };

    const switchRole = async (newRole: string, newAgencyId: string | null = null) => {
        if (!user) return;
        try {
            console.log(`[FABIO AUTH] Switching role to ${newRole} for testing...`);
            await updateDoc(doc(db, 'profiles', user.uid), {
                role: newRole,
                agencyId: newAgencyId,
                updatedAt: serverTimestamp()
            });
        } catch (error) {
            console.error("[FABIO AUTH] Failed to switch role:", error);
            handleFirestoreError(error, OperationType.UPDATE, `profiles/${user.uid}`);
        }
    };

    useEffect(() => {
        // Safety timeout to prevent infinite loading if Firebase hangs
        const timeoutId = setTimeout(() => {
            console.warn("[FABIO AUTH] Loading timeout reached - forcing loading to false");
            setLoading(false);
        }, 8000);

        let profileUnsubscribe: (() => void) | null = null;

        const authUnsubscribe = onAuthStateChanged(auth, async (user) => {
            console.log("[FABIO AUTH] Auth State Changed:", user ? user.email : "No User");
            setUser(user);
            
            if (profileUnsubscribe) {
                profileUnsubscribe();
                profileUnsubscribe = null;
            }

            if (user) {
                const isBootstrap = isBootstrapAdminEmail(user.email);
                const isDenise = isSuperAdminEmail(user.email);
                
                const userRef = doc(db, 'profiles', user.uid);
                
                // Real-time listener for profile
                import('firebase/firestore').then(({ onSnapshot }) => {
                    profileUnsubscribe = onSnapshot(userRef, async (snap) => {
                        if (snap.exists()) {
                            const data = snap.data();
                            console.log("[FABIO AUTH] Profile updated in real-time:", data.role);
                            setRole(data.role);
                            setAgencyId(data.agencyId || null);
                            setProfile(data);
                            setLoading(false);
                            clearTimeout(timeoutId);
                        } else {
                            // Document doesn't exist yet, we might need to create it
                            console.log("[FABIO AUTH] Profile not found, creating default...");
                            const newProfile = {
                                uid: user.uid,
                                email: user.email,
                                displayName: user.displayName || 'Utilisateur',
                                role: isDenise ? 'super_admin' : (isBootstrap && user.email?.includes('fabrice') ? 'agency_admin' : 'client'),
                                status: 'active',
                                agencyId: (isBootstrap && user.email?.includes('fabrice')) ? 'agency_1' : null,
                                createdAt: serverTimestamp(),
                                updatedAt: serverTimestamp()
                            };
                            try {
                                await setDoc(userRef, newProfile);
                                // The observer will pick it up
                            } catch (e) {
                                console.error("[FABIO AUTH] Profile creation failed:", e);
                                // Fallback for the first render if write fails
                                setRole(newProfile.role);
                                setLoading(false);
                            }
                        }
                    }, (err) => {
                        console.error("[FABIO AUTH] Profile listener error:", err);
                        // If we can't read the profile, assume minimal role if not Denise
                        if (isDenise) setRole('super_admin');
                        else if (!role) setRole('client');
                        setLoading(false);
                    });
                });
            } else {
                setProfile(null);
                setRole(null);
                setAgencyId(null);
                setLoading(false);
                clearTimeout(timeoutId);
            }
        });

        return () => {
            authUnsubscribe();
            if (profileUnsubscribe) profileUnsubscribe();
            clearTimeout(timeoutId);
        };
    }, []);

    return (
        <AuthContext.Provider value={{ user, loading, role, agencyId, profile, logout, switchRole }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
