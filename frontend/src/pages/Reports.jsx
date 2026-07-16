import { useEffect, useMemo, useState } from 'react';
import { api } from '../api/client';
import { useToast } from '../context/ToastContext';
import { formatDate, exportToCSV } from '../utils/format';
import { IconDownload, IconPrint } from '../components/Icons';

const REPORT_TYPES = [
  { value: 'faculty', label: 'Faculty Directory' },
  { value: 'attendance', label: 'Attendance Ledger' },
  { value: 'leaves', label: 'Leave Requests' },
  { value: 'subjects', label: 'Subjects & Credits' },
  { value: 'departments', label: 'Departments List' },
  { value: 'substitutes', label: 'Substitute Allocations' },
];

export default function Reports() {
  const { showToast } = useToast();
  const [reportType, setReportType] = useState('faculty');
  const [departments, setDepartments] = useState([]);
  const [deptFilter, setDeptFilter] = useState('');
  const [semFilter, setSemFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api.get('/api/departments').then(setDepartments).catch(() => {});
  }, []);

  async function generate() {
    setLoading(true);
    try {
      let data = [];
      if (reportType === 'faculty') {
        data = await api.get('/api/faculty');
        if (deptFilter) data = data.filter((f) => String(f.departmentId) === String(deptFilter));
      } else if (reportType === 'attendance') {
        const params = new URLSearchParams();
        if (statusFilter) params.append('status', statusFilter);
        data = await api.get(`/api/attendance${params.toString() ? `?${params}` : ''}`);
        if (startDate) data = data.filter((a) => a.date >= startDate);
        if (endDate) data = data.filter((a) => a.date <= endDate);
      } else if (reportType === 'leaves') {
        const params = new URLSearchParams();
        if (statusFilter) params.append('status', statusFilter);
        data = await api.get(`/api/leaves${params.toString() ? `?${params}` : ''}`);
        if (startDate) data = data.filter((l) => l.endDate >= startDate);
        if (endDate) data = data.filter((l) => l.startDate <= endDate);
      } else if (reportType === 'subjects') {
        const page = await api.get('/api/subjects?page=0&size=1000');
        data = page.content || [];
        if (deptFilter) data = data.filter((s) => String(s.departmentId) === String(deptFilter));
        if (semFilter) data = data.filter((s) => String(s.semester) === String(semFilter));
      } else if (reportType === 'departments') {
        data = await api.get('/api/departments');
      } else if (reportType === 'substitutes') {
        data = await api.get('/api/substitutes');
        if (startDate) data = data.filter((s) => s.date >= startDate);
        if (endDate) data = data.filter((s) => s.date <= endDate);
      }
      setRows(data);
    } catch {
      showToast('Error', 'Failed to generate report', 'error');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    generate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reportType]);

  const columns = useMemo(() => {
    switch (reportType) {
      case 'faculty':
        return [
          { key: 'name', label: 'Name' },
          { key: 'email', label: 'Email' },
          { key: 'departmentName', label: 'Department' },
          { key: 'designation', label: 'Designation' },
          { key: 'status', label: 'Status' },
        ];
      case 'attendance':
        return [
          { key: 'date', label: 'Date', fmt: formatDate },
          { key: 'facultyName', label: 'Faculty' },
          { key: 'subjectName', label: 'Subject' },
          { key: 'status', label: 'Status' },
          { key: 'markedBy', label: 'Marked By' },
        ];
      case 'leaves':
        return [
          { key: 'facultyName', label: 'Faculty' },
          { key: 'startDate', label: 'Start', fmt: formatDate },
          { key: 'endDate', label: 'End', fmt: formatDate },
          { key: 'reason', label: 'Reason' },
          { key: 'status', label: 'Status' },
        ];
      case 'subjects':
        return [
          { key: 'code', label: 'Code' },
          { key: 'name', label: 'Name' },
          { key: 'departmentName', label: 'Department' },
          { key: 'credits', label: 'Credits' },
          { key: 'semester', label: 'Semester' },
          { key: 'facultyName', label: 'Faculty' },
        ];
      case 'departments':
        return [
          { key: 'name', label: 'Name' },
          { key: 'description', label: 'Description' },
          { key: 'facultyCount', label: 'Faculty Count' },
        ];
      case 'substitutes':
        return [
          { key: 'date', label: 'Date', fmt: formatDate },
          { key: 'subjectName', label: 'Subject' },
          { key: 'originalFacultyName', label: 'Original Faculty' },
          { key: 'substituteFacultyName', label: 'Substitute' },
          { key: 'status', label: 'Status' },
        ];
      default:
        return [];
    }
  }, [reportType]);

  function handleExport() {
    if (rows.length === 0) {
      showToast('No Data', 'No data to export', 'warning');
      return;
    }
    const flatRows = rows.map((r) => {
      const out = {};
      columns.forEach((c) => {
        out[c.label] = c.fmt ? c.fmt(r[c.key]) : r[c.key] ?? '';
      });
      return out;
    });
    exportToCSV(flatRows, `${reportType}-report`);
    showToast('Export Complete', 'Data exported successfully', 'success');
  }

  const showDept = reportType === 'faculty' || reportType === 'subjects';
  const showSem = reportType === 'subjects';
  const showStatus = reportType === 'attendance' || reportType === 'leaves';
  const showDates = reportType === 'attendance' || reportType === 'leaves' || reportType === 'substitutes';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h2 style={{ fontSize: 20, fontWeight: 600, color: '#0F172A' }}>Academic Reports</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: 13 }}>Generate, filter, and export administrative data reports</p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button className="btn btn-secondary" onClick={handleExport}>
            <IconDownload size={15} /> Export CSV
          </button>
          <button className="btn btn-primary" onClick={() => window.print()}>
            <IconPrint size={15} /> Print
          </button>
        </div>
      </div>

      <div className="card" style={{ padding: 20 }}>
        <div className="card-body">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 12, marginBottom: 16 }}>
            <div className="form-group">
              <label>Report Type</label>
              <select className="form-control" value={reportType} onChange={(e) => setReportType(e.target.value)}>
                {REPORT_TYPES.map((r) => (
                  <option key={r.value} value={r.value}>
                    {r.label}
                  </option>
                ))}
              </select>
            </div>
            {showDept && (
              <div className="form-group">
                <label>Department</label>
                <select className="form-control" value={deptFilter} onChange={(e) => setDeptFilter(e.target.value)}>
                  <option value="">All Departments</option>
                  {departments.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name}
                    </option>
                  ))}
                </select>
              </div>
            )}
            {showSem && (
              <div className="form-group">
                <label>Semester</label>
                <select className="form-control" value={semFilter} onChange={(e) => setSemFilter(e.target.value)}>
                  <option value="">All Semesters</option>
                  {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
                    <option key={n} value={n}>
                      Semester {n}
                    </option>
                  ))}
                </select>
              </div>
            )}
            {showStatus && (
              <div className="form-group">
                <label>Status</label>
                <select className="form-control" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                  <option value="">All Statuses</option>
                  {reportType === 'attendance' ? (
                    <>
                      <option value="PRESENT">Present</option>
                      <option value="ABSENT">Absent</option>
                      <option value="LEAVE">Leave</option>
                    </>
                  ) : (
                    <>
                      <option value="PENDING">Pending</option>
                      <option value="APPROVED">Approved</option>
                      <option value="REJECTED">Rejected</option>
                    </>
                  )}
                </select>
              </div>
            )}
            {showDates && (
              <>
                <div className="form-group">
                  <label>Start Date</label>
                  <input type="date" className="form-control" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
                </div>
                <div className="form-group">
                  <label>End Date</label>
                  <input type="date" className="form-control" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
                </div>
              </>
            )}
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button className="btn btn-primary" onClick={generate}>
              Generate Report
            </button>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-body" style={{ padding: 0 }}>
          <div className="table-wrapper" style={{ border: 'none' }}>
            <table className="data-table">
              <thead>
                <tr>
                  {columns.map((c) => (
                    <th key={c.key}>{c.label}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {loading && (
                  <tr>
                    <td colSpan={columns.length} style={{ textAlign: 'center', padding: 24, color: 'var(--text-muted)' }}>
                      Generating report...
                    </td>
                  </tr>
                )}
                {!loading && rows.length === 0 && (
                  <tr>
                    <td colSpan={columns.length}>
                      <div className="empty-state">
                        <h3>No data found</h3>
                        <p>Adjust the filters and generate the report again</p>
                      </div>
                    </td>
                  </tr>
                )}
                {!loading &&
                  rows.map((r, idx) => (
                    <tr key={r.id ?? idx}>
                      {columns.map((c) => (
                        <td key={c.key}>{c.fmt ? c.fmt(r[c.key]) : r[c.key] ?? '-'}</td>
                      ))}
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
