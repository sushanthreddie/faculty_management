import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/Layout';

import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Faculty from './pages/Faculty';
import Departments from './pages/Departments';
import Subjects from './pages/Subjects';
import Timetable from './pages/Timetable';
import Attendance from './pages/Attendance';
import Leaves from './pages/Leaves';
import Substitute from './pages/Substitute';
import Register from './pages/Register';
import Reports from './pages/Reports';
import Profile from './pages/Profile';
import NotFound from './pages/NotFound';

function Protected({ page, adminOnly = false, children }) {
  return (
    <ProtectedRoute adminOnly={adminOnly}>
      <Layout page={page} />
    </ProtectedRoute>
  );
}

function RegisterRoute() {
  const { user, isAdmin } = useAuth();

  if (!user) {
    return <Register standalone />;
  }

  if (!isAdmin) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <Routes>
      <Route element={<Layout page="register" />}>
        <Route index element={<Register />} />
      </Route>
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<Login />} />

            <Route path="/dashboard" element={<Protected page="dashboard" />}>
              <Route index element={<Dashboard />} />
            </Route>

            <Route path="/faculty" element={<Protected page="faculty" adminOnly />}>
              <Route index element={<Faculty />} />
            </Route>
            <Route path="/departments" element={<Protected page="departments" adminOnly />}>
              <Route index element={<Departments />} />
            </Route>
            <Route path="/subjects" element={<Protected page="subjects" adminOnly />}>
              <Route index element={<Subjects />} />
            </Route>

            <Route path="/timetable" element={<Protected page="timetable" />}>
              <Route index element={<Timetable />} />
            </Route>
            <Route path="/attendance" element={<Protected page="attendance" />}>
              <Route index element={<Attendance />} />
            </Route>
            <Route path="/leaves" element={<Protected page="leaves" />}>
              <Route index element={<Leaves />} />
            </Route>

            <Route path="/substitute" element={<Protected page="substitute" adminOnly />}>
              <Route index element={<Substitute />} />
            </Route>
            <Route path="/register/*" element={<RegisterRoute />} />
            <Route path="/reports" element={<Protected page="reports" adminOnly />}>
              <Route index element={<Reports />} />
            </Route>

            <Route path="/profile" element={<Protected page="profile" />}>
              <Route index element={<Profile />} />
            </Route>

            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route
              path="*"
              element={
                <ProtectedRoute>
                  <Layout page="notfound" />
                </ProtectedRoute>
              }
            >
              <Route index element={<NotFound />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </ToastProvider>
    </AuthProvider>
  );
}
