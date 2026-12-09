import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import RoleRoute from './components/RoleRoute';

import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import UserProfile from './pages/UserProfile';
import Unauthorized from './pages/Unauthorized';
import NotFound from './pages/NotFound';
import StudentDashboard from './pages/student/StudentDashboard';
import LandlordDashboard from './pages/landlord/LandlordDashboard';
import MyListings from './pages/landlord/MyListings';
import LandlordAppointments from './pages/landlord/LandlordAppointments';
import SearchRooms from './pages/student/SearchRooms';
import MyAppointments from './pages/student/MyAppointments';
import AdminDashboard from './pages/admin/AdminDashboard';

function HomeRedirect() {
  const { isAuthenticated, role, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: 'var(--page)' }}>
        <div className="w-10 h-10 border-4 border-[#7a1f2b] border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (role === 'ADMIN') return <Navigate to="/admin/dashboard" replace />;
  if (role === 'LANDLORD') return <Navigate to="/landlord/dashboard" replace />;
  return <Navigate to="/student/dashboard" replace />;
}

function PageFade({ children }) {
  const location = useLocation();
  return (
    <div key={location.pathname} className="page-fade">
      {children}
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <div className="min-h-screen flex flex-col" style={{ backgroundColor: 'var(--page)', color: 'var(--ink)' }}>
          <Navbar />
          <main className="flex-1" style={{ backgroundColor: 'var(--page)' }}>
            <PageFade>
            <Routes>
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/forgot-password" element={<ForgotPassword />} />
              <Route path="/reset-password" element={<ResetPassword />} />
              <Route path="/unauthorized" element={<Unauthorized />} />

              <Route element={<ProtectedRoute />}>
                <Route path="/profile" element={<UserProfile />} />
              </Route>

              <Route element={<ProtectedRoute />}>
                <Route element={<RoleRoute allowedRoles={['STUDENT']} />}>
                  <Route path="/student/dashboard" element={<StudentDashboard />} />
                  <Route path="/student/search" element={<SearchRooms />} />
                  <Route path="/student/appointments" element={<MyAppointments />} />
                </Route>
              </Route>

              <Route element={<ProtectedRoute />}>
                <Route element={<RoleRoute allowedRoles={['LANDLORD']} />}>
                  <Route path="/landlord/dashboard" element={<LandlordDashboard />} />
                  <Route path="/landlord/listings" element={<MyListings />} />
                  <Route path="/landlord/appointments" element={<LandlordAppointments />} />
                </Route>
              </Route>

              <Route element={<ProtectedRoute />}>
                <Route element={<RoleRoute allowedRoles={['ADMIN']} />}>
                  <Route path="/admin/dashboard" element={<AdminDashboard />} />
                </Route>
              </Route>

              <Route path="/" element={<HomeRedirect />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
            </PageFade>
          </main>
        </div>
      </AuthProvider>
    </BrowserRouter>
  );
}
