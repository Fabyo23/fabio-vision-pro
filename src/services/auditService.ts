import { collection, query, where, getDocs, orderBy, limit } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { handleFirestoreError, OperationType } from '../lib/firestoreUtils';

export interface AuditLog {
  id: string;
  actionType: string;
  userId: string;
  agencyId?: string;
  targetId?: string;
  timestamp: any;
  metadata?: any;
  userEmail?: string; // Optional helper
}

export const auditService = {
  async logAction(action: Omit<AuditLog, 'id' | 'timestamp'>) {
    try {
      const { addDoc, serverTimestamp } = await import('firebase/firestore');
      const logsRef = collection(db, 'audit_logs');
      await addDoc(logsRef, {
        ...action,
        timestamp: serverTimestamp(),
      });
    } catch (error) {
      console.error("[FABIO AUDIT] Failed to log action:", error);
      // We don't throw here to avoid blocking main business logic if logging fails
    }
  },

  async getRecentLogs(agencyId?: string, count = 20) {
    const logsRef = collection(db, 'audit_logs');
    let q = query(logsRef, orderBy('timestamp', 'desc'), limit(count));
    
    if (agencyId) {
      q = query(logsRef, where('agencyId', '==', agencyId), orderBy('timestamp', 'desc'), limit(count));
    }
    
    try {
      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as AuditLog[];
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'audit_logs');
    }
  }
};
