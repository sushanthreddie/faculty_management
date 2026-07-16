import { useEffect, useState } from 'react';
import { api, ApiError } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import Modal from '../components/Modal';
import { initials } from '../utils/format';
import { IconSearch, IconPlus } from '../components/Icons';

const EMPTY_FORM = {
  name: '',
  email: '',
  phone: '',
  designation: '',
  qualification: '',
  experience: '',
  specialization: '',
  status: 'ACTIVE',
  address: '',
  departmentId: '',
};

export default function Faculty() {
  const { isAdmin } = useAuth();
  const { showToast } = useToast();
  const [faculty, setFaculty] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  async function loadFaculty() {
    setLoading(true);
    try {
      const data = await api.get('/api/faculty');
      setFaculty(data);
    } catch (err) {
      showToast('Error', 'Failed to load faculty', 'error');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadFaculty();
    api.get('/api/departments').then(setDepartments).catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function openAdd() {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  }

  function openEdit(f) {
    setEditingId(f.id);
    setForm({
      name: f.name || '',
      email: f.email || '',
      phone: f.phone || '',
      designation: f.designation || '',
      qualification: f.qualification || '',
      experience: f.experience || '',
      specialization: f.specialization || '',
      status: f.status || 'ACTIVE',
      address: f.address || '',
      departmentId: f.departmentId || '',
    });
    setModalOpen(true);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { ...form, departmentId: Number(form.departmentId) };
      if (editingId) {
        await api.put(`/api/faculty/${editingId}`, payload);
        showToast('Success', 'Faculty profile updated', 'success');
      } else {
        await api.post('/api/faculty', payload);
        showToast('Success', 'Faculty profile registered successfully', 'success');
      }
      setModalOpen(false);
      loadFaculty();
    } catch (err) {
      const message = err instanceof ApiError ? err.message : 'Failed to save faculty record';
      showToast('Error', message, 'error');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id) {
    if (!window.confirm('Are you sure you want to delete this faculty profile? This will also remove their scheduled timetable slots.')) return;
    try {
      await api.del(`/api/faculty/${id}`);
      showToast('Success', 'Faculty profile deleted successfully', 'success');
      loadFaculty();
    } catch (err) {
      const message = err instanceof ApiError ? err.message : 'Failed to delete faculty member';
      showToast('Error', message, 'error');
    }
  }

  function statusBadge(status) {
    if (status === 'ABSENT') return ['badge-danger', 'Absent'];
    if (status === 'ON_LEAVE' || status === 'LEAVE') return ['badge-warning', 'On Leave'];
    if (status === 'INACTIVE') return ['badge-secondary', 'Inactive'];
    return ['badge-success', 'Active'];
  }

  const filtered = faculty.filter((f) => (f.name || '').toLowerCase().includes(search.toLowerCase()));

  return (
    <>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24, flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h2 style={{ fontSize: 20, fontWeight: 600, color: '#0F172A' }}>Faculty Members</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: 13 }}>
            Manage academic instructors profiles, qualifications, and department allocations
          </p>
        </div>
        {isAdmin && (
          <button className="btn btn-primary btn-sm" onClick={openAdd}>
            <IconPlus size={14} /> Add Faculty
          </button>
        )}
      </div>

      <div style={{ marginBottom: 20 }}>
        <div className="search-wrapper" style={{ maxWidth: 400, padding: '8px 14px' }}>
          <IconSearch />
          <input
            type="text"
            className="search-input"
            placeholder="Search faculty by name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="card">
        <div className="card-body" style={{ padding: 0 }}>
          <div className="table-wrapper" style={{ border: 'none' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Department</th>
                  <th>Designation</th>
                  <th>Status</th>
                  {isAdmin && <th>Actions</th>}
                </tr>
              </thead>
              <tbody>
                {loading && (
                  <tr>
                    <td colSpan={isAdmin ? 7 : 6} style={{ textAlign: 'center', padding: 24, color: 'var(--text-muted)' }}>
                      Loading faculty members...
                    </td>
                  </tr>
                )}
                {!loading && filtered.length === 0 && (
                  <tr>
                    <td colSpan={isAdmin ? 7 : 6}>
                      <div className="empty-state">
                        <h3>No faculty members found</h3>
                        <p>Try a different search, or register a new faculty member</p>
                      </div>
                    </td>
                  </tr>
                )}
                {!loading &&
                  filtered.map((f) => {
                    const [badgeClass, label] = statusBadge(f.status);
                    return (
                      <tr key={f.id}>
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                            <div className="user-avatar" style={{ width: 28, height: 28, fontSize: 11 }}>
                              {initials(f.name)}
                            </div>
                            <strong>{f.name}</strong>
                          </div>
                        </td>
                        <td>{f.email}</td>
                        <td>{f.phone}</td>
                        <td>{f.departmentName || '-'}</td>
                        <td>{f.designation || '-'}</td>
                        <td>
                          <span className={`badge ${badgeClass}`}>{label}</span>
                        </td>
                        {isAdmin && (
                          <td>
                            <div style={{ display: 'flex', gap: 4 }}>
                              <button className="btn btn-secondary btn-xs" onClick={() => openEdit(f)}>
                                Edit
                              </button>
                              <button className="btn btn-danger btn-xs" onClick={() => handleDelete(f.id)}>
                                Delete
                              </button>
                            </div>
                          </td>
                        )}
                      </tr>
                    );
                  })}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <Modal title={editingId ? 'Edit Faculty Profile' : 'Add Faculty Profile'} isOpen={modalOpen} onClose={() => setModalOpen(false)}>
        <form onSubmit={handleSubmit}>
          <div className="form-row">
            <div className="form-group">
              <label>Full Name *</label>
              <input
                className="form-control"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Dr. Alan Turing"
              />
            </div>
            <div className="form-group">
              <label>Email Address *</label>
              <input
                type="email"
                className="form-control"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="alan.turing@college.com"
              />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Phone Number *</label>
              <input
                className="form-control"
                required
                pattern="^[0-9]{10}$"
                title="Phone number must be exactly 10 digits"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="10-digit number"
              />
            </div>
            <div className="form-group">
              <label>Designation *</label>
              <select
                className="form-control"
                required
                value={form.designation}
                onChange={(e) => setForm({ ...form, designation: e.target.value })}
              >
                <option value="">Select Designation</option>
                <option value="Professor">Professor</option>
                <option value="Associate Professor">Associate Professor</option>
                <option value="Assistant Professor">Assistant Professor</option>
              </select>
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Qualification</label>
              <input
                className="form-control"
                value={form.qualification}
                onChange={(e) => setForm({ ...form, qualification: e.target.value })}
                placeholder="e.g. Ph.D., M.Tech"
              />
            </div>
            <div className="form-group">
              <label>Experience</label>
              <input
                className="form-control"
                value={form.experience}
                onChange={(e) => setForm({ ...form, experience: e.target.value })}
                placeholder="e.g. 12 Years"
              />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Specialization</label>
              <input
                className="form-control"
                value={form.specialization}
                onChange={(e) => setForm({ ...form, specialization: e.target.value })}
                placeholder="e.g. Machine Learning, Networks"
              />
            </div>
            <div className="form-group">
              <label>Status</label>
              <select className="form-control" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                <option value="ACTIVE">Active</option>
                <option value="ON_LEAVE">On Leave</option>
                <option value="INACTIVE">Inactive</option>
              </select>
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Department *</label>
              <select
                className="form-control"
                required
                value={form.departmentId}
                onChange={(e) => setForm({ ...form, departmentId: e.target.value })}
              >
                <option value="">Select Department</option>
                {departments.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>Campus Address / Room</label>
              <input
                className="form-control"
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                placeholder="Staff Quarters, Room 402"
              />
            </div>
          </div>
          <div style={{ display: 'flex', gap: 8, marginTop: 20, justifyContent: 'flex-end' }}>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving...' : editingId ? 'Save Changes' : 'Save Faculty'}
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
