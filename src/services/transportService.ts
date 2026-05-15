import { 
  collection, 
  query, 
  where, 
  getDocs, 
  doc, 
  getDoc, 
  runTransaction, 
  serverTimestamp, 
  addDoc,
  orderBy,
  deleteDoc
} from 'firebase/firestore';
import { db, auth } from '../lib/firebase';
import { handleFirestoreError, OperationType } from '../lib/firestoreUtils';
import { auditService } from './auditService';

export interface Fleet {
  id: string;
  agencyId: string;
  name: string;
  description?: string;
  createdAt?: any;
  updatedAt?: any;
}

export interface Trip {
  id: string;
  agencyId: string;
  routeId: string;
  departureCity: string;
  arrivalCity: string;
  departureTime: any;
  arrivalTime: any;
  price: number;
  availableSeats: number;
  totalSeats: number;
  occupiedSeats: string[];
  operator: string;
  busId: string;
  driverId: string;
  status: 'scheduled' | 'boarding' | 'in_progress' | 'completed' | 'cancelled';
  createdAt?: any;
  updatedAt?: any;
}

export interface Route {
  id: string;
  agencyId: string;
  name: string;
  departureCity: string;
  arrivalCity: string;
  stops: string[];
  distance?: number;
  basePrice?: number;
  createdAt?: any;
  updatedAt?: any;
}

export interface Bus {
  id: string;
  agencyId: string;
  fleetId?: string;
  plateNumber: string;
  model: string;
  capacity: number;
  type: 'standard' | 'vip' | 'climatise';
  status: 'active' | 'maintenance' | 'out_of_service';
  createdAt?: any;
  updatedAt?: any;
}

export interface Driver {
  id: string;
  agencyId: string;
  userId: string;
  name: string;
  licenseNumber: string;
  phone: string;
  status: 'available' | 'on_trip' | 'off_duty';
  createdAt?: any;
  updatedAt?: any;
}

export interface Booking {
  id: string;
  userId: string;
  agencyId: string;
  tripId: string;
  seatNumber: string;
  passengerName: string;
  ticketCode: string;
  status: 'confirmed' | 'cancelled' | 'used';
  createdAt: any;
  updatedAt?: any;
}

