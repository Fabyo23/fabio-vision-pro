import express from 'express';
import { auth, db } from '../config/firebase.ts';

export interface AuthRequest extends express.Request {
    user?: {
        uid: string;
        role: string;
        agencyId?: string;
    };
}

export const verifyToken = async (req: AuthRequest, res: express.Response, next: express.NextFunction) => {
    const authHeader = req.headers.authorization;
    if (!authHeader?.startsWith('Bearer ')) {
        return res.status(401).json({ error: 'Unauthorized: No token provided' });
    }

    const idToken = authHeader.split('Bearer ')[1];

    try {
        const decodedToken = await auth.verifyIdToken(idToken);
        const userDoc = await db.collection('profiles').doc(decodedToken.uid).get();
        
        if (!userDoc.exists) {
            return res.status(403).json({ error: 'Forbidden: User profile not found' });
        }

        const userData = userDoc.data();
        req.user = {
            uid: decodedToken.uid,
            role: userData?.role || 'client',
            agencyId: userData?.agencyId
        };
        next();
    } catch (error) {
        res.status(401).json({ error: 'Unauthorized: Invalid token' });
    }
};

export const requireRole = (roles: string[]) => {
    return (req: AuthRequest, res: express.Response, next: express.NextFunction) => {
        if (!req.user || !roles.includes(req.user.role)) {
            return res.status(403).json({ error: 'Forbidden: Insufficient permissions' });
        }
        next();
    };
};

export const requireAgencyMatch = (req: AuthRequest, res: express.Response, next: express.NextFunction) => {
    const { agencyId } = req.params;
    const { agencyId: queryAgencyId } = req.query;
    
    const targetAgencyId = agencyId || queryAgencyId;

    if (!req.user) return res.status(401).json({ error: 'Unauthorized' });
    
    if (req.user.role === 'super_admin') return next();

    if (req.user.agencyId !== targetAgencyId) {
        return res.status(403).json({ error: 'Forbidden: Agency mismatch' });
    }
    next();
};
