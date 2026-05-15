import React, { useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const DashboardRedirect = () => {
    const { role, loading } = useAuth();

    if (loading) return null;

    switch (role) {
        case 'super_admin':
            return <Navigate to="/superadmin/dashboard" replace />;
        case 'agency_admin':
        case 'operator':
            return <Navigate to="/agency/dashboard" replace />;
        case 'driver':
            return <Navigate to="/driver/dashboard" replace />;
        case 'client':
            return <Navigate to="/client/dashboard" replace />;
        default:
            return <Navigate to="/" replace />;
    }
};

export default DashboardRedirect;
