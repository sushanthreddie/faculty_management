import { useEffect, useState } from 'react';
import { api, ApiError } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { initials, formatDate } from '../utils/format';
import { IconKey } from '../components/Icons';

export default function Profile() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [faculty, setFaculty] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editForm, setEditForm] = useState(null);
  const [saving, setSaving] = useState(false);

  const [stats, setStats] = useState({ classes: '-', attendance: '-', leaves: '-' });

  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [pwSaving, setPwSaving] = useState(false);

  useEffect(() => {
    if (!user?.id) return;
    setLoading(true);
    api
      .get(`/api/faculty/user/${user.id}`)
      .then((f) => {
        setFaculty(f);
        setEditForm({
          phone: f.phone || '',
          address: f.address || '',
          qualification: f.qualification || '',
          specialization: f.specialization || '',
        });
        return f;
      })
      .then(async (f) => {
        try {
          const timetable = await api.get(`/api/timetable/faculty/${f.id}`);
          setStats((s) => ({ ...s, classes: timetable.length }));
        } catch {
          /* ignore */
        }
        try {
          const attendance = await api.get(`/api/attendance?facultyId=${f.id}`);
          const present = attendance.filter((a) => a.status === 'PRESENT').length;
          const pct = attendance.length > 0 ? Math.round((present / attendance.length) * 100) : 0;
          setStats((s) => ({ ...s, attendance: `${pct}%` }));
        } catch {
          /* ignore */
        }
        try {
          const leaves = await api.get(`/api/leaves?facultyId=${f.id}`);
          setStats((s) => ({ ...s, leaves: leaves.length }));
        } catch {
          /* ignore */
        }
      })
      .catch(() => showToast('Error', 'Failed to load profile', 'error'))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  async function saveProfile(e) {
    e.preventDefault();
    if (!faculty) return;
    setSaving(true);
    try {
      const payload = { ...faculty, ...editForm };
      const updated = await api.put(`/api/faculty/${faculty.id}`, payload);
      setFaculty(updated);
      showToast('Success', 'Profile updated successfully', 'success');
    } catch (err) {
      const message = err instanceof ApiError ? err.message : 'Failed to update profile';
      showToast('Error', message, 'error');
    } finally {
      setSaving(false);
    }
  }

  async function changePassword(e) {
    e.preventDefault();
    if (pwForm.newPassword !== pwForm.confirmPassword) {
      showToast('Error', 'New password and confirmation password do not match', 'error');
      return;
    }
    setPwSaving(true);
    try {
      await api.post('/api/auth/change-password', pwForm);
      showToast('Success', 'Password changed successfully', 'success');
      setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      const message = err instanceof ApiError ? err.message : 'Failed to change password';
      showToast('Error', message, 'error');
    } finally {
      setPwSaving(false);
    }
  }

  const displayName = faculty?.name || user?.facultyName || user?.username;

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <h2 style={{ fontSize: 20, fontWeight: 600, color: '#0F172A' }}>My Profile</h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: 13 }}>
          Manage your account details and view academic statistics
        </p>
      </div>

      <div className="profile-layout" style={{ display: 'grid', gridTemplateColumns: '300px 1fr', gap: 24 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div className="card" style={{ textAlign: 'center', padding: 24 }}>
            <div className="card-body">
              <div
                style={{
                  width: 120,
                  height: 120,
                  margin: '0 auto 16px',
                  borderRadius: '50%',
                  border: '3px solid var(--primary)',
                  background: '#F1F5F9',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 40,
                  fontWeight: 800,
                  color: 'var(--primary)',
                }}
              >
                {initials(displayName)}
              </div>
              <h3 style={{ fontSize: 18, fontWeight: 600, color: '#0F172A', marginBottom: 4 }}>{displayName || '-'}</h3>
              <span className="badge badge-info">{user?.role}</span>
            </div>
          </div>

          <div className="card" style={{ padding: 20 }}>
            <div className="card-header" style={{ marginBottom: 16 }}>
              <h4 style={{ fontSize: 14, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 8 }}>
                <IconKey size={16} /> Change Password
              </h4>
            </div>
            <div className="card-body">
              <form onSubmit={changePassword}>
                <div className="form-group" style={{ marginBottom: 12 }}>
                  <label style={{ fontSize: 11, fontWeight: 500 }}>Current Password *</label>
                  <input
                    type="password"
                    className="form-control"
                    required
                    value={pwForm.currentPassword}
                    onChange={(e) => setPwForm({ ...pwForm, currentPassword: e.target.value })}
                  />
                </div>
                <div className="form-group" style={{ marginBottom: 12 }}>
                  <label style={{ fontSize: 11, fontWeight: 500 }}>New Password *</label>
                  <input
                    type="password"
                    className="form-control"
                    required
                    value={pwForm.newPassword}
                    onChange={(e) => setPwForm({ ...pwForm, newPassword: e.target.value })}
                  />
                </div>
                <div className="form-group" style={{ marginBottom: 16 }}>
                  <label style={{ fontSize: 11, fontWeight: 500 }}>Confirm New Password *</label>
                  <input
                    type="password"
                    className="form-control"
                    required
                    value={pwForm.confirmPassword}
                    onChange={(e) => setPwForm({ ...pwForm, confirmPassword: e.target.value })}
                  />
                </div>
                <button type="submit" className="btn btn-primary btn-sm" style={{ width: '100%' }} disabled={pwSaving}>
                  {pwSaving ? 'Updating...' : 'Update Password'}
                </button>
              </form>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-header">
                <span className="stat-label">Scheduled Classes</span>
              </div>
              <div className="stat-value">{stats.classes}</div>
              <div className="stat-change">Total weekly slots</div>
            </div>
            <div className="stat-card">
              <div className="stat-header">
                <span className="stat-label">Attendance</span>
              </div>
              <div className="stat-value">{stats.attendance}</div>
              <div className="stat-change">Overall attendance rate</div>
            </div>
            <div className="stat-card">
              <div className="stat-header">
                <span className="stat-label">Leave Requests</span>
              </div>
              <div className="stat-value">{stats.leaves}</div>
              <div className="stat-change">All-time submissions</div>
            </div>
          </div>

          <div className="card" style={{ padding: 20 }}>
            <div className="card-header" style={{ marginBottom: 16 }}>
              <h4 style={{ fontSize: 14, fontWeight: 600 }}>Account &amp; Academic Details</h4>
            </div>
            <div className="card-body">
              {loading && <p style={{ color: 'var(--text-muted)' }}>Loading profile...</p>}
              {!loading && faculty && (
                <form onSubmit={saveProfile}>
                  <div className="form-row">
                    <div className="form-group">
                      <label>Faculty ID</label>
                      <input className="form-control" value={faculty.facultyId || ''} disabled />
                    </div>
                    <div className="form-group">
                      <label>Email</label>
                      <input className="form-control" value={faculty.email || ''} disabled />
                    </div>
                  </div>
                  <div className="form-row">
                    <div className="form-group">
                      <label>Department</label>
                      <input className="form-control" value={faculty.departmentName || '-'} disabled />
                    </div>
                    <div className="form-group">
                      <label>Designation</label>
                      <input className="form-control" value={faculty.designation || '-'} disabled />
                    </div>
                  </div>
                  <div className="form-row">
                    <div className="form-group">
                      <label>Joining Date</label>
                      <input className="form-control" value={formatDate(faculty.joiningDate)} disabled />
                    </div>
                    <div className="form-group">
                      <label>Phone Number *</label>
                      <input
                        className="form-control"
                        required
                        value={editForm.phone}
                        onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
                      />
                    </div>
                  </div>
                  <div className="form-row">
                    <div className="form-group">
                      <label>Qualification</label>
                      <input
                        className="form-control"
                        value={editForm.qualification}
                        onChange={(e) => setEditForm({ ...editForm, qualification: e.target.value })}
                      />
                    </div>
                    <div className="form-group">
                      <label>Specialization</label>
                      <input
                        className="form-control"
                        value={editForm.specialization}
                        onChange={(e) => setEditForm({ ...editForm, specialization: e.target.value })}
                      />
                    </div>
                  </div>
                  <div className="form-group">
                    <label>Campus Address / Room</label>
                    <input
                      className="form-control"
                      value={editForm.address}
                      onChange={(e) => setEditForm({ ...editForm, address: e.target.value })}
                    />
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 16 }}>
                    <button type="submit" className="btn btn-primary" disabled={saving}>
                      {saving ? 'Saving...' : 'Save Changes'}
                    </button>
                  </div>
                </form>
              )}
              {!loading && !faculty && (
                <p style={{ color: 'var(--text-muted)' }}>
                  No linked faculty profile found for this account.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
