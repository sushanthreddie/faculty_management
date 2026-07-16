import { useEffect, useState } from 'react';
import { api, ApiError } from '../api/client';
import { useToast } from '../context/ToastContext';
import Modal from '../components/Modal';

const EMPTY_FORM = {
  code: '',
  name: '',
  description: '',
  departmentId: '',
  facultyId: '',
  credits: '',
  semester: '',
};

const PAGE_SIZE = 10;

export default function Subjects() {
  const { showToast } = useToast();
  const [subjects, setSubjects] = useState([]);
  const [totalPages, setTotalPages] = useState(0);
  const [page, setPage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [departments, setDepartments] = useState([]);
  const [faculty, setFaculty] = useState([]);
  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  async function load(p = page) {
    setLoading(true);
    try {
      const data = await api.get(`/api/subjects?page=${p}&size=${PAGE_SIZE}`);
      setSubjects(data.content || []);
      setTotalPages(data.totalPages ?? 1);
    } catch {
      showToast('Error', 'Failed to load subjects', 'error');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load(0);
    api.get('/api/departments').then(setDepartments).catch(() => {});
    api.get('/api/faculty').then(setFaculty).catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    load(page);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page]);

  function openAdd() {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  }

  function openEdit(s) {
    setEditingId(s.id);
    setForm({
      code: s.code || '',
      name: s.name || '',
      description: s.description || '',
      departmentId: s.departmentId || '',
      facultyId: s.facultyId || '',
      credits: s.credits ?? '',
      semester: s.semester ?? '',
    });
    setModalOpen(true);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...form,
        departmentId: Number(form.departmentId),
        facultyId: form.facultyId ? Number(form.facultyId) : null,
        credits: Number(form.credits),
        semester: Number(form.semester),
      };
      if (editingId) {
        await api.put(`/api/subjects/${editingId}`, payload);
      } else {
        await api.post('/api/subjects', payload);
      }
      showToast('Success', `Subject ${editingId ? 'updated' : 'added'} successfully`, 'success');
      setModalOpen(false);
      load(page);
    } catch (err) {
      const message = err instanceof ApiError ? err.message : 'Failed to save subject record';
      showToast('Error', message, 'error');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id) {
    if (!window.confirm('Are you sure you want to delete this subject?')) return;
    try {
      await api.del(`/api/subjects/${id}`);
      showToast('Success', 'Subject deleted successfully', 'success');
      load(page);
    } catch (err) {
      const message = err instanceof ApiError ? err.message : 'Failed to delete subject';
      showToast('Error', message, 'error');
    }
  }

  const filtered = subjects.filter((s) => {
    const matchesSearch =
      !search ||
      s.code.toLowerCase().includes(search.toLowerCase()) ||
      s.name.toLowerCase().includes(search.toLowerCase());
    const matchesDept = !deptFilter || String(s.departmentId) === String(deptFilter);
    return matchesSearch && matchesDept;
  });

  return (
    <>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24, flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h2 style={{ fontSize: 20, fontWeight: 600, color: '#0F172A' }}>Subjects</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: 13 }}>
            Manage course curricula, semesters, credit weights and assigned faculty
          </p>
        </div>
        <button className="btn btn-primary btn-sm" onClick={openAdd}>
          + Add Subject
        </button>
      </div>

      <div style={{ display: 'flex', gap: 12, marginBottom: 20, flexWrap: 'wrap' }}>
        <input
          type="text"
          className="form-control"
          style={{ flex: 1, maxWidth: 300, minWidth: 200 }}
          placeholder="Search subjects by code or name..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select
          className="form-control"
          style={{ flex: 1, maxWidth: 240, minWidth: 150 }}
          value={deptFilter}
          onChange={(e) => setDeptFilter(e.target.value)}
        >
          <option value="">All Departments</option>
          {departments.map((d) => (
            <option key={d.id} value={d.id}>
              {d.name}
            </option>
          ))}
        </select>
      </div>

      <div className="card">
        <div className="card-body" style={{ padding: 0 }}>
          <div className="table-wrapper" style={{ border: 'none' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Code</th>
                  <th>Subject Name</th>
                  <th>Department</th>
                  <th>Credits</th>
                  <th>Semester</th>
                  <th>Regular Faculty</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading && (
                  <tr>
                    <td colSpan={7} style={{ textAlign: 'center', padding: 24, color: 'var(--text-muted)' }}>
                      Loading subjects...
                    </td>
                  </tr>
                )}
                {!loading && filtered.length === 0 && (
                  <tr>
                    <td colSpan={7}>
                      <div className="empty-state">
                        <h3>No subjects found</h3>
                        <p>Try adjusting your filters, or add a new subject</p>
                      </div>
                    </td>
                  </tr>
                )}
                {!loading &&
                  filtered.map((s) => (
                    <tr key={s.id}>
                      <td>
                        <span className="badge badge-secondary">{s.code}</span>
                      </td>
                      <td>
                        <strong>{s.name}</strong>
                      </td>
                      <td>{s.departmentName || '-'}</td>
                      <td>{s.credits}</td>
                      <td>{s.semester}</td>
                      <td>{s.facultyName || 'Unassigned'}</td>
                      <td>
                        <div style={{ display: 'flex', gap: 4 }}>
                          <button className="btn btn-secondary btn-xs" onClick={() => openEdit(s)}>
                            Edit
                          </button>
                          <button className="btn btn-danger btn-xs" onClick={() => handleDelete(s.id)}>
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
          {totalPages > 1 && (
            <div className="pagination" style={{ padding: '12px 16px', display: 'flex', gap: 6 }}>
              <button disabled={page === 0} onClick={() => setPage((p) => p - 1)}>
                ←
              </button>
              {Array.from({ length: totalPages }).map((_, i) => (
                <button key={i} className={i === page ? 'active' : ''} onClick={() => setPage(i)}>
                  {i + 1}
                </button>
              ))}
              <button disabled={page >= totalPages - 1} onClick={() => setPage((p) => p + 1)}>
                →
              </button>
            </div>
          )}
        </div>
      </div>

      <Modal title={editingId ? 'Edit Subject Details' : 'Add Subject Details'} isOpen={modalOpen} onClose={() => setModalOpen(false)}>
        <form onSubmit={handleSubmit}>
          <div className="form-row">
            <div className="form-group">
              <label>Subject Code *</label>
              <input
                className="form-control"
                required
                value={form.code}
                onChange={(e) => setForm({ ...form, code: e.target.value })}
                placeholder="e.g. CSE-302"
              />
            </div>
            <div className="form-group">
              <label>Subject Name *</label>
              <input
                className="form-control"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g. Operating Systems"
              />
            </div>
          </div>
          <div className="form-group">
            <label>Description</label>
            <textarea
              className="form-control"
              rows={2}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Brief details about the subject curriculum"
            />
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
              <label>Regular Instructor</label>
              <select
                className="form-control"
                value={form.facultyId}
                onChange={(e) => setForm({ ...form, facultyId: e.target.value })}
              >
                <option value="">Select Faculty</option>
                {faculty.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Credits *</label>
              <input
                type="number"
                min={1}
                max={6}
                className="form-control"
                required
                value={form.credits}
                onChange={(e) => setForm({ ...form, credits: e.target.value })}
                placeholder="3"
              />
            </div>
            <div className="form-group">
              <label>Semester *</label>
              <input
                type="number"
                min={1}
                max={8}
                className="form-control"
                required
                value={form.semester}
                onChange={(e) => setForm({ ...form, semester: e.target.value })}
                placeholder="5"
              />
            </div>
          </div>
          <div style={{ display: 'flex', gap: 8, marginTop: 20, justifyContent: 'flex-end' }}>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving...' : editingId ? 'Save Changes' : 'Save Subject'}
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
