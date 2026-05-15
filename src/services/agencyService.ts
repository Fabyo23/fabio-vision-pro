import { collection, query, getDocs, addDoc, updateDoc, doc, serverTimestamp, orderBy } from 'firebase/firestore';
import { db, auth } from '../lib/firebase';
import { handleFirestoreError, OperationType } from '../lib/firestoreUtils';
import { auditService } from './auditService';

export interface Agency {
  id: string;
  name: string;
  city: string;
  country: string;
  status: 'active' | 'inactive';
  agencyId: string; // Technical UID
  createdAt: any;
  updatedAt: any;
}

export const agencyService = {
  async getAgencies() {
    try {
      const q = query(collection(db, 'agencies'), orderBy('name', 'asc'));
      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Agency[];
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'agencies');
      return [];
    }
  },

  async createAgency(data: Omit<Agency, 'id' | 'createdAt' | 'updatedAt'>) {
    const user = auth.currentUser;
    if (!user) throw new Error("Non authentifié");

    try {
      const agenciesRef = collection(db, 'agencies');
      const newAgency = {
        ...data,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      
      const docRef = await addDoc(agenciesRef, newAgency);
      
      await auditService.logAction({
        actionType: 'AGENCY_CREATE',
        userId: user.uid,
        userEmail: user.email || undefined,
        targetId: docRef.id,
        metadata: { name: data.name, agencyId: data.agencyId }
      });

      return { id: docRef.id, ...newAgency };
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'agencies');
    }
  },

  async updateAgencyStatus(id: string, status: 'active' | 'inactive') {
    const user = auth.currentUser;
    if (!user) throw new Error("Non authentifié");

    try {
      const docRef = doc(db, 'agencies', id);
      await updateDoc(docRef, {
        status,
        updatedAt: serverTimestamp()
      });

      await auditService.logAction({
        actionType: 'AGENCY_UPDATE_STATUS',
        userId: user.uid,
        userEmail: user.email || undefined,
        targetId: id,
        metadata: { status }
      });

      return true;
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `agencies/${id}`);
      return false;
    }
  }
};
