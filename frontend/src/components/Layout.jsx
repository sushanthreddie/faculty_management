import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import NotificationBell from './NotificationBell';
import { initials } from '../utils/format';
import {
  IconDashboard,
  IconFaculty,
  IconDepartments,
  IconSubjects,
  IconTimetable,
  IconAttendance,
  IconLeaves,
  IconSubstitute,
  IconRegister,
  IconReports,
  IconProfile,
  IconLogout,
  IconMenu,
  IconBook,
} from './Icons';

const NAV_SECTIONS = [
  {
    label: 'Main',
    items: [{ page: 'dashboard', label: 'Dashboard', icon: IconDashboard, adminOnly: false }],
  },
  {
    label: 'Management',
    items: [
      { page: 'faculty', label: 'Faculty', icon: IconFaculty, adminOnly: true },
      { page: 'departments', label: 'Departments', icon: IconDepartments, adminOnly: true },
      { page: 'subjects', label: 'Subjects', icon: IconSubjects, adminOnly: true },
    ],
  },
  {
    label: 'Academic',
    items: [
      { page: 'timetable', label: 'Time Table', icon: IconTimetable, adminOnly: false },
      { page: 'attendance', label: 'Attendance', icon: IconAttendance, adminOnly: false },
      { page: 'leaves', label: 'Leave Management', icon: IconLeaves, adminOnly: false },
    ],
  },
  {
    label: 'Administration',
    items: [
      { page: 'substitute', label: 'Substitute Faculty', icon: IconSubstitute, adminOnly: true },
      { page: 'register', label: 'Register Faculty', icon: IconRegister, adminOnly: true },
      { page: 'reports', label: 'Reports', icon: IconReports, adminOnly: true },
    ],
  },
  {
    label: 'Account',
    items: [{ page: 'profile', label: 'Profile', icon: IconProfile, adminOnly: false }],
  },
];

const PAGE_INFO = {
  dashboard: { title: null, subtitle: null }, // computed from role below
  faculty: { title: 'Faculty Management', subtitle: 'Manage faculty members' },
  departments: { title: 'Department Management', subtitle: 'Manage academic departments' },
  subjects: { title: 'Subject Management', subtitle: 'Manage courses and subjects' },
  timetable: { title: 'Timetable', subtitle: 'Weekly class schedule' },
  attendance: { title: 'Attendance', subtitle: 'Mark and track attendance' },
  leaves: { title: 'Leave Management', subtitle: 'Manage leave requests' },
  substitute: { title: 'Substitute Faculty', subtitle: 'Manage substitute assignments' },
  register: { title: 'Register Faculty', subtitle: 'Add new faculty members' },
  reports: { title: 'Reports', subtitle: 'View and export reports' },
  profile: { title: 'Profile', subtitle: 'Your personal and professional details' },
};

export default function Layout({ page }) {
  const { user, isAdmin, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const info =
    page === 'dashboard'
      ? {
          title: isAdmin ? 'Admin Dashboard' : 'Faculty Dashboard',
          subtitle: isAdmin
            ? 'Overview of faculty management'
            : 'Your academic overview',
        }
      : PAGE_INFO[page] || { title: 'FacultyHub', subtitle: '' };

  async function handleLogout() {
    if (!window.confirm('Are you sure you want to sign out?')) return;
    await logout();
    showToast('Signed Out', 'You have been signed out successfully', 'success');
    navigate('/login');
  }

  const displayName = user?.facultyName || user?.username || 'User';

  return (
    <>
      <aside className={`sidebar ${sidebarOpen ? 'active' : ''}`} id="sidebar">
        <div className="sidebar-brand">
          <div className="logo-icon"><IconBook /></div>
          <div>
            <h2>
              Faculty<span>Hub</span>
            </h2>
          </div>
        </div>

        <nav className="sidebar-nav">
          {NAV_SECTIONS.map((section) => {
            const items = section.items.filter((i) => !i.adminOnly || isAdmin);
            if (items.length === 0) return null;
            return (
              <div key={section.label}>
                <div className="nav-section-label">{section.label}</div>
                {items.map((item) => {
                  const ItemIcon = item.icon;
                  return (
                    <NavLink
                      key={item.page}
                      to={`/${item.page}`}
                      className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
                      onClick={() => setSidebarOpen(false)}
                    >
                      <ItemIcon />
                      {item.label}
                    </NavLink>
                  );
                })}
              </div>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <button className="nav-item" onClick={handleLogout}>
            <IconLogout />
            Logout
          </button>
        </div>
      </aside>

      <main className="main-content">
        <nav className="top-nav">
          <div className="nav-left">
            <button
              className="menu-toggle"
              aria-label="Toggle Sidebar"
              onClick={() => setSidebarOpen((o) => !o)}
            >
              <IconMenu />
            </button>
            <div className="page-header">
              <h1>{info.title}</h1>
              <p className="page-subtitle">{info.subtitle}</p>
            </div>
          </div>
          <div className="nav-right">
            <NotificationBell />
            <div className="user-profile">
              <div className="user-avatar">{initials(displayName)}</div>
              <div className="user-details">
                <span className="user-name">{displayName}</span>
                <span className="user-role">{user?.role}</span>
              </div>
            </div>
          </div>
        </nav>

        <div className="page-content">
          <Outlet />
        </div>
      </main>
    </>
  );
}
