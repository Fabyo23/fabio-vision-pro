import { collection, addDoc, serverTimestamp, getDocs, setDoc, doc, getCountFromServer, query, where } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { handleFirestoreError, OperationType } from '../lib/firestoreUtils';

export const seedService = {
  async seedInitialData(agencyId?: string) {
    try {
      // 1. Resolve target agency safely
      let targetAgencyId = agencyId;
      const agenciesRef = collection(db, 'agencies');
      
      if (!targetAgencyId) {
        // Only super_admin can reach here usually
        try {
          const agenciesSnap = await getDocs(agenciesRef);
          if (agenciesSnap.empty) {
            const defaultAgencies = [
              { name: 'Fabio Trans Premium', city: 'Abidjan', status: 'active', agencyId: 'agency_1' },
              { name: 'Express Horizon', city: 'Yamoussoukro', status: 'active', agencyId: 'agency_2' }
            ];
            for (const agency of defaultAgencies) {
              const docRef = doc(agenciesRef, agency.agencyId);
              await setDoc(docRef, agency);
            }
            targetAgencyId = 'agency_1';
          } else {
            targetAgencyId = agenciesSnap.docs[0].id;
          }
        } catch (e) {
          console.error("Seed: Could not fetch agencies, but continuing if targetAgencyId is provided", e);
        }
      }

      if (!targetAgencyId) return;

      const driversRef = collection(db, 'drivers');
      const driversSnap = await getDocs(driversRef);
      let driverIds: string[] = [];
      if (driversSnap.empty && targetAgencyId) {
        const initialDrivers = [
          { agencyId: targetAgencyId, name: 'Amadou Koné', licenseNumber: 'CI-789-XP', phone: '+225 0102030405', status: 'available', userId: 'driver_1' },
          { agencyId: targetAgencyId, name: 'Moussa Traoré', licenseNumber: 'CI-101-BZ', phone: '+225 0708091011', status: 'available', userId: 'driver_2' }
        ];
        for (const d of initialDrivers) {
          const docRef = await addDoc(driversRef, d);
          driverIds.push(docRef.id);
        }
      } else {
        driverIds = driversSnap.docs.map(d => d.id);
      }

      const busesRef = collection(db, 'buses');
      const busesSnap = await getDocs(busesRef);
      let busIds: string[] = [];
      if (busesSnap.empty && targetAgencyId) {
        const initialBuses = [
          { agencyId: targetAgencyId, plateNumber: 'AB-123-CD', model: 'Mercedes Tourismo', capacity: 30, type: 'vip', status: 'active' },
          { agencyId: targetAgencyId, plateNumber: 'YAM-456-EF', model: 'Isuzu Journey', capacity: 45, type: 'standard', status: 'active' }
        ];
        for (const b of initialBuses) {
          const docRef = await addDoc(busesRef, b);
          busIds.push(docRef.id);
        }
      } else {
        busIds = busesSnap.docs.map(b => b.id);
      }

      const tripsRef = collection(db, 'trips');
      try {
        const tripsCount = await getCountFromServer(query(tripsRef, where('agencyId', '==', targetAgencyId)));
        if (tripsCount.data().count === 0) {
          const initialTrips = [
            {
              agencyId: targetAgencyId,
              departureCity: 'Abidjan',
              arrivalCity: 'Yamoussoukro',
              departureTime: new Date(Date.now() + 86400000), // tomorrow
              arrivalTime: new Date(Date.now() + 86400000 + 3600000 * 3),
              price: 5000,
              totalSeats: 30,
              availableSeats: 30,
              occupiedSeats: [],
              operator: 'Fabio Gold Class',
              status: 'scheduled',
              busId: busIds[0] || null,
              driverId: driverIds[0] || null
            },
            {
              agencyId: targetAgencyId,
              departureCity: 'Abidjan',
              arrivalCity: 'Bouaké',
              departureTime: new Date(Date.now() + 86400000 * 2),
              arrivalTime: new Date(Date.now() + 86400000 * 2 + 3600000 * 5),
              price: 7000,
              totalSeats: 45,
              availableSeats: 45,
              occupiedSeats: [],
              operator: 'Intercity Connect',
              status: 'scheduled',
              busId: busIds[1] || busIds[0] || null,
              driverId: driverIds[1] || driverIds[0] || null
            }
          ];
          for (const trip of initialTrips) await addDoc(tripsRef, trip);
        }
      } catch (e) { console.error("Seed trips failed", e); }

      const routesRef = collection(db, 'routes');
      try {
        const routesSnap = await getDocs(routesRef);
        if (routesSnap.empty && targetAgencyId) {
          const initialRoutes = [
            { agencyId: targetAgencyId, name: 'Ligne Abidjan-Yamoussoukro', departureCity: 'Abidjan', arrivalCity: 'Yamoussoukro', stops: ['Toumodi'], basePrice: 5000 },
            { agencyId: targetAgencyId, name: 'Ligne Abidjan-Bouaké', departureCity: 'Abidjan', arrivalCity: 'Bouaké', stops: ['Yamoussoukro', 'Tiébissou'], basePrice: 7000 }
          ];
          for (const r of initialRoutes) await addDoc(routesRef, r);
        }
      } catch (e) { console.error("Seed routes failed", e); }

      const contentRef = collection(db, 'content');
      const contentSnap = await getDocs(contentRef);

      if (contentSnap.empty) {
        const initialContent = [
          {
            title: "Canal+ Sport 1",
            poster: "https://images.unsplash.com/photo-1508098682722-e99c43a406b2?auto=format&fit=crop&q=80&w=800",
            type: "channel",
            category: "Live TV - Sports",
            accessLevel: "premium",
            isPremium: true,
            status: "active",
            url: "https://example.com/stream1"
          },
          {
            title: "Invisible",
            poster: "https://images.unsplash.com/photo-1523307730650-594bc63f9d63?auto=format&fit=crop&q=80&w=800",
            type: "movie",
            category: "Cinéma Ivoirien",
            accessLevel: "free",
            isPremium: false,
            status: "active",
            url: "https://example.com/movie1"
          },
          {
             title: "The Gray Man",
             poster: "https://images.unsplash.com/photo-1626814026160-2237a95fc5a0?auto=format&fit=crop&q=80&w=800",
             type: "movie",
             category: "Tendances Mondiales",
             accessLevel: "premium",
             isPremium: true,
             status: "active",
             url: "https://example.com/movie2"
          }
        ];

        for (const item of initialContent) {
          await addDoc(contentRef, item);
        }
      }
      // 6. Initialize Stats
      const statsRef = collection(db, 'stats');
      const globalStatsDoc = doc(statsRef, 'global');
      await setDoc(globalStatsDoc, {
        totalAgencies: 2,
        totalUsers: 154,
        totalTickets: 1240,
        totalTrips: 45,
        weeklyRevenue: 1240 * 5000,
        updatedAt: serverTimestamp()
      }, { merge: true });

      if (targetAgencyId) {
        const agencyStatsDoc = doc(db, 'stats', `agency_${targetAgencyId}`);
        await setDoc(agencyStatsDoc, {
          totalAgencies: 1,
          totalUsers: 42,
          totalTickets: 310,
          totalTrips: 12,
          weeklyRevenue: 310 * 5000,
          updatedAt: serverTimestamp()
        }, { merge: true });
      }

    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'seed_data');
    }
  }
};
