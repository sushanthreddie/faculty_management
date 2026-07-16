import { useEffect, useState, useCallback } from 'react';
import { api, ApiError } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import Modal from '../components/Modal';
import { formatDate, getStatusBadge } from '../utils/format';

function defaultDates() {
  const today = new Date();
  const later = new Date(today);
  later.setDate(today.getDate() + 3);
  return {
    startDate: today.toISOString().split('T')[0],
    endDate: later.toISOString().split('T')[0],
  };
}

export default function Leaves() {
  const { user, isAdmin } = useAuth();
  const { showToast } = useToast();
  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(true);
  const [faculty, setFaculty] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [facultyFilter, setFacultyFilter] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ facultyId: '', reason: '', ...defaultDates() });

  const currentFaculty = faculty.find((f) => f.userId === user?.id);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (statusFilter) params.append('status', statusFilter);
      if (isAdmin) {
        if (facultyFilter) params.append('facultyId', facultyFilter);
      } else if (currentFaculty) {
        params.append('facultyId', currentFaculty.id);
      } else {
        params.append('facultyId', '-999');
      }
      const query = params.toString();
      const data = await api.get(`/api/leaves${query ? `?${query}` : ''}`);
      setLeaves(data);
    } catch {
      showToast('Error', 'Failed to load leave requests', 'error');
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [statusFilter, facultyFilter, isAdmin, currentFaculty?.id]);

  useEffect(() => {
    api.get('/api/faculty').then(setFaculty).catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  function openApply() {
    setForm({ facultyId: currentFaculty?.id || '', reason: '', ...defaultDates() });
    setModalOpen(true);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const facultyId = isAdmin ? Number(form.facultyId) : currentFaculty?.id;
    if (!facultyId) {
      showToast('Error', 'Faculty record context not resolved', 'error');
      return;
    }
    setSaving(true);
    try {
      await api.post('/api/leaves', {
        facultyId,
        startDate: form.startDate,
        endDate: form.endDate,
        reason: form.reason.trim(),
      });
      showToast('Success', 'Leave request submitted successfully', 'success');
      setModalOpen(false);
      load();
    } catch (err) {
      const message = err instanceof ApiError ? err.message : 'Failed to apply for leave';
      showToast('Error', message, 'error');
    } finally {
      setSaving(false);
    }
  }

  async function handleApprove(id) {
    if (!window.confirm('Approve this leave request? This will make the faculty unavailable and trigger substitute assignments.')) return;
    try {
      await api.put(`/api/leaves/${id}/approve?adminId=${user.id}`, {});
      showToast('Success', 'Leave request approved successfully!', 'success');
      load();
    } catch (err) {
      const message = err instanceof ApiError ? err.message : 'Failed to approve';
      showToast('Error', message, 'error');
    }
  }

  async function handleReject(id) {
    if (!window.confirm('Reject this leave request?')) return;
    try {
      await api.put(`/api/leaves/${id}/reject?adminId=${user.id}`, {});
      showToast('Success', 'Leave request rejected', 'success');
      load();
    } catch (err) {
      const message = err instanceof ApiError ? err.message : 'Failed to reject';
      showToast('Error', message, 'error');
    }
  }

  async function handleCancel(id) {
    if (!window.confirm('Cancel this leave request?')) return;
    try {
      await api.put(`/api/leaves/${id}/cancel`, {});
      showToast('Success', 'Leave request cancelled', 'success');
      load();
    } catch (err) {
      const message = err instanceof ApiError ? err.message : 'Failed to cancel leave';
      showToast('Error', message, 'error');
    }
  }

  return (
    <>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24, flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h2 style={{ fontSize: 20, fontWeight: 600, color: '#0F172A' }}>Leave Management</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: 13 }}>
            {isAdmin ? 'Review and manage faculty leave requests and status logs' : 'Submit leave requests and track review status'}
          </p>
        </div>
        <button className="btn btn-primary btn-sm" onClick={openApply}>
          + Apply Leave
        </button>
      </div>

      <div style={{ display: 'flex', gap: 12, marginBottom: 20, flexWrap: 'wrap' }}>
        <select className="form-control" style={{ flex: 1, maxWidth: 200, minWidth: 120 }} value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="">All Statuses</option>
          <option value="PENDING">Pending</option>
          <option value="APPROVED">Approved</option>
          <option value="REJECTED">Rejected</option>
        </select>
        {isAdmin && (
          <select className="form-control" style={{ flex: 1, maxWidth: 240, minWidth: 150 }} value={facultyFilter} onChange={(e) => setFacultyFilter(e.target.value)}>
            <option value="">All Faculty</option>
            {faculty.map((f) => (
              <option key={f.id} value={f.id}>
                {f.name}
              </option>
            ))}
          </select>
        )}
      </div>

      <div className="card">
        <div className="card-body" style={{ padding: 0 }}>
          <div className="table-wrapper" style={{ border: 'none' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Faculty Member</th>
                  <th>Start Date</th>
                  <th>End Date</th>
                  <th>Reason</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading && (
                  <tr>
                    <td colSpan={6} style={{ textAlign: 'center', padding: 24, color: 'var(--text-muted)' }}>
                      Loading leave requests...
                    </td>
                  </tr>
                )}
                {!loading && leaves.length === 0 && (
                  <tr>
                    <td colSpan={6}>
                      <div className="empty-state">
                        <h3>No leave requests found</h3>
                        <p>{isAdmin ? 'No pending leave requests to review' : 'Submit a leave request using the Apply Leave button'}</p>
                      </div>
                    </td>
                  </tr>
                )}
                {!loading &&
                  leaves.map((l) => (
                    <tr key={l.id}>
                      <td>
                        <div style={{ fontWeight: 600, color: '#0F172A' }}>{l.facultyName || 'Staff'}</div>
                      </td>
                      <td>
                        <strong>{formatDate(l.startDate)}</strong>
                      </td>
                      <td>
                        <strong>{formatDate(l.endDate)}</strong>
                      </td>
                      <td>{l.reason || '-'}</td>
                      <td>
                        <span className={`badge ${getStatusBadge(l.status)}`}>{l.status || 'PENDING'}</span>
                      </td>
                      <td>
                        {isAdmin ? (
                          l.status === 'PENDING' ? (
                            <div style={{ display: 'flex', gap: 4 }}>
                              <button className="btn btn-success btn-xs" onClick={() => handleApprove(l.id)}>
                                Approve
                              </button>
                              <button className="btn btn-danger btn-xs" onClick={() => handleReject(l.id)}>
                                Reject
                              </button>
                            </div>
                          ) : (
                            <span style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 500 }}>Reviewed</span>
                          )
                        ) : l.status === 'PENDING' ? (
                          <button className="btn btn-secondary btn-xs" onClick={() => handleCancel(l.id)}>
                            Cancel
                          </button>
                        ) : (
                          <span style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 500 }}>-</span>
                        )}
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <Modal title="Submit Leave Request" isOpen={modalOpen} onClose={() => setModalOpen(false)}>
        <form onSubmit={handleSubmit}>
          {isAdmin && (
            <div className="form-group">
              <label>Select Faculty *</label>
              <select className="form-control" required value={form.facultyId} onChange={(e) => setForm({ ...form, facultyId: e.target.value })}>
                <option value="">Select Faculty Member</option>
                {faculty.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.name}
                  </option>
                ))}
              </select>
            </div>
          )}
          <div className="form-row">
            <div className="form-group">
              <label>Start Date *</label>
              <input type="date" className="form-control" required value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} />
            </div>
            <div className="form-group">
              <label>End Date *</label>
              <input type="date" className="form-control" required value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} />
            </div>
          </div>
          <div className="form-group">
            <label>Reason *</label>
            <textarea
              className="form-control"
              rows={3}
              required
              value={form.reason}
              onChange={(e) => setForm({ ...form, reason: e.target.value })}
              placeholder="State reason for leave request"
            />
          </div>
          <div style={{ display: 'flex', gap: 8, marginTop: 20, justifyContent: 'flex-end' }}>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Submitting...' : 'Apply Leave'}
            </button>
            <button type="button" className="btn btn-secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </button>
          </div>
        </form>
      </Modal>
    </>
  );
}
