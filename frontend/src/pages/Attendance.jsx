import { useEffect, useState } from 'react';
import { api, ApiError } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import Modal from '../components/Modal';
import { formatDate, getStatusBadge } from '../utils/format';

const EMPTY_FORM = {
  facultyId: '',
  subjectId: '',
  date: new Date().toISOString().split('T')[0],
  status: '',
};

export default function Attendance() {
  const { isAdmin } = useAuth();
  const { showToast } = useToast();
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [faculty, setFaculty] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [dateFilter, setDateFilter] = useState(new Date().toISOString().split('T')[0]);
  const [facultyFilter, setFacultyFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  async function load() {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (dateFilter) params.append('date', dateFilter);
      if (facultyFilter) params.append('facultyId', facultyFilter);
      if (statusFilter) params.append('status', statusFilter);
      const query = params.toString();
      const data = await api.get(`/api/attendance${query ? `?${query}` : ''}`);
      setRecords(data);
    } catch {
      showToast('Error', 'Failed to load attendance logs', 'error');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    api.get('/api/faculty').then(setFaculty).catch(() => {});
    api
      .get('/api/subjects?page=0&size=1000')
      .then((d) => setSubjects(d.content || []))
      .catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dateFilter, facultyFilter, statusFilter]);

  function openMark() {
    setForm({ ...EMPTY_FORM, date: new Date().toISOString().split('T')[0] });
    setModalOpen(true);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post('/api/attendance', {
        facultyId: Number(form.facultyId),
        subjectId: Number(form.subjectId),
        date: form.date,
        status: form.status,
      });
      showToast('Success', 'Attendance log saved successfully', 'success');
      setModalOpen(false);
      load();
    } catch (err) {
      const message = err instanceof ApiError ? err.message : 'Failed to record attendance';
      showToast('Error', message, 'error');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id) {
    if (!window.confirm('Are you sure you want to delete this attendance log?')) return;
    try {
      await api.del(`/api/attendance/${id}`);
      showToast('Success', 'Attendance log deleted', 'success');
      load();
    } catch (err) {
      const message = err instanceof ApiError ? err.message : 'Failed to delete attendance record';
      showToast('Error', message, 'error');
    }
  }

  return (
    <>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24, flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h2 style={{ fontSize: 20, fontWeight: 600, color: '#0F172A' }}>Attendance Logs</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: 13 }}>
            {isAdmin ? 'Record faculty attendance logs and track daily availability' : 'View your attendance logs and availability history'}
          </p>
        </div>
        {isAdmin && (
          <button className="btn btn-primary btn-sm" onClick={openMark}>
            + Mark Attendance
          </button>
        )}
      </div>

      <div style={{ display: 'flex', gap: 12, marginBottom: 20, flexWrap: 'wrap' }}>
        <input
          type="date"
          className="form-control"
          style={{ flex: 1, maxWidth: 200, minWidth: 120 }}
          value={dateFilter}
          onChange={(e) => setDateFilter(e.target.value)}
        />
        <select className="form-control" style={{ flex: 1, maxWidth: 220, minWidth: 150 }} value={facultyFilter} onChange={(e) => setFacultyFilter(e.target.value)}>
          <option value="">All Faculty</option>
          {faculty.map((f) => (
            <option key={f.id} value={f.id}>
              {f.name}
            </option>
          ))}
        </select>
        <select className="form-control" style={{ flex: 1, maxWidth: 180, minWidth: 120 }} value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="">All Statuses</option>
          <option value="PRESENT">Present</option>
          <option value="ABSENT">Absent</option>
          <option value="LEAVE">Leave</option>
        </select>
      </div>

      <div className="card">
        <div className="card-body" style={{ padding: 0 }}>
          <div className="table-wrapper" style={{ border: 'none' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Faculty Member</th>
                  <th>Subject Track</th>
                  <th>Status</th>
                  <th>Recorded By</th>
                  {isAdmin && <th>Actions</th>}
                </tr>
              </thead>
              <tbody>
                {loading && (
                  <tr>
                    <td colSpan={isAdmin ? 6 : 5} style={{ textAlign: 'center', padding: 24, color: 'var(--text-muted)' }}>
                      Loading attendance logs...
                    </td>
                  </tr>
                )}
                {!loading && records.length === 0 && (
                  <tr>
                    <td colSpan={isAdmin ? 6 : 5}>
                      <div className="empty-state">
                        <h3>No attendance logs found</h3>
                        <p>{isAdmin ? "Record today's attendance for staff" : 'No records exist for the selected filters'}</p>
                      </div>
                    </td>
                  </tr>
                )}
                {!loading &&
                  records.map((a) => (
                    <tr key={a.id}>
                      <td>
                        <strong>{formatDate(a.date)}</strong>
                      </td>
                      <td>
                        <strong>{a.facultyName || '-'}</strong>
                      </td>
                      <td>{a.subjectName || '-'}</td>
                      <td>
                        <span className={`badge ${getStatusBadge(a.status)}`}>{a.status || '-'}</span>
                      </td>
                      <td>
                        <span style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 500 }}>{a.markedBy || '-'}</span>
                      </td>
                      {isAdmin && (
                        <td>
                          <button className="btn btn-danger btn-xs" onClick={() => handleDelete(a.id)}>
                            Delete
                          </button>
                        </td>
                      )}
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <Modal title="Mark Faculty Attendance" isOpen={modalOpen} onClose={() => setModalOpen(false)}>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Faculty Member *</label>
            <select className="form-control" required value={form.facultyId} onChange={(e) => setForm({ ...form, facultyId: e.target.value })}>
              <option value="">Select Faculty</option>
              {faculty.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.name}
                </option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label>Subject *</label>
            <select className="form-control" required value={form.subjectId} onChange={(e) => setForm({ ...form, subjectId: e.target.value })}>
              <option value="">Select Subject</option>
              {subjects.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.code} - {s.name}
                </option>
              ))}
            </select>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Log Date *</label>
              <input type="date" className="form-control" required value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
            </div>
            <div className="form-group">
              <label>Duty Status *</label>
              <select className="form-control" required value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                <option value="">Select Status</option>
                <option value="PRESENT">Present</option>
                <option value="ABSENT">Absent</option>
                <option value="LEAVE">Leave</option>
              </select>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 8, marginTop: 20, justifyContent: 'flex-end' }}>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving...' : 'Save Log'}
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
