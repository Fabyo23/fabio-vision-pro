import { collection, query, where, getDocs, updateDoc, doc, serverTimestamp, orderBy, setDoc } from 'firebase/firestore';
import { db, auth } from '../lib/firebase';
import { handleFirestoreError, OperationType } from '../lib/firestoreUtils';
import { auditService } from './auditService';

export interface Profile {
  id: string;
  uid: string;
  email: string;
  displayName: string;
  role: 'super_admin' | 'agency_admin' | 'operator' | 'driver' | 'scanner' | 'client';
  status: 'active' | 'suspended';
  agencyId?: string;
  createdAt: any;
  updatedAt: any;
}

export const userService = {
  async getProfiles(agencyId?: string) {
    try {
      let q = query(collection(db, 'profiles'), orderBy('createdAt', 'desc'));
      
      if (agencyId) {
        q = query(collection(db, 'profiles'), where('agencyId', '==', agencyId), orderBy('createdAt', 'desc'));
      }
      
      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Profile[];
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'profiles');
      return [];
    }
  },

  async updateProfileRole(uid: string, role: Profile['role'], targetAgencyId?: string) {
    const user = auth.currentUser;
    if (!user) throw new Error("Non authentifié");

    try {
      const docRef = doc(db, 'profiles', uid);
      const updates: any = {
        role,
        updatedAt: serverTimestamp()
      };
      
      if (targetAgencyId !== undefined) {
        updates.agencyId = targetAgencyId;
      }

      await updateDoc(docRef, updates);

      await auditService.logAction({
        actionType: 'USER_ROLE_UPDATE',
        userId: user.uid,
        userEmail: user.email || undefined,
        targetId: uid,
        agencyId: targetAgencyId,
        metadata: { role, targetAgencyId }
      });

      return true;
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `profiles/${uid}`);
      return false;
    }
  },

  async updateProfileStatus(uid: string, status: 'active' | 'suspended') {
    const user = auth.currentUser;
    if (!user) throw new Error("Non authentifié");

    try {
      const docRef = doc(db, 'profiles', uid);
      await updateDoc(docRef, {
        status,
        updatedAt: serverTimestamp()
      });

      await auditService.logAction({
        actionType: 'USER_STATUS_UPDATE',
        userId: user.uid,
        userEmail: user.email || undefined,
        targetId: uid,
        metadata: { status }
      });

      return true;
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `profiles/${uid}`);
      return false;
    }
  },

  async inviteUser(data: { email: string; displayName: string; role: Profile['role']; agencyId: string }) {
    const user = auth.currentUser;
    if (!user) throw new Error("Non authentifié");

    try {
      // In production, a Cloud Function would create the auth user
      // For now, we create a pending profile record in Firestore
      const profileId = data.email.replace(/[^a-zA-Z0-9]/g, '_');
      const profileRef = doc(db, 'profiles', profileId);
      
      const newProfile = {
        uid: profileId, // Placeholder until real auth creation
        ...data,
        status: 'active',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      };
      
      await setDoc(profileRef, newProfile);
      
      await auditService.logAction({
        actionType: 'USER_INVITATION',
        userId: user.uid,
        userEmail: user.email || undefined,
        targetId: profileId,
        agencyId: data.agencyId,
        metadata: { ...data }
      });

      return { id: profileId, ...newProfile };
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'profiles');
    }
  }
};
