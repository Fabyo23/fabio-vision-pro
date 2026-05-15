import { collection, query, where, getDocs, orderBy } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { handleFirestoreError, OperationType } from '../lib/firestoreUtils';

export interface VideoContent {
  id: string;
  type: 'channel' | 'movie' | 'series';
  title: string;
  poster: string;
  url: string;
  category: string;
  isPremium: boolean;
  accessLevel: 'free' | 'premium';
  agencyId: string;
  status: 'active' | 'inactive';
}

export const iptvService = {
  async getContent(agencyId?: string) {
    try {
      const contentRef = collection(db, 'content');
      let q = query(contentRef, where('status', '==', 'active'));
      
      const snapshot = await getDocs(q);
      const results = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as VideoContent[];
      
      if (agencyId) {
        return results.filter(item => !item.agencyId || item.agencyId === agencyId);
      }
      
      return results;
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'content');
    }
  }
};
