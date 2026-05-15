import express from 'express';
import { db } from '../../config/firebase.ts';

const router = express.Router();

// Get audit logs (Super Admin only - role should be checked in real middleware)
router.get('/logs', async (req, res) => {
  try {
    const { agencyId } = req.query;
    let query = db.collection('audit_logs');

    if (agencyId) {
       // @ts-ignore
      query = query.where('agencyId', '==', agencyId);
    }

    const snapshot = await query.orderBy('timestamp', 'desc').limit(100).get();
    const logs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    res.json(logs);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch audit logs' });
  }
});

// Update User Role (Admin only)
router.post('/user/role', async (req, res) => {
  const { userId, newRole, adminId } = req.body;
  
  try {
    const userRef = db.collection('profiles').doc(userId);
    await userRef.update({ role: newRole, updatedAt: new Date().toISOString() });
    
    // Log action
    await db.collection('audit_logs').add({
      actionType: 'update_user_role',
      userId: adminId,
      targetId: userId,
      timestamp: new Date().toISOString(),
      metadata: { newRole }
    });

    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update user role' });
  }
});

export default router;
