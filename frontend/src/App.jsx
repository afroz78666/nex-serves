import React, { useState, useEffect } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { WsProvider } from './context/WsContext';

import Login from './pages/Login';
import Signup from './pages/Signup';
import Dashboard from './pages/Dashboard';
import Analytics from './pages/Analytics';
import AdminPanel from './pages/AdminPanel';
import OrderForm from './pages/OrderForm';
import VoiceOrder from './pages/VoiceOrder';
import Restaurants from './pages/Restaurants';
import KitchenDashboard from './pages/KitchenDashboard';
import WaiterDashboard from './pages/WaiterDashboard';
import Sidebar from './components/Sidebar';
import NotificationToast from './components/NotificationToast';

function ProtectedRoute({ children, adminOnly = false }) {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', flexDirection: 'column', gap: 16 }}>
        <div className="loading-spinner" style={{ width: 48, height: 48 }} />
        <p style={{ color: 'var(--text-muted)' }}>Loading Nex Serve...</p>
      </div>
    );
  }
  if (!user) return <Navigate to="/login" replace />;
  if (adminOnly && user.role !== 'admin') return <Navigate to="/dashboard" replace />;
  return children;
}

function AppLayout() {
  const { user } = useAuth();
  const location = useLocation();
  const [orderCount, setOrderCount] = useState(0);
  const isAuth = location.pathname === '/login' || location.pathname === '/signup';

  if (isAuth || !user) {
    return (
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    );
  }

  return (
    <WsProvider>
      <div className="app-layout">
        <Sidebar orderCount={orderCount} />
        <div className="main-content">
          <Routes>
            <Route path="/" element={<Navigate to={user.role === 'chef' ? '/kitchen' : user.role === 'waiter' ? '/waiter' : '/dashboard'} replace />} />
            <Route path="/dashboard" element={
              <ProtectedRoute><Dashboard /></ProtectedRoute>
            } />
            <Route path="/kitchen" element={
              <ProtectedRoute><KitchenDashboard /></ProtectedRoute>
            } />
            <Route path="/waiter" element={
              <ProtectedRoute><WaiterDashboard /></ProtectedRoute>
            } />
            <Route path="/orders/new" element={
              <ProtectedRoute><OrderForm /></ProtectedRoute>
            } />
            <Route path="/voice" element={
              <ProtectedRoute><VoiceOrder /></ProtectedRoute>
            } />
            <Route path="/restaurants" element={
              <ProtectedRoute><Restaurants /></ProtectedRoute>
            } />
            <Route path="/analytics" element={
              <ProtectedRoute><Analytics /></ProtectedRoute>
            } />
            <Route path="/admin" element={
              <ProtectedRoute adminOnly><AdminPanel /></ProtectedRoute>
            } />
            <Route path="*" element={<Navigate to={user.role === 'chef' ? '/kitchen' : user.role === 'waiter' ? '/waiter' : '/dashboard'} replace />} />
          </Routes>
        </div>
        <NotificationToast />
      </div>
    </WsProvider>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppLayout />
    </AuthProvider>
  );
}
