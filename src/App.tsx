import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { AgencyProvider } from './context/AgencyContext';
import Layout from './components/layout/Layout';
import AdminDashboard from './modules/dashboard/AdminDashboard';
import DriverDashboard from './modules/dashboard/DriverDashboard';
import TransportModule from './modules/transport/TransportModule';
import IPTVModule from './modules/iptv/IPTVModule';
import LoginPage from './modules/auth/LoginPage';
import PortalSelector from './modules/auth/PortalSelector';
import DashboardRedirect from './components/auth/DashboardRedirect';
import TransportManagement from './modules/admin/TransportManagement';
import UserManagement from './modules/admin/UserManagement';
import AgencyManagement from './modules/admin/AgencyManagement';
import AuditLogs from './modules/admin/AuditLogs';
import RoleGuard from './components/auth/RoleGuard';

const ProtectedRoute = ({ children, allowedRoles }: { children: React.ReactNode, allowedRoles?: string[] }) => {
    const { user, loading, role } = useAuth();
    
    if (loading) {
        return (
            <div className="min-h-screen bg-white flex items-center justify-center">
                <div className="flex flex-col items-center gap-4">
                    <div className="w-12 h-12 border-4 border-gray-100 border-t-[#116b4a] rounded-full animate-spin" />
                    <p className="text-gray-400 text-[10px] font-bold uppercase tracking-widest animate-pulse text-center leading-relaxed">
                        Initialisation Fabio Vision Pro...<br />
                        <span className="text-[9px] opacity-70 mt-2 block font-medium">Connexion base de données sécurisée</span>
                    </p>
                </div>
            </div>
        );
    }
    
    if (!user) {
        // Redirection logic based on path
        const path = window.location.pathname;
        if (path.startsWith('/client')) return <Navigate to="/client/login" replace />;
        return <Navigate to="/agency/login" replace />;
    }

    // Super Admin is allowed everywhere
    if (role === 'super_admin') return <Layout>{children}</Layout>;

    // Strict Portal Isolation: Ensure users aren't crossing portal boundaries
    const path = window.location.pathname;
    if (path.startsWith('/client') && role !== 'client') return <Navigate to="/dashboard" replace />;
    if (path.startsWith('/agency') && !['agency_admin', 'operator'].includes(role || '')) return <Navigate to="/dashboard" replace />;
    if (path.startsWith('/driver') && role !== 'driver') return <Navigate to="/dashboard" replace />;
    if (path.startsWith('/superadmin') && role !== 'super_admin') return <Navigate to="/dashboard" replace />;

    if (allowedRoles && role && !allowedRoles.includes(role)) {
        return <Navigate to="/" replace />;
    }
    
    return <Layout>{children}</Layout>;
};

const App = () => {
    return (
        <AuthProvider>
            <AgencyProvider>
                <Router>
                    <Routes>
                        {/* Entry Point */}
                        <Route path="/" element={<PortalSelector />} />

                        <Route path="/dashboard" element={<ProtectedRoute><DashboardRedirect /></ProtectedRoute>} />

                        {/* Client Portal */}
                        <Route path="/client/login" element={<LoginPage portal="client" />} />
                        <Route path="/client/register" element={<LoginPage portal="client" mode="register" />} />
                        <Route path="/client/dashboard" element={<ProtectedRoute allowedRoles={['client', 'super_admin']}><TransportModule /></ProtectedRoute>} />
                        
                        {/* Agency Member Portal (Login) */}
                        <Route path="/agency/login" element={<LoginPage portal="agency" />} />
                        
                        {/* Super Admin Dashboard */}
                        <Route 
                            path="/superadmin/dashboard" 
                            element={
                                <ProtectedRoute allowedRoles={['super_admin']}>
                                    <AdminDashboard />
                                </ProtectedRoute>
                            } 
                        />

                        {/* Agency Admin Dashboard */}
                        <Route 
                            path="/agency/dashboard" 
                            element={
                                <ProtectedRoute allowedRoles={['super_admin', 'agency_admin', 'operator']}>
                                    <AdminDashboard />
                                </ProtectedRoute>
                            } 
                        />

                        {/* Driver Dashboard */}
                        <Route 
                            path="/driver/dashboard" 
                            element={
                                <ProtectedRoute allowedRoles={['super_admin', 'driver']}>
                                    <DriverDashboard />
                                </ProtectedRoute>
                            } 
                        />

                        {/* Shared Operations (Staff Only - Clients use /client/dashboard) */}
                        <Route 
                            path="/transport" 
                            element={
                                <ProtectedRoute allowedRoles={['super_admin', 'agency_admin', 'operator', 'driver']}>
                                    <TransportModule />
                                </ProtectedRoute>
                            } 
                        />
                        <Route 
                            path="/iptv" 
                            element={
                                <ProtectedRoute allowedRoles={['super_admin', 'agency_admin', 'operator', 'driver', 'client']}>
                                    <IPTVModule />
                                </ProtectedRoute>
                            } 
                        />
                        
                        {/* Management Portals (Strict Admin Only) */}
                        <Route 
                            path="/transport/admin" 
                            element={
                                <ProtectedRoute allowedRoles={['super_admin', 'agency_admin', 'operator']}>
                                    <TransportManagement />
                                </ProtectedRoute>
                            } 
                        />
                        
                        <Route 
                            path="/agencies" 
                            element={
                                <ProtectedRoute allowedRoles={['super_admin']}>
                                    <AgencyManagement />
                                </ProtectedRoute>
                            } 
                        />
                        
                        <Route 
                            path="/users" 
                            element={
                                <ProtectedRoute allowedRoles={['super_admin', 'agency_admin']}>
                                    <UserManagement />
                                </ProtectedRoute>
                            } 
                        />
                        
                        <Route 
                            path="/admin/logs" 
                            element={
                                <ProtectedRoute allowedRoles={['super_admin']}>
                                    <AuditLogs />
                                </ProtectedRoute>
                            } 
                        />
                        
                        <Route path="*" element={<Navigate to="/" replace />} />
                    </Routes>
                </Router>
            </AgencyProvider>
        </AuthProvider>
    );
}

export default App;
