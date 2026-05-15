import express from 'express';
import { db } from '../../config/firebase.ts';
import { verifyToken, requireRole } from '../../middleware/auth.middleware.ts';

const router = express.Router();

// Create Agency (Super Admin)
router.post('/', verifyToken, requireRole(['super_admin']), async (req, res) => {
    const { name, country, city, address, phoneNumber, adminUserId } = req.body;

    if (!name) return res.status(400).json({ error: 'Agency name required' });

    try {
        const agencyRef = db.collection('agencies').doc();
        const agencyId = agencyRef.id;

        const agencyData = {
            agencyId,
            name,
            country: country || '',
            city: city || '',
            address: address || '',
            phoneNumber: phoneNumber || '',
            adminUserId: adminUserId || null,
            status: 'active',
            createdAt: new Date().toISOString()
        };

        await agencyRef.set(agencyData);

        // If adminUserId is provided, link user to agency
        if (adminUserId) {
            await db.collection('profiles').doc(adminUserId).update({
                agencyId,
                role: 'agency_admin',
                updatedAt: new Date().toISOString()
            });
        }

        res.json({ success: true, agency: agencyData });
    } catch (error) {
        res.status(500).json({ error: 'Failed to create agency' });
    }
});

// Get agency details
router.get('/:agencyId', verifyToken, async (req, res) => {
    try {
        const agencyId = req.params.agencyId as string;
        const agencyDoc = await db.collection('agencies').doc(agencyId).get();
        
        if (!agencyDoc.exists) return res.status(404).json({ error: 'Agency not found' });

        res.json({ id: agencyDoc.id, ...agencyDoc.data() });
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch agency' });
    }
});

export default router;
