
import React from 'react';
import { HashRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { DataProvider } from './context/DataContext';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Marketplace from './pages/Marketplace';
import Events from './pages/Events';
import Profile from './pages/Profile';
import AdminReview from './pages/AdminReview';
import PostDetail from './pages/PostDetail';
import Verification from './pages/Verification';
import Navbar from './components/Navbar';
import DemoBanner from './components/DemoBanner';
import { UserStatus } from './types';

// Protected Route Component
const ProtectedRoute = ({ children }: { children?: React.ReactNode }) => {
  const { user, isLoading } = useAuth();
  const location = useLocation();
  
  if (isLoading) {
    return <div className="h-screen flex items-center justify-center text-slate-500">Loading...</div>;
  }
  
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // Verification Logic
  const isVerified = user.status === UserStatus.VERIFIED;
  const isVerificationPage = location.pathname === '/verification';

  // If user is NOT verified, they MUST be on the verification page
  if (!isVerified && !isVerificationPage) {
    return <Navigate to="/verification" replace />;
  }

  // If user IS verified, they SHOULD NOT be on the verification page
  if (isVerified && isVerificationPage) {
    return <Navigate to="/" replace />;
  }

  // If we are on verification page, don't show navbar
  if (isVerificationPage) {
      return <>{children}</>;
  }

  return (
    <>
      <Navbar />
      <div className="pb-12">
        {children}
      </div>
    </>
  );
};

const App: React.FC = () => {
  return (
    <AuthProvider>
      <DataProvider>
        <Router>
          <DemoBanner />
          <Routes>
            <Route path="/login" element={<Login />} />
            
            <Route path="/verification" element={
              <ProtectedRoute>
                <Verification />
              </ProtectedRoute>
            } />

            <Route path="/" element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            } />
            
            <Route path="/post/:id" element={
              <ProtectedRoute>
                <PostDetail />
              </ProtectedRoute>
            } />
            
            <Route path="/marketplace" element={
              <ProtectedRoute>
                <Marketplace />
              </ProtectedRoute>
            } />
            
            <Route path="/events" element={
              <ProtectedRoute>
                <Events />
              </ProtectedRoute>
            } />
            
            <Route path="/profile" element={
              <ProtectedRoute>
                <Profile />
              </ProtectedRoute>
            } />

            <Route path="/admin" element={
              <ProtectedRoute>
                <AdminReview />
              </ProtectedRoute>
            } />
            
          </Routes>
        </Router>
      </DataProvider>
    </AuthProvider>
  );
};

export default App;
