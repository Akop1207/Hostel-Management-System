import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './Context/AuthContext';
import { SocketProvider } from './Context/SocketContext';
import { Toaster } from 'react-hot-toast';

// Layouts
import StudentLayout from './Components/StudentLayout';
import AdminLayout from './Components/AdminLayout';
import Loader from './Components/Loader';

// Auth Pages
import Login from './Auth/Login';
import Signup from './Auth/Signup';
import Profile from './Auth/Profile';
import UpdatedProfile from './Auth/UpdatedProfile';

// User Pages
import Home from './Pages/Home';
import AllRoom from './Pages/AllRoom';
import RoomDetail from './Pages/RoomDetail';
import NoticeBoard from './Pages/NoticeBoard';
import MyComplaints from './Pages/Complaints';
import MyBooking from './Pages/MyBooking';
import MyPayments from './Pages/MyPayments';
import Notifications from './Pages/Notifications';

// Admin Pages
import AdminDashboard from './Admin/AdminDashboard';
import AllUser from './Admin/AllUser';
import CreateRoom from './Admin/CreateRoom';
import EditRoom from './Admin/EditRoom';
import AdminProfile from './Admin/AdminProfile';
import ManageNotices from './Admin/ManageNotices';
import ManageComplaints from './Admin/ManageComplaints';
import ManageBookings from './Admin/ManageBookings';
import ManagePayments from './Admin/ManagePayments';

// Components
import ProtectedRoute from './Components/ProtectedRoute';

function AppContent() {
  const { user, loading } = useAuth();

  if (loading) return <Loader />;

  return (
    <div className="min-h-screen">
      <Routes>
        {/* Public / Auth (No Layout) */}
        <Route path="/login" element={!user ? <Login /> : <Navigate to={user.role === 'student' ? '/' : '/dashboard'} />} />
        <Route path="/signup" element={!user ? <Signup /> : <Navigate to={user.role === 'student' ? '/' : '/dashboard'} />} />

        {/* Common Protected Routes */}
        <Route path="/profile" element={
          <ProtectedRoute>
            <StudentLayout><Profile /></StudentLayout>
          </ProtectedRoute>
        } />
        <Route path="/update-profile" element={
          <ProtectedRoute>
            <StudentLayout><UpdatedProfile /></StudentLayout>
          </ProtectedRoute>
        } />

        {/* Student Routes */}
        <Route path="/" element={
          <ProtectedRoute roles={['student']}>
            <StudentLayout><Home /></StudentLayout>
          </ProtectedRoute>
        } />
        <Route path="/rooms" element={
          <ProtectedRoute roles={['student']}>
            <StudentLayout><AllRoom /></StudentLayout>
          </ProtectedRoute>
        } />
        <Route path="/room/:id" element={
          <ProtectedRoute roles={['student']}>
            <StudentLayout><RoomDetail /></StudentLayout>
          </ProtectedRoute>
        } />
        <Route path="/notices" element={
          <ProtectedRoute roles={['student']}>
            <StudentLayout><NoticeBoard /></StudentLayout>
          </ProtectedRoute>
        } />
        <Route path="/complaints" element={
          <ProtectedRoute roles={['student']}>
            <StudentLayout><MyComplaints /></StudentLayout>
          </ProtectedRoute>
        } />
        <Route path="/my-booking" element={
          <ProtectedRoute roles={['student']}>
            <StudentLayout><MyBooking /></StudentLayout>
          </ProtectedRoute>
        } />
        <Route path="/my-payments" element={
          <ProtectedRoute roles={['student']}>
            <StudentLayout><MyPayments /></StudentLayout>
          </ProtectedRoute>
        } />
        <Route path="/notifications" element={
          <ProtectedRoute roles={['student']}>
            <StudentLayout><Notifications /></StudentLayout>
          </ProtectedRoute>
        } />

        {/* Warden/Admin Routes */}
        <Route path="/dashboard" element={
          <ProtectedRoute roles={['warden', 'admin']}>
            <AdminLayout><AdminDashboard /></AdminLayout>
          </ProtectedRoute>
        } />
        <Route path="/admin/users" element={
          <ProtectedRoute roles={['warden', 'admin']}>
            <AdminLayout><AllUser /></AdminLayout>
          </ProtectedRoute>
        } />
        <Route path="/admin/create-room" element={
          <ProtectedRoute roles={['warden', 'admin']}>
            <AdminLayout><CreateRoom /></AdminLayout>
          </ProtectedRoute>
        } />
        <Route path="/admin/edit-room/:id" element={
          <ProtectedRoute roles={['warden', 'admin']}>
            <AdminLayout><EditRoom /></AdminLayout>
          </ProtectedRoute>
        } />
        <Route path="/admin/profile" element={
          <ProtectedRoute roles={['warden', 'admin']}>
            <AdminLayout><AdminProfile /></AdminLayout>
          </ProtectedRoute>
        } />
        <Route path="/admin/notices" element={
          <ProtectedRoute roles={['warden', 'admin']}>
            <AdminLayout><ManageNotices /></AdminLayout>
          </ProtectedRoute>
        } />
        <Route path="/admin/complaints" element={
          <ProtectedRoute roles={['warden', 'admin']}>
            <AdminLayout><ManageComplaints /></AdminLayout>
          </ProtectedRoute>
        } />
        <Route path="/admin/bookings" element={
          <ProtectedRoute roles={['warden', 'admin']}>
            <AdminLayout><ManageBookings /></AdminLayout>
          </ProtectedRoute>
        } />
        <Route path="/admin/payments" element={
          <ProtectedRoute roles={['warden', 'admin']}>
            <AdminLayout><ManagePayments /></AdminLayout>
          </ProtectedRoute>
        } />
        <Route path="/admin/notifications" element={
          <ProtectedRoute roles={['warden', 'admin']}>
            <AdminLayout><Notifications /></AdminLayout>
          </ProtectedRoute>
        } />

        {/* Catch all */}
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            borderRadius: '1.5rem',
            background: '#fff',
            color: '#008DDA',
            fontWeight: 'bold',
            boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)'
          }
        }}
      />
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <SocketProvider>
        <Router>
          <AppContent />
        </Router>
      </SocketProvider>
    </AuthProvider>
  );
}

export default App;