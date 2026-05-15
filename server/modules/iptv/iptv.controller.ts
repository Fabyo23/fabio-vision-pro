import express from 'express';
import { db } from '../../config/firebase.ts';

const router = express.Router();

router.get('/content', async (req, res) => {
  try {
    const { type, agencyId } = req.query;
    let query = db.collection('content');

    if (type) {
      // @ts-ignore
      query = query.where('type', '==', type);
    }
    if (agencyId) {
       // @ts-ignore
      query = query.where('agencyId', '==', agencyId);
    }

    const snapshot = await query.get();
    const content = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    res.json(content);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch content' });
  }
});

export default router;
