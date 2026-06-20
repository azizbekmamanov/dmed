import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth, HOME_ROUTE } from './context/AuthContext.jsx';
import { ProtectedRoute, RoleRoute } from './components/RouteGuards.jsx';
import Spinner from './components/Spinner.jsx';

import Login from './pages/Login.jsx';

import AdminLayout from './layouts/AdminLayout.jsx';
import AdminDashboard from './pages/admin/AdminDashboard.jsx';
import AdminUsers from './pages/admin/AdminUsers.jsx';
import AdminAudit from './pages/admin/AdminAudit.jsx';
import AdminPatients from './pages/admin/AdminPatients.jsx';

import ClinicianLayout from './layouts/ClinicianLayout.jsx';
import ClinicianDashboard from './pages/clinician/ClinicianDashboard.jsx';
import ClinicianPatients from './pages/clinician/ClinicianPatients.jsx';
import PatientDetail from './pages/clinician/PatientDetail.jsx';
import ClinicianDiagnoses from './pages/clinician/ClinicianDiagnoses.jsx';

import ReceptionLayout from './layouts/ReceptionLayout.jsx';
import ReceptionDashboard from './pages/reception/ReceptionDashboard.jsx';
import ReceptionRegister from './pages/reception/ReceptionRegister.jsx';
import ReceptionQueue from './pages/reception/ReceptionQueue.jsx';
import ReceptionAppointments from './pages/reception/ReceptionAppointments.jsx';

import PatientLayout from './layouts/PatientLayout.jsx';
import PatientDashboard from './pages/patient/PatientDashboard.jsx';
import PatientRecords from './pages/patient/PatientRecords.jsx';
import PatientAppointments from './pages/patient/PatientAppointments.jsx';
import PatientProfile from './pages/patient/PatientProfile.jsx';

function RootRedirect() {
  const { user, loading } = useAuth();
  if (loading) return <Spinner full />;
  if (!user) return <Navigate to="/login" replace />;
  return <Navigate to={HOME_ROUTE[user.role] || '/login'} replace />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<RootRedirect />} />
      <Route path="/login" element={<Login />} />

      {/* ── ADMINISTRATOR ── */}
      <Route
        path="/admin"
        element={<ProtectedRoute><RoleRoute role="admin"><AdminLayout /></RoleRoute></ProtectedRoute>}
      >
        <Route index element={<AdminDashboard />} />
        <Route path="users" element={<AdminUsers />} />
        <Route path="patients" element={<AdminPatients />} />
        <Route path="audit" element={<AdminAudit />} />
      </Route>

      {/* ── CLINICIAN ── */}
      <Route
        path="/clinician"
        element={<ProtectedRoute><RoleRoute role="clinician"><ClinicianLayout /></RoleRoute></ProtectedRoute>}
      >
        <Route index element={<ClinicianDashboard />} />
        <Route path="patients" element={<ClinicianPatients />} />
        <Route path="patients/:id" element={<PatientDetail />} />
        <Route path="diagnoses" element={<ClinicianDiagnoses />} />
      </Route>

      {/* ── RECEPTION ── */}
      <Route
        path="/reception"
        element={<ProtectedRoute><RoleRoute role="reception"><ReceptionLayout /></RoleRoute></ProtectedRoute>}
      >
        <Route index element={<ReceptionDashboard />} />
        <Route path="register" element={<ReceptionRegister />} />
        <Route path="queue" element={<ReceptionQueue />} />
        <Route path="appointments" element={<ReceptionAppointments />} />
      </Route>

      {/* ── PATIENT PORTAL ── */}
      <Route
        path="/portal"
        element={<ProtectedRoute><RoleRoute role="patient"><PatientLayout /></RoleRoute></ProtectedRoute>}
      >
        <Route index element={<PatientDashboard />} />
        <Route path="records" element={<PatientRecords />} />
        <Route path="appointments" element={<PatientAppointments />} />
        <Route path="profile" element={<PatientProfile />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
