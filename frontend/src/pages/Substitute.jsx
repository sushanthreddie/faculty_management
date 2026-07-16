import { Fragment, useEffect, useState } from 'react';
import { api, ApiError } from '../api/client';
import { useToast } from '../context/ToastContext';
import { formatDate, formatTime, getStatusBadge } from '../utils/format';
import { IconSubstitute, IconDocument } from '../components/Icons';

function todayStr() {
  return new Date().toISOString().split('T')[0];
}

export default function Substitute() {
  const { showToast } = useToast();
  const [tab, setTab] = useState('assign');

  const [faculty, setFaculty] = useState([]);
  const [selectedFacultyId, setSelectedFacultyId] = useState('');
  const [date, setDate] = useState(todayStr());
  const [dayClasses, setDayClasses] = useState([]);
  const [loadingClasses, setLoadingClasses] = useState(false);
  const [candidatesFor, setCandidatesFor] = useState(null); // timetableId currently picking for
  const [candidates, setCandidates] = useState([]);
  const [loadingCandidates, setLoadingCandidates] = useState(false);

  const [history, setHistory] = useState([]);
  const [historyDate, setHistoryDate] = useState('');
  const [loadingHistory, setLoadingHistory] = useState(true);

  useEffect(() => {
    api.get('/api/faculty').then(setFaculty).catch(() => {});
  }, []);

  async function loadDayClasses() {
    if (!selectedFacultyId || !date) {
      setDayClasses([]);
      return;
    }
    setLoadingClasses(true);
    try {
      const dayOfWeek = new Date(date + 'T00:00:00').toLocaleDateString('en-US', { weekday: 'long' }).toUpperCase();
      const timetable = await api.get(`/api/timetable/faculty/${selectedFacultyId}`);
      setDayClasses(timetable.filter((t) => t.dayOfWeek === dayOfWeek));
    } catch {
      showToast('Error', 'Failed to load schedule for this faculty member', 'error');
      setDayClasses([]);
    } finally {
      setLoadingClasses(false);
    }
  }

  useEffect(() => {
    loadDayClasses();
    setCandidatesFor(null);
    setCandidates([]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedFacultyId, date]);

  async function loadCandidates(timetableId) {
    setCandidatesFor(timetableId);
    setLoadingCandidates(true);
    try {
      const data = await api.get(`/api/substitutes/available-faculty?timetableId=${timetableId}&date=${date}`);
      setCandidates(data);
    } catch (err) {
      const message = err instanceof ApiError ? err.message : 'Failed to load available substitutes';
      showToast('Error', message, 'error');
      setCandidates([]);
    } finally {
      setLoadingCandidates(false);
    }
  }

  async function assignSubstitute(timetableId, substituteFacultyId) {
    try {
      await api.post('/api/substitutes', {
        timetableId,
        originalFacultyId: Number(selectedFacultyId),
        substituteFacultyId: Number(substituteFacultyId),
        date,
      });
      showToast('Success', 'Substitute assigned successfully', 'success');
      setCandidatesFor(null);
      setCandidates([]);
      loadDayClasses();
    } catch (err) {
      const message = err instanceof ApiError ? err.message : 'Failed to assign substitute';
      showToast('Error', message, 'error');
    }
  }

  async function loadHistory() {
    setLoadingHistory(true);
    try {
      const data = historyDate
        ? await api.get(`/api/substitutes/date/${historyDate}`)
        : await api.get('/api/substitutes');
      setHistory(data);
    } catch {
      showToast('Error', 'Failed to load substitution history', 'error');
    } finally {
      setLoadingHistory(false);
    }
  }

  useEffect(() => {
    if (tab === 'history') loadHistory();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab]);

  async function cancelAssignment(id) {
    if (!window.confirm('Cancel this substitute assignment?')) return;
    try {
      await api.put(`/api/substitutes/${id}/cancel`, {});
      showToast('Success', 'Substitute assignment cancelled', 'success');
      loadHistory();
    } catch (err) {
      const message = err instanceof ApiError ? err.message : 'Failed to cancel assignment';
      showToast('Error', message, 'error');
    }
  }

  const selectedFaculty = faculty.find((f) => String(f.id) === String(selectedFacultyId));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <div>
        <h2 style={{ fontSize: 20, fontWeight: 600, color: '#0F172A' }}>Substitute Faculty Allocations</h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: 13 }}>Manage lecture coverage for absent faculty and view history</p>
      </div>

      <div style={{ display: 'flex', gap: 8, borderBottom: '1px solid var(--border-color)', paddingBottom: 8 }}>
        <button className={`btn btn-secondary ${tab === 'assign' ? 'active' : ''}`} onClick={() => setTab('assign')}>
          <IconSubstitute size={15} /> Allocate Coverage
        </button>
        <button className={`btn btn-secondary ${tab === 'history' ? 'active' : ''}`} onClick={() => setTab('history')}>
          <IconDocument size={15} /> Coverage History
        </button>
      </div>

      {tab === 'assign' && (
        <div style={{ display: 'grid', gridTemplateColumns: '320px 1fr', gap: 24, alignItems: 'start' }}>
          <div className="card" style={{ padding: 20 }}>
            <div className="card-header" style={{ marginBottom: 16 }}>
              <h3 style={{ fontSize: 15, fontWeight: 600 }}>1. Select Faculty &amp; Date</h3>
            </div>
            <div className="card-body">
              <div className="form-group" style={{ marginBottom: 16 }}>
                <label>Absent / On-Leave Faculty</label>
                <select className="form-control" value={selectedFacultyId} onChange={(e) => setSelectedFacultyId(e.target.value)}>
                  <option value="">Choose Faculty...</option>
                  {faculty.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-group" style={{ marginBottom: 16 }}>
                <label>Date</label>
                <input type="date" className="form-control" value={date} onChange={(e) => setDate(e.target.value)} />
              </div>
              <div
                style={{
                  fontSize: 12.5,
                  color: 'var(--text-secondary)',
                  background: 'var(--bg-gray)',
                  padding: 12,
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--border-color)',
                }}
              >
                {selectedFaculty
                  ? `Showing ${selectedFaculty.name}'s schedule for ${formatDate(date)}.`
                  : 'Select a faculty member to scan their schedule for the chosen date.'}
              </div>
            </div>
          </div>

          <div className="card" style={{ padding: 20 }}>
            <div className="card-header" style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ fontSize: 15, fontWeight: 600 }}>2. Lectures &amp; Substitutions</h3>
              <span className="badge badge-info">{formatDate(date)}</span>
            </div>
            <div className="card-body">
              <div className="table-wrapper">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Time Slot</th>
                      <th>Subject</th>
                      <th>Room</th>
                      <th>Semester</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {!selectedFacultyId && (
                      <tr>
                        <td colSpan={6} style={{ textAlign: 'center', padding: 32, color: 'var(--text-muted)' }}>
                          Choose a faculty member from the list to view lectures
                        </td>
                      </tr>
                    )}
                    {selectedFacultyId && loadingClasses && (
                      <tr>
                        <td colSpan={6} style={{ textAlign: 'center', padding: 32, color: 'var(--text-muted)' }}>
                          Loading schedule...
                        </td>
                      </tr>
                    )}
                    {selectedFacultyId && !loadingClasses && dayClasses.length === 0 && (
                      <tr>
                        <td colSpan={6} style={{ textAlign: 'center', padding: 32, color: 'var(--text-muted)' }}>
                          No lectures scheduled for this faculty member on the selected date
                        </td>
                      </tr>
                    )}
                    {selectedFacultyId &&
                      !loadingClasses &&
                      dayClasses.map((c) => (
                        <Fragment key={c.id}>
                          <tr>
                            <td>
                              {formatTime(c.startTime)} - {formatTime(c.endTime)}
                            </td>
                            <td>{c.subjectName}</td>
                            <td>{c.classroom}</td>
                            <td>
                              Sem {c.semester} - Sec {c.section || 'A'}
                            </td>
                            <td>
                              {c.substitute ? (
                                <span className="badge badge-warning">Covered by {c.substituteFacultyName}</span>
                              ) : (
                                <span className="badge badge-secondary">Needs Coverage</span>
                              )}
                            </td>
                            <td>
                              {!c.substitute && (
                                <button className="btn btn-primary btn-xs" onClick={() => loadCandidates(c.id)}>
                                  Assign Substitute
                                </button>
                              )}
                            </td>
                          </tr>
                          {candidatesFor === c.id && (
                            <tr>
                              <td colSpan={6} style={{ background: 'var(--bg-gray)' }}>
                                {loadingCandidates ? (
                                  <div style={{ padding: 12, color: 'var(--text-muted)' }}>Finding available faculty...</div>
                                ) : candidates.length === 0 ? (
                                  <div style={{ padding: 12, color: 'var(--text-muted)' }}>No available substitute faculty found for this slot</div>
                                ) : (
                                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', padding: 8 }}>
                                    {candidates.map((f) => (
                                      <button key={f.id} className="btn btn-success btn-xs" onClick={() => assignSubstitute(c.id, f.id)}>
                                        {f.name} ({f.departmentName})
                                      </button>
                                    ))}
                                  </div>
                                )}
                              </td>
                            </tr>
                          )}
                        </Fragment>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === 'history' && (
        <div className="card" style={{ padding: 20 }}>
          <div
            className="card-header"
            style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, flexWrap: 'wrap', gap: 12 }}
          >
            <h3 style={{ fontSize: 15, fontWeight: 600 }}>Substitution Log</h3>
            <div style={{ display: 'flex', gap: 8 }}>
              <input type="date" className="form-control" style={{ width: 150 }} value={historyDate} onChange={(e) => setHistoryDate(e.target.value)} />
              <button className="btn btn-secondary btn-sm" onClick={loadHistory}>
                Filter
              </button>
              {historyDate && (
                <button
                  className="btn btn-secondary btn-sm"
                  onClick={() => {
                    setHistoryDate('');
                    loadHistory();
                  }}
                >
                  Clear
                </button>
              )}
            </div>
          </div>
          <div className="card-body">
            <div className="table-wrapper">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Subject</th>
                    <th>Absent Faculty</th>
                    <th>Substitute Faculty</th>
                    <th>Time Slot</th>
                    <th>Room</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {loadingHistory && (
                    <tr>
                      <td colSpan={8} style={{ textAlign: 'center', padding: 20 }}>
                        Loading history...
                      </td>
                    </tr>
                  )}
                  {!loadingHistory && history.length === 0 && (
                    <tr>
                      <td colSpan={8} style={{ textAlign: 'center', padding: 20, color: 'var(--text-muted)' }}>
                        No substitution records found
                      </td>
                    </tr>
                  )}
                  {!loadingHistory &&
                    history.map((h) => (
                      <tr key={h.id}>
                        <td>{formatDate(h.date)}</td>
                        <td>{h.subjectName}</td>
                        <td>{h.originalFacultyName}</td>
                        <td>{h.substituteFacultyName}</td>
                        <td>
                          {formatTime(h.startTime)} - {formatTime(h.endTime)}
                        </td>
                        <td>{h.classroom}</td>
                        <td>
                          <span className={`badge ${getStatusBadge(h.status)}`}>{h.status}</span>
                        </td>
                        <td>
                          {h.status === 'ASSIGNED' && (
                            <button className="btn btn-danger btn-xs" onClick={() => cancelAssignment(h.id)}>
                              Cancel
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
