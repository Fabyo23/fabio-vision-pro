import express from 'express';
import { db, auth } from '../../config/firebase.ts';

const router = express.Router();

// Register a new client user (Public)
// Auth tokens for roles are verified against Firestore on every request (Safe/Real-time)
router.post('/register', async (req, res) => {
    const { email, password, displayName, phoneNumber } = req.body;
    
    if (!email || !password) {
        return res.status(400).json({ error: 'Email and password required' });
    }

    try {
        const userRecord = await auth.createUser({
            email,
            password,
            displayName,
        });

        const userData = {
            uid: userRecord.uid,
            email,
            displayName: displayName || '',
            phoneNumber: phoneNumber || '',
            role: 'client',
            status: 'active',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };

        await db.collection('profiles').doc(userRecord.uid).set(userData);

        res.json({ success: true, uid: userRecord.uid });
    } catch (error: any) {
        res.status(400).json({ error: error.message });
    }
});

// Admin creates staff for an agency
router.post('/create-staff', async (req, res) => {
    const { email, password, role, agencyId, displayName, adminId } = req.body;

    if (!['agency_admin', 'operator', 'driver', 'scanner'].includes(role)) {
        return res.status(400).json({ error: 'Invalid staff role' });
    }

    try {
        const userRecord = await auth.createUser({
            email,
            password,
            displayName,
        });

        const userData = {
            uid: userRecord.uid,
            email,
            displayName: displayName || '',
            role,
            agencyId,
            status: 'active',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };

        await db.collection('profiles').doc(userRecord.uid).set(userData);

        // Audit Log
        await db.collection('audit_logs').add({
            actionType: 'create_staff',
            userId: adminId,
            agencyId,
            targetId: userRecord.uid,
            timestamp: new Date().toISOString(),
            metadata: { role }
        });

        res.json({ success: true, uid: userRecord.uid });
    } catch (error: any) {
        res.status(400).json({ error: error.message });
    }
});

export default router;
