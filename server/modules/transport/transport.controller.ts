import express from 'express';
import { db } from '../../config/firebase.ts';

const router = express.Router();

// Trips
router.get('/trips', async (req, res) => {
    try {
        const { agencyId, departureCity, arrivalCity } = req.query;
        let query = db.collection('trips');
        
        if (agencyId) {
            // @ts-ignore
            query = query.where('agencyId', '==', agencyId);
        }
        if (departureCity) {
            // @ts-ignore
            query = query.where('departureCity', '==', departureCity);
        }
        if (arrivalCity) {
             // @ts-ignore
            query = query.where('arrivalCity', '==', arrivalCity);
        }

        const snapshot = await query.get();
        const trips = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        res.json(trips);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch trips' });
    }
});

// Buses Management
router.post('/buses', async (req, res) => {
    const { agencyId, busNumber, capacity, type } = req.body;
    try {
        const busRef = db.collection('devices').doc(); // Reusing devices for hardware/buses or dedicated collection
        const busData = {
            id: busRef.id,
            agencyId,
            busNumber,
            capacity,
            type: type || 'standard',
            status: 'online',
            createdAt: new Date().toISOString()
        };
        await busRef.set(busData);
        res.json(busData);
    } catch (error) {
        res.status(500).json({ error: 'Failed to add bus' });
    }
});

router.get('/buses', async (req, res) => {
    const { agencyId } = req.query;
    try {
        let query = db.collection('devices').where('type', '==', 'bus_terminal');
        if (agencyId) {
            // @ts-ignore
            query = query.where('agencyId', '==', agencyId);
        }
        const snapshot = await query.get();
        res.json(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch buses' });
    }
});

// Book a ticket (Atomic operation with Firestore Transaction)
// Firestore automatically retries this block on contention/collision.
router.post('/book', async (req, res) => {
  const { userId, tripId, seatNumber, passengerName, agencyId } = req.body;
  
  if (!tripId || !seatNumber || !userId || !agencyId) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  try {
    const tripRef = db.collection('trips').doc(tripId);
    
    const result = await db.runTransaction(async (transaction) => {
      const tripDoc = await transaction.get(tripRef);
      if (!tripDoc.exists) {
        throw new Error('Trip not found');
      }

      const tripData = tripDoc.data();
      const occupiedSeats = tripData?.occupiedSeats || [];

      if (occupiedSeats.includes(seatNumber)) {
        throw new Error('Seat already occupied');
      }

      const ticketRef = db.collection('tickets').doc();
      const ticketId = ticketRef.id;
      const ticketCode = `FV-${Math.random().toString(36).substring(7).toUpperCase()}-XP`;

      const ticketData = {
        ticketId,
        userId,
        agencyId,
        tripId,
        seatNumber,
        passengerName,
        ticketCode,
        status: 'confirmed',
        createdAt: new Date().toISOString()
      };

      transaction.set(ticketRef, ticketData);
      transaction.update(tripRef, {
        occupiedSeats: [...occupiedSeats, seatNumber],
        availableSeats: (tripData?.availableSeats || 1) - 1
      });

      // Audit log
      const logRef = db.collection('audit_logs').doc();
      transaction.set(logRef, {
        actionType: 'create_ticket',
        userId,
        agencyId,
        targetId: ticketId,
        timestamp: new Date().toISOString(),
        metadata: { tripId, seatNumber }
      });

      return ticketData;
    });

    res.json({ success: true, ticket: result });
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

export default router;
