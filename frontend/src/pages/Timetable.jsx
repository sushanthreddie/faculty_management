import { useEffect, useState } from 'react';
import { api, ApiError } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import Modal from '../components/Modal';
import { formatTime } from '../utils/format';

const DAYS = ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'];

const SLOTS = [
  { label: '09:10 AM - 10:10 AM', start: '09:10', end: '10:10' },
  { label: '10:10 AM - 11:10 AM', start: '10:10', end: '11:10' },
  { type: 'break', label: 'SHORT BREAK', text: 'SHORT BREAK', timeLabel: '11:10 AM - 11:20 AM' },
  { label: '11:20 AM - 12:20 PM', start: '11:20', end: '12:20' },
  { type: 'break', label: 'LUNCH BREAK', text: 'LUNCH BREAK', timeLabel: '12:20 PM - 01:10 PM' },
  { label: '01:10 PM - 02:10 PM', start: '13:10', end: '14:10' },
  { label: '02:10 PM - 03:00 PM', start: '14:10', end: '15:00' },
  { label: '03:00 PM - 03:50 PM', start: '15:00', end: '15:50' },
];

const EMPTY_FORM = {
  subjectId: '',
  facultyId: '',
  departmentId: '',
  dayOfWeek: '',
  startTime: '',
  endTime: '',
  classroom: '',
  semester: '',
  section: '',
};

