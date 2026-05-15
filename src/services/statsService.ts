import { collection, getDocs, query, where, getCountFromServer, doc, getDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { handleFirestoreError, OperationType } from '../lib/firestoreUtils';

export interface GlobalStats {
  totalTickets: number;
  totalAgencies: number;
  totalUsers: number;
  totalTrips: number;
  weeklyRevenue: number;
}

export const statsService = {
  async getGlobalStats(agencyId?: string): Promise<GlobalStats> {
    const statsDocPath = agencyId ? `agency_${agencyId}` : 'global';
    
    try {
      const statsSnap = await getDoc(doc(db, 'stats', statsDocPath));
      
      if (statsSnap.exists()) {
        const data = statsSnap.data() as GlobalStats;
        return {
          totalAgencies: data.totalAgencies || 0,
          totalUsers: data.totalUsers || 0,
          totalTickets: data.totalTickets || 0,
          totalTrips: data.totalTrips || 0,
          weeklyRevenue: data.weeklyRevenue || 0
        };
      }

      // Fallback for development if no stats doc exists yet
      return {
        totalAgencies: agencyId ? 1 : 0,
        totalUsers: 0,
        totalTickets: 0,
        totalTrips: 0,
        weeklyRevenue: 0
      };

    } catch (error) {
      handleFirestoreError(error, OperationType.GET, statsDocPath);
      throw error;
    }
  }
};