export const transportService = {
  // Fleets (Flottes)
  async getFleets(agencyId?: string) {
    const fleetsRef = collection(db, 'fleets');
    let q = query(fleetsRef);
    if (agencyId) q = query(fleetsRef, where('agencyId', '==', agencyId));
    try {
      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Fleet[];
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'fleets');
      return [];
    }
  },

  async createFleet(data: Omit<Fleet, 'id'>) {
    const user = auth.currentUser;
    if (!user) throw new Error("Non authentifié");

    try {
      const docData = { ...data, createdAt: serverTimestamp(), updatedAt: serverTimestamp() };
      const docRef = await addDoc(collection(db, 'fleets'), docData);

      await auditService.logAction({
        actionType: 'FLEET_CREATE',
        userId: user.uid,
        userEmail: user.email || undefined,
        agencyId: data.agencyId,
        targetId: docRef.id,
        metadata: { name: data.name }
      });

      return { id: docRef.id, ...docData };
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'fleets');
    }
  },

  // Routes (Itineraries)
  async getRoutes(agencyId?: string) {
    const routesRef = collection(db, 'routes');
    let q = query(routesRef);
    if (agencyId) q = query(routesRef, where('agencyId', '==', agencyId));
    try {
      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Route[];
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'routes');
      return [];
    }
  },

  async createRoute(data: Omit<Route, 'id'>) {
    const user = auth.currentUser;
    if (!user) throw new Error("Non authentifié");

    try {
      const docData = { ...data, createdAt: serverTimestamp(), updatedAt: serverTimestamp() };
      const docRef = await addDoc(collection(db, 'routes'), docData);
      
      await auditService.logAction({
        actionType: 'ROUTE_CREATE',
        userId: user.uid,
        userEmail: user.email || undefined,
        agencyId: data.agencyId,
        targetId: docRef.id,
        metadata: { name: data.name }
      });

      return { id: docRef.id, ...docData };
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'routes');
    }
  },

  // Trips (Voyages)
  async getTrips(agencyId?: string) {
    const tripsRef = collection(db, 'trips');
    let q = query(tripsRef, orderBy('departureTime', 'desc'));
    
    if (agencyId) {
      q = query(tripsRef, where('agencyId', '==', agencyId), orderBy('departureTime', 'desc'));
    }
    
    try {
      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Trip[];
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'trips');
      return [];
    }
  },

  async createTrip(data: Omit<Trip, 'id'>) {
    const user = auth.currentUser;
    if (!user) throw new Error("Non authentifié");

    try {
      const docData = { ...data, createdAt: serverTimestamp(), updatedAt: serverTimestamp() };
      const docRef = await addDoc(collection(db, 'trips'), docData);

      await auditService.logAction({
        actionType: 'TRIP_CREATE',
        userId: user.uid,
        userEmail: user.email || undefined,
        agencyId: data.agencyId,
        targetId: docRef.id,
        metadata: { departure: data.departureCity, arrival: data.arrivalCity }
      });

      return { id: docRef.id, ...docData };
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'trips');
    }
  },

  // Buses (Véhicules)
  async getBuses(agencyId?: string) {
    const busesRef = collection(db, 'buses');
    let q = query(busesRef);
    if (agencyId) q = query(busesRef, where('agencyId', '==', agencyId));
    try {
      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Bus[];
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'buses');
      return [];
    }
  },

  async createBus(data: Omit<Bus, 'id'>) {
    const user = auth.currentUser;
    if (!user) throw new Error("Non authentifié");

    try {
      const docData = { ...data, createdAt: serverTimestamp(), updatedAt: serverTimestamp() };
      const docRef = await addDoc(collection(db, 'buses'), docData);

      await auditService.logAction({
        actionType: 'BUS_CREATE',
        userId: user.uid,
        userEmail: user.email || undefined,
        agencyId: data.agencyId,
        targetId: docRef.id,
        metadata: { plate: data.plateNumber, model: data.model }
      });

      return { id: docRef.id, ...docData };
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'buses');
    }
  },

  // Drivers (Chauffeurs)
  async getDrivers(agencyId?: string) {
    const driversRef = collection(db, 'drivers');
    let q = query(driversRef);
    if (agencyId) q = query(driversRef, where('agencyId', '==', agencyId));
    try {
      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Driver[];
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'drivers');
      return [];
    }
  },

  async createDriver(data: Omit<Driver, 'id'>) {
    const user = auth.currentUser;
    if (!user) throw new Error("Non authentifié");

    try {
      const docData = { ...data, createdAt: serverTimestamp(), updatedAt: serverTimestamp() };
      const docRef = await addDoc(collection(db, 'drivers'), docData);

      await auditService.logAction({
        actionType: 'DRIVER_CREATE',
        userId: user.uid,
        userEmail: user.email || undefined,
        agencyId: data.agencyId,
        targetId: docRef.id,
        metadata: { name: data.name }
      });

      return { id: docRef.id, ...docData };
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'drivers');
    }
  },

  async deleteItem(collectionName: 'routes' | 'trips' | 'buses' | 'drivers' | 'fleets', id: string) {
    const user = auth.currentUser;
    if (!user) throw new Error("Non authentifié");

    try {
      // Get data first for audit log if possible
      const docRef = doc(db, collectionName, id);
      const snap = await getDoc(docRef);
      const oldData = snap.exists() ? snap.data() : {};

      await deleteDoc(docRef);

      await auditService.logAction({
        actionType: `${collectionName.toUpperCase()}_DELETE`,
        userId: user.uid,
        userEmail: user.email || undefined,
        agencyId: (oldData as any).agencyId,
        targetId: id,
        metadata: { deletedData: oldData }
      });

      return true;
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, collectionName);
      return false;
    }
  },

  async bookSeat(tripId: string, seatNumber: string, passengerName: string, agencyId: string) {
    const user = auth.currentUser;
    if (!user) throw new Error('Utilisateur non authentifié');

    const tripRef = doc(db, 'trips', tripId);
    const ticketCode = `FAB-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;

    try {
      return await runTransaction(db, async (transaction) => {
        const tripDoc = await transaction.get(tripRef);
        if (!tripDoc.exists()) throw new Error('Trajet inexistant');

        const tripData = tripDoc.data() as Trip;
        if (tripData.occupiedSeats.includes(seatNumber)) {
          throw new Error('Siège déjà réservé');
        }

        if (tripData.availableSeats <= 0) {
          throw new Error('Plus de places disponibles');
        }

        // Update Trip
        transaction.update(tripRef, {
          occupiedSeats: [...(tripData.occupiedSeats || []), seatNumber],
          availableSeats: tripData.availableSeats - 1,
          updatedAt: serverTimestamp()
        });

        // Create Booking
        const bookingRef = doc(collection(db, 'bookings'));
        const bookingData = {
          userId: user.uid,
          agencyId,
          tripId,
          seatNumber,
          passengerName,
          ticketCode,
          status: 'confirmed',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp()
        };
        
        transaction.set(bookingRef, bookingData);

        // Audit Log
        const logRef = doc(collection(db, 'audit_logs'));
        transaction.set(logRef, {
          actionType: 'BOOKING_CREATE',
          userId: user.uid,
          userEmail: user.email || undefined,
          agencyId,
          targetId: bookingRef.id,
          timestamp: serverTimestamp(),
          metadata: { tripId, seatNumber, passengerName }
        });

        return { bookingId: bookingRef.id, ticketCode };
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `trips/${tripId}/book`);
    }
  },

  async getMyBookings() {
    const user = auth.currentUser;
    if (!user) return [];
    
    try {
      const bookingsRef = collection(db, 'bookings');
      const q = query(bookingsRef, where('userId', '==', user.uid));
      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Booking[];
    } catch (error) {
       handleFirestoreError(error, OperationType.LIST, 'bookings');
       return [];
    }
  }
};
