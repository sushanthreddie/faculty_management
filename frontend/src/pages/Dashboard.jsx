import { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { formatTime, formatDateTime } from '../utils/format';
import {
  IconCheck,
  IconErrorCircle,
  IconSubstitute,
  IconTimetable,
  IconUsers,
  IconMegaphone,
  IconBell,
  IconParty,
  IconPlus,
  IconClipboard,
  IconRegister,
  IconDocument,
} from '../components/Icons';

const NOTIF_ICON = {
  LEAVE_APPROVED: IconCheck,
  LEAVE_REJECTED: IconErrorCircle,
  SUBSTITUTE_ASSIGNED: IconSubstitute,
  TIMETABLE_UPDATED: IconTimetable,
  MEETING: IconUsers,
  ANNOUNCEMENT: IconMegaphone,
};

function StatCard({ label, value, hint, color }) {
  return (
    <div className="stat-card">
      <div className="stat-header">
        <span className="stat-label">{label}</span>
        <div className={`stat-icon ${color}`}>●</div>
      </div>
      <div className="stat-value">{value}</div>
      <div className="stat-change">{hint}</div>
    </div>
  );
}

export default function Dashboard() {
  const { user, isAdmin } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    totalFaculty: '-',
    totalDepartments: '-',
    totalSubjects: '-',
    presentToday: '-',
    absentToday: '-',
    presentRate: 'Attendance rate',
    pendingLeaves: '-',
    substituteClasses: '-',
    unreadNotifications: '-',
  });
  const [todayClasses, setTodayClasses] = useState(null);
  const [facultyAvailability, setFacultyAvailability] = useState(null);
  const [recentActivities, setRecentActivities] = useState(null);

  const todayStr = new Date().toISOString().split('T')[0];
  const todayDay = new Date().toLocaleDateString('en-US', { weekday: 'long' }).toUpperCase();

  const load = useCallback(async () => {
    // Faculty + availability
    try {
      const faculty = await api.get('/api/faculty');
      setStats((s) => ({ ...s, totalFaculty: faculty.length || 0 }));

      try {
        const attendance = await api.get(`/api/attendance?date=${todayStr}`);
        const attStatusMap = {};
        attendance.forEach((a) => {
          attStatusMap[a.facultyId] = a.status;
        });
        setFacultyAvailability(
          faculty.slice(0, 5).map((f) => ({
            ...f,
            todayStatus: attStatusMap[f.id] || f.status || 'ACTIVE',
          }))
        );
      } catch {
        setFacultyAvailability([]);
      }
    } catch {
      setStats((s) => ({ ...s, totalFaculty: 'Error' }));
    }

    // Departments
    try {
      const departments = await api.get('/api/departments');
      setStats((s) => ({ ...s, totalDepartments: departments.length || 0 }));
    } catch {
      setStats((s) => ({ ...s, totalDepartments: 'Error' }));
    }

    // Subjects
    try {
      const subjects = await api.get('/api/subjects?page=0&size=1000');
      setStats((s) => ({ ...s, totalSubjects: subjects.totalElements ?? (subjects.content || []).length ?? 0 }));
    } catch {
      setStats((s) => ({ ...s, totalSubjects: 'Error' }));
    }

    // Leaves
    try {
      const leaves = await api.get('/api/leaves');
      const pending = leaves.filter((l) => l.status === 'PENDING').length;
      setStats((s) => ({ ...s, pendingLeaves: pending }));
    } catch {
      setStats((s) => ({ ...s, pendingLeaves: 'Error' }));
    }

    // Attendance today
    try {
      const attendance = await api.get(`/api/attendance?date=${todayStr}`);
      const present = attendance.filter((a) => a.status === 'PRESENT').length;
      const absent = attendance.filter((a) => a.status === 'ABSENT').length;
      const totalMarked = present + absent;
      setStats((s) => ({
        ...s,
        presentToday: present,
        absentToday: absent,
        presentRate:
          totalMarked > 0 ? `${Math.round((present / totalMarked) * 100)}% present rate` : 'No attendance recorded today',
      }));
    } catch {
      setStats((s) => ({ ...s, presentToday: 0, absentToday: 0, presentRate: 'Status unavailable' }));
    }

    // Timetable / today's schedule
    try {
      const timetable = await api.get('/api/timetable');
      const subs = timetable.filter((t) => t.substitute).length;
      setStats((s) => ({ ...s, substituteClasses: subs }));

      const classes = timetable
        .filter((t) => t.dayOfWeek === todayDay)
        .sort((a, b) => (a.startTime || '').localeCompare(b.startTime || ''));
      setTodayClasses(classes);
    } catch {
      setStats((s) => ({ ...s, substituteClasses: 0 }));
      setTodayClasses([]);
    }

    // Notifications
    try {
      const notifications = await api.get(`/api/notifications/user/${user?.username || 'admin'}`);
      const unread = notifications.filter((n) => !n.read).length;
      setStats((s) => ({ ...s, unreadNotifications: unread }));
      setRecentActivities(notifications.slice(0, 5));
    } catch {
      setStats((s) => ({ ...s, unreadNotifications: 0 }));
      setRecentActivities([]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [todayStr, todayDay, user]);

  useEffect(() => {
    load();
  }, [load]);

  function availabilityBadge(status) {
    if (status === 'ABSENT') return ['badge-danger', 'Absent'];
    if (status === 'LEAVE' || status === 'ON_LEAVE') return ['badge-warning', 'On Leave'];
    if (status === 'INACTIVE') return ['badge-secondary', 'Inactive'];
    return ['badge-success', 'Available'];
  }

  return (
    <>
      <div className="stats-grid">
        <StatCard label="Total Faculty" value={stats.totalFaculty} hint="Registered instructors" color="blue" />
        <StatCard label="Departments" value={stats.totalDepartments} hint="Academic programs" color="purple" />
        <StatCard label="Subjects" value={stats.totalSubjects} hint="Courses in curriculum" color="green" />
        <StatCard label="Present Today" value={stats.presentToday} hint={stats.presentRate} color="teal" />
        <StatCard label="Absent Today" value={stats.absentToday} hint="Faculty not on duty" color="red" />
        <StatCard label="Pending Leaves" value={stats.pendingLeaves} hint="Awaiting decision" color="orange" />
        <StatCard label="Substitute Classes" value={stats.substituteClasses} hint="Assigned coverages" color="blue" />
        <StatCard label="Notifications" value={stats.unreadNotifications} hint="Unread messages" color="orange" />
      </div>

      <div className="dashboard-layout" style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 24, alignItems: 'start' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          <div className="card">
            <div className="card-header">
              <h3>Today's Classes Schedule</h3>
              <button className="btn btn-secondary btn-sm" onClick={() => navigate('/timetable')}>
                Full Timetable
              </button>
            </div>
            <div className="card-body" style={{ padding: 0 }}>
              <div className="table-wrapper" style={{ border: 'none' }}>
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Time Slot</th>
                      <th>Subject</th>
                      <th>Faculty</th>
                      <th>Room</th>
                      <th>Semester / Sec</th>
                      <th>Type</th>
                    </tr>
                  </thead>
                  <tbody>
                    {todayClasses === null && (
                      <tr>
                        <td colSpan={6} style={{ textAlign: 'center', padding: 24, color: 'var(--text-muted)' }}>
                          Loading today's schedule...
                        </td>
                      </tr>
                    )}
                    {todayClasses && todayClasses.length === 0 && (
                      <tr>
                        <td colSpan={6} style={{ textAlign: 'center', padding: 24, color: 'var(--text-muted)' }}>
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                            <IconParty size={15} /> No classes scheduled for today (
                            {todayDay.charAt(0) + todayDay.slice(1).toLowerCase()})
                          </span>
                        </td>
                      </tr>
                    )}
                    {todayClasses &&
                      todayClasses.map((c) => (
                        <tr key={c.id}>
                          <td>
                            <strong>
                              {formatTime(c.startTime)} - {formatTime(c.endTime)}
                            </strong>
                          </td>
                          <td>{c.subjectName}</td>
                          <td>
                            {c.substitute ? (
                              <>
                                <span style={{ textDecoration: 'line-through', color: 'var(--text-muted)' }}>
                                  {c.facultyName}
                                </span>{' '}
                                → <strong className="badge badge-warning">{c.substituteFacultyName}</strong>
                              </>
                            ) : (
                              c.facultyName
                            )}
                          </td>
                          <td>
                            <span className="badge badge-secondary">{c.classroom}</span>
                          </td>
                          <td>
                            Sem {c.semester} - Sec {c.section || 'A'}
                          </td>
                          <td>
                            {c.substitute ? (
                              <span className="badge badge-danger">Substitute Cover</span>
                            ) : (
                              <span className="badge badge-success">Regular</span>
                            )}
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="card-header">
              <h3>Faculty Availability Status</h3>
              <button className="btn btn-secondary btn-sm" onClick={() => navigate('/faculty')}>
                Faculty Directory
              </button>
            </div>
            <div className="card-body" style={{ padding: 0 }}>
              <div className="table-wrapper" style={{ border: 'none' }}>
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Faculty Member</th>
                      <th>Department</th>
                      <th>Designation</th>
                      <th>Status Today</th>
                    </tr>
                  </thead>
                  <tbody>
                    {facultyAvailability === null && (
                      <tr>
                        <td colSpan={4} style={{ textAlign: 'center', padding: 24, color: 'var(--text-muted)' }}>
                          Loading availability...
                        </td>
                      </tr>
                    )}
                    {facultyAvailability && facultyAvailability.length === 0 && (
                      <tr>
                        <td colSpan={4} style={{ textAlign: 'center', padding: 24, color: 'var(--text-muted)' }}>
                          No faculty registered
                        </td>
                      </tr>
                    )}
                    {facultyAvailability &&
                      facultyAvailability.map((f) => {
                        const [badgeClass, label] = availabilityBadge(f.todayStatus);
                        return (
                          <tr key={f.id}>
                            <td>
                              <strong>{f.name}</strong>
                            </td>
                            <td>{f.departmentName || 'General'}</td>
                            <td>{f.designation}</td>
                            <td>
                              <span className={`badge ${badgeClass}`}>{label}</span>
                            </td>
                          </tr>
                        );
                      })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          <div className="card">
            <div className="card-header">
              <h3>Quick Actions</h3>
            </div>
            <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {isAdmin ? (
                <>
                  <button className="btn btn-primary" style={{ width: '100%', textAlign: 'left' }} onClick={() => navigate('/faculty')}>
                    <IconPlus size={15} /> Add Faculty Member
                  </button>
                  <button className="btn btn-success" style={{ width: '100%', textAlign: 'left' }} onClick={() => navigate('/attendance')}>
                    <IconClipboard size={15} /> Record Attendance
                  </button>
                  <button className="btn btn-outline" style={{ width: '100%', textAlign: 'left' }} onClick={() => navigate('/timetable')}>
                    <IconTimetable size={15} /> Add Timetable Slot
                  </button>
                </>
              ) : (
                <button className="btn btn-primary" style={{ width: '100%', textAlign: 'left' }} onClick={() => navigate('/leaves')}>
                  <IconRegister size={15} /> Apply for Leave
                </button>
              )}
              <button className="btn btn-secondary" style={{ width: '100%', textAlign: 'left' }} onClick={() => navigate('/leaves')}>
                <IconDocument size={15} /> View Leave Requests
              </button>
            </div>
          </div>

          <div className="card">
            <div className="card-header">
              <h3>Recent Activities &amp; Logs</h3>
            </div>
            <div className="card-body" style={{ padding: 0 }}>
              <div style={{ maxHeight: 300, overflowY: 'auto', padding: '12px 16px' }}>
                {recentActivities === null && (
                  <div style={{ textAlign: 'center', padding: 20, color: 'var(--text-muted)' }}>Loading activities...</div>
                )}
                {recentActivities && recentActivities.length === 0 && (
                  <div style={{ textAlign: 'center', padding: 20, color: 'var(--text-muted)' }}>No recent activity logged</div>
                )}
                {recentActivities &&
                  recentActivities.map((n) => {
                    const NotifIcon = NOTIF_ICON[n.type] || IconBell;
                    return (
                    <div
                      key={n.id}
                      style={{
                        display: 'flex',
                        gap: 12,
                        alignItems: 'start',
                        padding: '10px 0',
                        borderBottom: '1px solid var(--border-color)',
                      }}
                    >
                      <div
                        style={{
                          padding: 6,
                          borderRadius: '50%',
                          background: n.read ? 'var(--bg-hover)' : 'var(--primary-bg)',
                          color: n.read ? 'var(--text-muted)' : 'var(--primary)',
                          display: 'flex',
                        }}
                      >
                        <NotifIcon size={15} />
                      </div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <h4
                          style={{
                            fontSize: 12.5,
                            fontWeight: 600,
                            color: '#0F172A',
                            margin: 0,
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                          }}
                        >
                          {n.title}
                        </h4>
                        <p style={{ fontSize: 11.5, color: 'var(--text-secondary)', margin: '2px 0 0 0', lineHeight: 1.3 }}>
                          {n.message}
                        </p>
                        <span style={{ fontSize: 10, color: 'var(--text-muted)', display: 'block', marginTop: 4 }}>
                          {formatDateTime(n.createdAt)}
                        </span>
                      </div>
                    </div>
                    );
                  })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
