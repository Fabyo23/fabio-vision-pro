import React, { createContext, useContext, useState, useEffect } from 'react';
import { collection, onSnapshot, query, orderBy, where, doc, DocumentSnapshot, QuerySnapshot } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useAuth } from './AuthContext';
import { handleFirestoreError, OperationType } from '../lib/firestoreUtils';

interface AgencyContextType {
    activeAgencyId: string | null;
    setActiveAgencyId: (id: string | null) => void;
    agencies: any[];
    loading: boolean;
}

const AgencyContext = createContext<AgencyContextType>({
    activeAgencyId: null,
    setActiveAgencyId: () => {},
    agencies: [],
    loading: true,
});

export const AgencyProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const { user, profile, loading: authLoading, role, agencyId: profileAgencyId } = useAuth();
    const [activeAgencyId, setActiveAgencyId] = useState<string | null>(null);
    const [agencies, setAgencies] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (authLoading) return;

        if (!user) {
            setAgencies([]);
            setActiveAgencyId(null);
            setLoading(false);
            return;
        }

        // Determine how to listen to agencies based on role
        if (role === 'super_admin') {
            const q = query(collection(db, 'agencies'), orderBy('name', 'asc'));
            const unsubscribe = onSnapshot(q, (snapshot: QuerySnapshot) => {
                const fetchedAgencies = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
                setAgencies(fetchedAgencies);
                if (fetchedAgencies.length > 0 && !activeAgencyId) {
                    setActiveAgencyId(fetchedAgencies[0].id);
                }
                setLoading(false);
            }, (error: any) => {
                console.error("[FABIO AGENCY] SuperAdmin snapshot error:", error);
                setLoading(false);
            });
            return () => unsubscribe();
        } else if (profileAgencyId) {
            // For agency-level users, we listen to their specific agency document
            const agencyRef = doc(db, 'agencies', profileAgencyId);
            const unsubscribe = onSnapshot(agencyRef, (snapshot: DocumentSnapshot) => {
                if (snapshot.exists()) {
                    const agencyData = { id: snapshot.id, ...snapshot.data() };
                    setAgencies([agencyData]);
                    setActiveAgencyId(profileAgencyId);
                } else {
                    console.warn("[FABIO AGENCY] Agency document not found for user:", profileAgencyId);
                    setAgencies([]);
                    setActiveAgencyId(null);
                }
                setLoading(false);
            }, (error: any) => {
                console.error("[FABIO AGENCY] AgencyAdmin snapshot error:", error);
                handleFirestoreError(error, OperationType.GET, `agencies/${profileAgencyId}`);
                setLoading(false);
            });
            return () => unsubscribe();
        } else if (role === 'client') {
            // Clients see all active agencies for booking
            const q = query(collection(db, 'agencies'), orderBy('name', 'asc'));
            const unsubscribe = onSnapshot(q, (snapshot: QuerySnapshot) => {
                const fetchedAgencies = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
                setAgencies(fetchedAgencies);
                setLoading(false);
            }, (error: any) => {
                console.error("[FABIO AGENCY] Client snapshot error:", error);
                setLoading(false);
            });
            return () => unsubscribe();
        } else {
            setLoading(false);
            return;
        }
    }, [user, role, profileAgencyId, authLoading]);

    return (
        <AgencyContext.Provider value={{ activeAgencyId, setActiveAgencyId, agencies, loading }}>
            {children}
        </AgencyContext.Provider>
    );
};

export const useAgency = () => useContext(AgencyContext);
