import { useEffect, useState } from 'react';
import { api, ApiError } from '../api/client';
import { useToast } from '../context/ToastContext';
import Modal from '../components/Modal';

const EMPTY_FORM = { name: '', description: '' };

export default function Departments() {
  const { showToast } = useToast();
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  async function load() {
    setLoading(true);
    try {
      const data = await api.get('/api/departments');
      setDepartments(data);
    } catch {
      showToast('Error', 'Failed to load departments', 'error');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function openAdd() {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  }

  function openEdit(d) {
    setEditingId(d.id);
    setForm({ name: d.name || '', description: d.description || '' });
    setModalOpen(true);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    try {
      if (editingId) {
        await api.put(`/api/departments/${editingId}`, form);
        showToast('Success', 'Department updated successfully', 'success');
      } else {
        await api.post('/api/departments', form);
        showToast('Success', 'Department created successfully', 'success');
      }
      setModalOpen(false);
      load();
    } catch (err) {
      const message = err instanceof ApiError ? err.message : 'Failed to save department';
      showToast('Error', message, 'error');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id) {
    if (!window.confirm('Delete this department? Faculty and subjects linked to it may be affected.')) return;
    try {
      await api.del(`/api/departments/${id}`);
      showToast('Success', 'Department deleted', 'success');
      load();
    } catch (err) {
      const message = err instanceof ApiError ? err.message : 'Failed to delete department';
      showToast('Error', message, 'error');
    }
  }

  return (
    <>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24, flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h2 style={{ fontSize: 20, fontWeight: 600, color: '#0F172A' }}>Departments</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: 13 }}>Manage academic departments and programs</p>
        </div>
        <button className="btn btn-primary btn-sm" onClick={openAdd}>
          + Add Department
        </button>
      </div>

      <div className="card">
        <div className="card-body" style={{ padding: 0 }}>
          <div className="table-wrapper" style={{ border: 'none' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Description</th>
                  <th>Faculty Count</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading && (
                  <tr>
                    <td colSpan={4} style={{ textAlign: 'center', padding: 24, color: 'var(--text-muted)' }}>
                      Loading departments...
                    </td>
                  </tr>
                )}
                {!loading && departments.length === 0 && (
                  <tr>
                    <td colSpan={4}>
                      <div className="empty-state">
                        <h3>No departments yet</h3>
                        <p>Create your first academic department</p>
                      </div>
                    </td>
                  </tr>
                )}
                {!loading &&
                  departments.map((d) => (
                    <tr key={d.id}>
                      <td>
                        <strong>{d.name}</strong>
                      </td>
                      <td>{d.description || '-'}</td>
                      <td>
                        <span className="badge badge-info">{d.facultyCount ?? 0}</span>
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: 4 }}>
                          <button className="btn btn-secondary btn-xs" onClick={() => openEdit(d)}>
                            Edit
                          </button>
                          <button className="btn btn-danger btn-xs" onClick={() => handleDelete(d.id)}>
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <Modal title={editingId ? 'Edit Department' : 'Add Department'} isOpen={modalOpen} onClose={() => setModalOpen(false)}>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Department Name *</label>
            <input
              className="form-control"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g. Computer Science"
            />
          </div>
          <div className="form-group">
            <label>Description</label>
            <textarea
              className="form-control"
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Brief description of the department"
            />
          </div>
          <div style={{ display: 'flex', gap: 8, marginTop: 20, justifyContent: 'flex-end' }}>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving...' : editingId ? 'Save Changes' : 'Save Department'}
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