export default function Timetable() {
  const { isAdmin } = useAuth();
  const { showToast } = useToast();
  const [timetable, setTimetable] = useState([]);
  const [loading, setLoading] = useState(true);
  const [faculty, setFaculty] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [facultyFilter, setFacultyFilter] = useState('');
  const [deptFilter, setDeptFilter] = useState('');
  const [dayFilter, setDayFilter] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [viewMode, setViewMode] = useState('grid');

  async function loadTimetable() {
    setLoading(true);
    try {
      const data = await api.get('/api/timetable');
      setTimetable(data);
    } catch {
      showToast('Error', 'Failed to load timetable', 'error');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadTimetable();
    api.get('/api/faculty').then(setFaculty).catch(() => {});
    api.get('/api/departments').then(setDepartments).catch(() => {});
    api
      .get('/api/subjects?page=0&size=1000')
      .then((d) => setSubjects(d.content || []))
      .catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function openAdd() {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  }

  function openEdit(t) {
    setEditingId(t.id);
    setForm({
      subjectId: t.subjectId || '',
      facultyId: t.facultyId || '',
      departmentId: t.departmentId || '',
      dayOfWeek: t.dayOfWeek || '',
      startTime: (t.startTime || '').substring(0, 5),
      endTime: (t.endTime || '').substring(0, 5),
      classroom: t.classroom || '',
      semester: t.semester || '',
      section: t.section || '',
    });
    setModalOpen(true);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        subjectId: Number(form.subjectId),
        facultyId: Number(form.facultyId),
        departmentId: Number(form.departmentId),
        dayOfWeek: form.dayOfWeek,
        startTime: `${form.startTime}:00`,
        endTime: `${form.endTime}:00`,
        classroom: form.classroom.trim(),
        semester: form.semester.trim(),
        section: form.section.trim(),
      };
      if (editingId) {
        await api.put(`/api/timetable/${editingId}`, payload);
        showToast('Success', 'Timetable entry updated', 'success');
      } else {
        await api.post('/api/timetable', payload);
        showToast('Success', 'Class added to timetable', 'success');
      }
      setModalOpen(false);
      loadTimetable();
    } catch (err) {
      const message = err instanceof ApiError ? err.message : 'Failed to save timetable slot';
      showToast('Error', message, 'error');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id) {
    if (!window.confirm('Are you sure you want to delete this class from timetable?')) return;
    try {
      await api.del(`/api/timetable/${id}`);
      showToast('Success', 'Class deleted from timetable', 'success');
      loadTimetable();
    } catch (err) {
      const message = err instanceof ApiError ? err.message : 'Failed to delete';
      showToast('Error', message, 'error');
    }
  }

  const filtered = timetable.filter((t) => {
    if (facultyFilter && String(t.facultyId) !== String(facultyFilter)) return false;
    if (deptFilter && String(t.departmentId) !== String(deptFilter)) return false;
    if (dayFilter && t.dayOfWeek !== dayFilter) return false;
    return true;
  });

  function getSubjectAbbreviation(subjectId, subjectName) {
    const sub = subjects.find((s) => s.id === subjectId);
    const code = sub ? sub.code : '';
    if (code === 'CRT-TRAIN') return 'Training';
    if (code === 'MR24-1CS0116') return 'CC';
    if (code === 'MR24-1CS0117') return 'SQT';
    if (code === 'MR24-1CS0207') return 'DL';
    if (code === 'MR24-1CS0151') return 'CNS';
    if (code === 'MR24-1CS0152') return 'DA';
    if (code === 'MR24-1CS0153') return 'SPD';
    if (code === 'MR24-1KS0101') return 'IKS';
    return code || subjectName || '';
  }

  function findClassForSlot(day, slot) {
    return filtered.find((t) => {
      if (t.dayOfWeek !== day) return false;
      const tStart = (t.startTime || '').substring(0, 5);
      return tStart === slot.start;
    });
  }

  return (
    <>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24, flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h2 style={{ fontSize: 20, fontWeight: 600, color: '#0F172A' }}>Class Timetable</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: 13 }}>View weekly lecture schedule and substitute coverages</p>
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <div className="btn-group" style={{ display: 'flex', background: '#E2E8F0', padding: '4px', borderRadius: '8px' }}>
            <button
              className="btn"
              type="button"
              style={{
                padding: '6px 12px',
                fontSize: '12px',
                borderRadius: '6px',
                background: viewMode === 'grid' ? '#FFFFFF' : 'transparent',
                boxShadow: viewMode === 'grid' ? '0 1px 3px rgba(0,0,0,0.1)' : 'none',
                color: viewMode === 'grid' ? '#1E293B' : '#64748B',
                fontWeight: viewMode === 'grid' ? '600' : '500',
              }}
              onClick={() => setViewMode('grid')}
            >
              Grid View
            </button>
            <button
              className="btn"
              type="button"
              style={{
                padding: '6px 12px',
                fontSize: '12px',
                borderRadius: '6px',
                background: viewMode === 'list' ? '#FFFFFF' : 'transparent',
                boxShadow: viewMode === 'list' ? '0 1px 3px rgba(0,0,0,0.1)' : 'none',
                color: viewMode === 'list' ? '#1E293B' : '#64748B',
                fontWeight: viewMode === 'list' ? '600' : '500',
              }}
              onClick={() => setViewMode('list')}
            >
              List View
            </button>
          </div>
          {isAdmin && (
            <button className="btn btn-primary btn-sm" onClick={openAdd}>
              + Add Class
            </button>
          )}
        </div>
      </div>

      <div style={{ display: 'flex', gap: 12, marginBottom: 20, flexWrap: 'wrap' }}>
        <select className="form-control" style={{ flex: 1, minWidth: 150 }} value={facultyFilter} onChange={(e) => setFacultyFilter(e.target.value)}>
          <option value="">All Faculty</option>
          {faculty.map((f) => (
            <option key={f.id} value={f.id}>
              {f.name}
            </option>
          ))}
        </select>
        <select className="form-control" style={{ flex: 1, minWidth: 150 }} value={deptFilter} onChange={(e) => setDeptFilter(e.target.value)}>
          <option value="">All Departments</option>
          {departments.map((d) => (
            <option key={d.id} value={d.id}>
              {d.name}
            </option>
          ))}
        </select>
        <select className="form-control" style={{ flex: 1, minWidth: 120 }} value={dayFilter} onChange={(e) => setDayFilter(e.target.value)}>
          <option value="">All Days</option>
          {DAYS.map((d) => (
            <option key={d} value={d}>
              {d.charAt(0) + d.slice(1).toLowerCase()}
            </option>
          ))}
        </select>
      </div>

      <div className="card">
        <div className="card-body" style={{ padding: 0 }}>
          {viewMode === 'grid' ? (
            <div className="table-wrapper" style={{ border: 'none', overflowX: 'auto', padding: '16px' }}>
              {loading ? (
                <div style={{ textAlign: 'center', padding: 48, color: 'var(--text-muted)' }}>
                  Loading timetable grid...
                </div>
              ) : filtered.length === 0 ? (
                <div className="empty-state" style={{ padding: 48 }}>
                  <h3>No classes scheduled</h3>
                  <p>Change filters or add a class to the schedule</p>
                </div>
              ) : (
                <table className="timetable-grid">
                  <thead>
                    <tr>
                      <th style={{ width: 100 }}>Day</th>
                      {SLOTS.map((slot, index) => (
                        <th key={index} style={slot.type === 'break' ? { width: 45 } : undefined}>
                          <div style={{ fontWeight: '600' }}>
                            {slot.type === 'break' ? slot.label : slot.label.split(' - ')[0]}
                          </div>
                          <div style={{ fontSize: '10px', color: 'var(--text-muted)', fontWeight: 'normal', marginTop: '2px' }}>
                            {slot.type === 'break' ? slot.timeLabel : slot.label.split(' - ')[1]}
                          </div>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {DAYS.map((day, dayIndex) => (
                      <tr key={day}>
                        <td style={{ fontWeight: 'bold', background: '#F8FAFC', width: 100, border: '1px solid var(--border-color)', verticalAlign: 'middle', textTransform: 'capitalize' }}>
                          {day.charAt(0) + day.slice(1).toLowerCase().substring(0, 2)}
                        </td>
                        {SLOTS.map((slot, slotIndex) => {
                          if (slot.type === 'break') {
                            if (dayIndex === 0) {
                              return (
                                <td key={slotIndex} rowSpan={6} className="timetable-break-col">
                                  {slot.text.split(' ').join('  ')}
                                </td>
                              );
                            }
                            return null;
                          }

                          const classItem = findClassForSlot(day, slot);
                          if (classItem) {
                            return (
                              <td
                                key={slotIndex}
                                className="cell-class"
                                onClick={() => isAdmin && openEdit(classItem)}
                                title={isAdmin ? "Click to Edit" : undefined}
                              >
                                <span className="cell-subject">
                                  {getSubjectAbbreviation(classItem.subjectId, classItem.subjectName)}
                                </span>
                                <span className="cell-faculty">
                                  {classItem.substitute ? classItem.substituteFacultyName : classItem.facultyName}
                                </span>
                                <span className="cell-room">{classItem.classroom}</span>
                              </td>
                            );
                          }

                          return (
                            <td key={slotIndex} style={{ color: '#CBD5E1', fontSize: '12px' }}>
                              -
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          ) : (
            <div className="table-wrapper" style={{ border: 'none' }}>
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Day</th>
                    <th>Time</th>
                    <th>Subject</th>
                    <th>Faculty</th>
                    <th>Department</th>
                    <th>Room</th>
                    <th>Semester/Sec</th>
                    <th>Type</th>
                    {isAdmin && <th>Actions</th>}
                  </tr>
                </thead>
                <tbody>
                  {loading && (
                    <tr>
                      <td colSpan={isAdmin ? 9 : 8} style={{ textAlign: 'center', padding: 24, color: 'var(--text-muted)' }}>
                        Loading timetable...
                      </td>
                    </tr>
                  )}
                  {!loading && filtered.length === 0 && (
                    <tr>
                      <td colSpan={isAdmin ? 9 : 8}>
                        <div className="empty-state">
                          <h3>No classes scheduled</h3>
                          <p>Change filters or add a class to the schedule</p>
                        </div>
                      </td>
                    </tr>
                  )}
                  {!loading &&
                    filtered.map((t) => (
                      <tr key={t.id}>
                        <td>
                          <span className="badge badge-info">{t.dayOfWeek || '-'}</span>
                        </td>
                        <td>
                          <strong>
                            {formatTime(t.startTime)} - {formatTime(t.endTime)}
                          </strong>
                        </td>
                        <td>
                          <strong>{t.subjectName || '-'}</strong>
                        </td>
                        <td>
                          {t.substitute ? (
                            <>
                              <span style={{ textDecoration: 'line-through', color: 'var(--text-muted)' }}>{t.facultyName}</span>{' '}
                              → <span className="badge badge-warning">{t.substituteFacultyName}</span>
                            </>
                          ) : (
                            t.facultyName
                          )}
                        </td>
                        <td>{t.departmentName || '-'}</td>
                        <td>
                          <span className="badge badge-secondary">{t.classroom || '-'}</span>
                        </td>
                        <td>
                          Sem {t.semester} - Sec {t.section || 'A'}
                        </td>
                        <td>
                          {t.substitute ? (
                            <span className="badge badge-danger">Substitute</span>
                          ) : (
                            <span className="badge badge-success">Regular</span>
                          )}
                        </td>
                        {isAdmin && (
                          <td>
                            <div style={{ display: 'flex', gap: 4 }}>
                              <button className="btn btn-secondary btn-xs" onClick={() => openEdit(t)}>
                                Edit
                              </button>
                              <button className="btn btn-danger btn-xs" onClick={() => handleDelete(t.id)}>
                                Delete
                              </button>
                            </div>
                          </td>
                        )}
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      <Modal title={editingId ? 'Edit Timetable Entry' : 'Add Class to Timetable'} isOpen={modalOpen} onClose={() => setModalOpen(false)}>
        <form onSubmit={handleSubmit}>
          <div className="form-row">
            <div className="form-group">
              <label>Subject *</label>
              <select
                className="form-control"
                required
                value={form.subjectId}
                onChange={(e) => setForm({ ...form, subjectId: e.target.value })}
              >
                <option value="">Select Subject</option>
                {subjects.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.code} - {s.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>Faculty *</label>
              <select
                className="form-control"
                required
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
              <label>Day *</label>
              <select className="form-control" required value={form.dayOfWeek} onChange={(e) => setForm({ ...form, dayOfWeek: e.target.value })}>
                <option value="">Select Day</option>
                {DAYS.map((d) => (
                  <option key={d} value={d}>
                    {d.charAt(0) + d.slice(1).toLowerCase()}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Start Time *</label>
              <input
                type="time"
                className="form-control"
                required
                value={form.startTime}
                onChange={(e) => setForm({ ...form, startTime: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label>End Time *</label>
              <input
                type="time"
                className="form-control"
                required
                value={form.endTime}
                onChange={(e) => setForm({ ...form, endTime: e.target.value })}
              />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Classroom *</label>
              <input
                className="form-control"
                required
                value={form.classroom}
                onChange={(e) => setForm({ ...form, classroom: e.target.value })}
                placeholder="Room 101"
              />
            </div>
            <div className="form-group">
              <label>Semester *</label>
              <input
                className="form-control"
                required
                value={form.semester}
                onChange={(e) => setForm({ ...form, semester: e.target.value })}
                placeholder="3"
              />
            </div>
          </div>
          <div className="form-group">
            <label>Section</label>
            <input
              className="form-control"
              value={form.section}
              onChange={(e) => setForm({ ...form, section: e.target.value })}
              placeholder="A"
            />
          </div>
          <div style={{ display: 'flex', gap: 8, marginTop: 20, justifyContent: 'flex-end' }}>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving...' : editingId ? 'Save Changes' : 'Add Class'}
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
