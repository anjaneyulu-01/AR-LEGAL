import { Routes, Route, Navigate } from 'react-router-dom';

import PublicLayout from './layouts/PublicLayout.jsx';
import DashboardLayout from './layouts/DashboardLayout.jsx';
import ProtectedRoute from './routes/ProtectedRoute.jsx';
import RoleRedirect from './routes/RoleRedirect.jsx';

// Public pages
import Home from './pages/public/Home.jsx';
import About from './pages/public/About.jsx';
import PracticeAreas from './pages/public/PracticeAreas.jsx';
import Team from './pages/public/Team.jsx';
import Services from './pages/public/Services.jsx';
import Contact from './pages/public/Contact.jsx';
import Booking from './pages/public/Booking.jsx';
import TrackCase from './pages/public/TrackCase.jsx';

// Auth
import Login from './pages/auth/Login.jsx';
import Register from './pages/auth/Register.jsx';
import ForgotPassword from './pages/auth/ForgotPassword.jsx';
import ResetPassword from './pages/auth/ResetPassword.jsx';

// App / dashboards
import AdminDashboard from './pages/dashboard/AdminDashboard.jsx';
import StaffDashboard from './pages/dashboard/StaffDashboard.jsx';
import ClientDashboard from './pages/dashboard/ClientDashboard.jsx';

// Feature modules
import CasesList from './pages/cases/CasesList.jsx';
import CaseDetail from './pages/cases/CaseDetail.jsx';
import ClientsList from './pages/clients/ClientsList.jsx';
import TeamManagement from './pages/team/TeamManagement.jsx';
import Hearings from './pages/hearings/Hearings.jsx';
import Tasks from './pages/tasks/Tasks.jsx';
import CRM from './pages/crm/CRM.jsx';
import Notifications from './pages/notifications/Notifications.jsx';
import Profile from './pages/profile/Profile.jsx';
import NotFound from './pages/NotFound.jsx';

export default function App() {
  return (
    <Routes>
      {/* Public website */}
      <Route element={<PublicLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/practice-areas" element={<PracticeAreas />} />
        <Route path="/team" element={<Team />} />
        <Route path="/services" element={<Services />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/book-consultation" element={<Booking />} />
        <Route path="/track-case" element={<TrackCase />} />
      </Route>

      {/* Auth */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password/:token" element={<ResetPassword />} />

      {/* Authenticated app */}
      <Route
        path="/app"
        element={
          <ProtectedRoute>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<RoleRedirect />} />
        <Route path="admin" element={<ProtectedRoute roles={['admin']}><AdminDashboard /></ProtectedRoute>} />
        <Route path="staff" element={<ProtectedRoute roles={['admin', 'staff']}><StaffDashboard /></ProtectedRoute>} />
        <Route path="cases" element={<CasesList />} />
        <Route path="cases/:id" element={<CaseDetail />} />
        <Route path="clients" element={<ProtectedRoute roles={['admin', 'staff']}><ClientsList /></ProtectedRoute>} />
        <Route path="team" element={<ProtectedRoute roles={['admin']}><TeamManagement /></ProtectedRoute>} />
        <Route path="hearings" element={<Hearings />} />
        <Route path="tasks" element={<ProtectedRoute roles={['admin', 'staff']}><Tasks /></ProtectedRoute>} />
        <Route path="crm" element={<ProtectedRoute roles={['admin', 'staff']}><CRM /></ProtectedRoute>} />
        <Route path="notifications" element={<Notifications />} />
        <Route path="profile" element={<Profile />} />
      </Route>

      {/* Client portal (shares dashboard layout) */}
      <Route
        path="/portal"
        element={
          <ProtectedRoute roles={['client']}>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<ClientDashboard />} />
        <Route path="cases/:id" element={<CaseDetail />} />
        <Route path="notifications" element={<Notifications />} />
        <Route path="profile" element={<Profile />} />
      </Route>

      <Route path="/404" element={<NotFound />} />
      <Route path="*" element={<Navigate to="/404" replace />} />
    </Routes>
  );
}
