// Attendance Module - Redesigned
function renderAttendanceModule(container) {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    const isAdmin = user.role === 'Administrator';

    container.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:24px;flex-wrap:wrap;gap:12px;">
            <div>
                <h2 style="font-size:20px;font-weight:600;color:#0F172A;">Attendance Logs</h2>
                <p style="color:var(--text-secondary);font-size:13px;">${isAdmin ? 'Record faculty attendance logs and track daily availability' : 'View your attendance logs and availability history'}</p>
            </div>
            ${isAdmin ? `
                <button class="btn btn-primary btn-sm" onclick="showMarkAttendanceForm()">
                    <i data-lucide="clipboard-list" style="width:14px;height:14px;"></i> Mark Attendance
                </button>
            ` : ''}
        </div>

        <div class="search-wrapper" style="display:flex;gap:12px;margin-bottom:20px;flex-wrap:wrap;background:transparent;border:none;padding:0;">
            <div class="input-with-icon" style="flex:1;max-width:200px;min-width:120px;">
                <div class="input-icon"><i data-lucide="calendar"></i></div>
                <input type="date" id="attendanceDateFilter" class="form-control">
            </div>
            <div class="input-with-icon" style="flex:1;max-width:220px;min-width:150px;">
                <div class="input-icon"><i data-lucide="user"></i></div>
                <select id="attendanceFacultyFilter" class="form-control">
                    <option value="">All Faculty</option>
                </select>
            </div>
            <div class="input-with-icon" style="flex:1;max-width:180px;min-width:120px;">
                <div class="input-icon"><i data-lucide="filter"></i></div>
                <select id="attendanceStatusFilter" class="form-control">
                    <option value="">All Statuses</option>
                    <option value="PRESENT">Present</option>
                    <option value="ABSENT">Absent</option>
                    <option value="LEAVE">Leave</option>
                </select>
            </div>
            <button class="btn btn-secondary" onclick="loadAttendance()">
                <i data-lucide="sliders-horizontal" style="width:14px;height:14px;"></i> Filter
            </button>
        </div>

        <div class="card">
            <div class="card-body" style="padding:0;">
                <div class="table-wrapper" style="border:none;">
                    <table class="data-table">
                        <thead>
                            <tr>
                                <th>Date</th>
                                <th>Faculty Member</th>
                                <th>Subject Track</th>
                                <th>Status</th>
                                <th>Recorded By</th>
                                ${isAdmin ? '<th>Actions</th>' : ''}
                            </tr>
                        </thead>
                        <tbody id="attendanceTableBody">
                            <tr><td colspan="${isAdmin ? 6 : 5}" style="text-align:center;padding:24px;color:var(--text-muted);">Loading attendance logs...</td></tr>
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    `;

    // Default date to today
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('attendanceDateFilter').value = today;

    loadFacultyForDropdown('attendanceFacultyFilter');
    loadAttendance();

    document.getElementById('attendanceDateFilter').addEventListener('change', loadAttendance);
    document.getElementById('attendanceFacultyFilter').addEventListener('change', loadAttendance);
    document.getElementById('attendanceStatusFilter').addEventListener('change', loadAttendance);
}

async function loadAttendance() {
    const date = document.getElementById('attendanceDateFilter')?.value;
    const facultyId = document.getElementById('attendanceFacultyFilter')?.value;
    const status = document.getElementById('attendanceStatusFilter')?.value;

    try {
        let url = '/api/attendance';
        const params = new URLSearchParams();
        if (date) params.append('date', date);
        if (facultyId) params.append('facultyId', facultyId);
        if (status) params.append('status', status);
        if (params.toString()) url += '?' + params.toString();

        const response = await fetch(url);
        const data = await response.json();

        const user = JSON.parse(localStorage.getItem('user') || '{}');
        const isAdmin = user.role === 'Administrator';
        const tbody = document.getElementById('attendanceTableBody');

        if (!data || data.length === 0) {
            tbody.innerHTML = `
                <tr><td colspan="${isAdmin ? 6 : 5}">
                    <div class="empty-state">
                        <i data-lucide="check-circle" style="width:48px;height:48px;opacity:0.5;margin-bottom:12px;color:var(--success);"></i>
                        <h3>No attendance logs found</h3>
                        <p>${isAdmin ? 'Record today\'s attendance for staff' : 'No records exist for the selected filters'}</p>
                    </div>
                </td></tr>
            `;
        } else {
            tbody.innerHTML = data.map(a => `
                <tr>
                    <td><strong>${formatDate(a.date)}</strong></td>
                    <td><strong>${a.facultyName || '-'}</strong></td>
                    <td>${a.subjectName || '-'}</td>
                    <td><span class="badge ${getStatusBadge(a.status)}">${a.status || '-'}</span></td>
                    <td><span style="font-size:12px;color:var(--text-muted);font-weight:500;">${a.markedBy || '-'}</span></td>
                    ${isAdmin ? `<td>
                        <button class="btn btn-danger btn-xs" onclick="deleteAttendance(${a.id})">
                            <i data-lucide="trash-2" style="width:12px;height:12px;"></i> Delete
                        </button>
                    </td>` : ''}
                </tr>
            `).join('');
        }
        if (typeof lucide !== 'undefined') {
            lucide.createIcons();
        }
    } catch (error) {
        console.error('Error loading attendance:', error);
        document.getElementById('attendanceTableBody').innerHTML =
            '<tr><td colspan="6" style="text-align:center;color:var(--danger);padding:24px;">Error loading attendance logs</td></tr>';
    }
}

function showMarkAttendanceForm() {
    const formContent = `
        <form id="attendanceForm">
            <div class="form-group">
                <label for="attendanceFaculty">Faculty Member *</label>
                <div class="input-with-icon">
                    <div class="input-icon"><i data-lucide="user"></i></div>
                    <select id="attendanceFaculty" class="form-control" required>
                        <option value="">Select Faculty</option>
                    </select>
                </div>
            </div>
            <div class="form-group">
                <label for="attendanceSubject">Subject Code *</label>
                <div class="input-with-icon">
                    <div class="input-icon"><i data-lucide="graduation-cap"></i></div>
                    <select id="attendanceSubject" class="form-control" required>
                        <option value="">Select Subject</option>
                    </select>
                </div>
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label for="attendanceDate">Log Date *</label>
                    <div class="input-with-icon">
                        <div class="input-icon"><i data-lucide="calendar"></i></div>
                        <input type="date" id="attendanceDate" class="form-control" required>
                    </div>
                </div>
                <div class="form-group">
                    <label for="attendanceStatus">Duty Status *</label>
                    <div class="input-with-icon">
                        <div class="input-icon"><i data-lucide="filter"></i></div>
                        <select id="attendanceStatus" class="form-control" required>
                            <option value="">Select Status</option>
                            <option value="PRESENT">Present</option>
                            <option value="ABSENT">Absent</option>
                            <option value="LEAVE">Leave</option>
                        </select>
                    </div>
                </div>
            </div>
            <div style="display:flex;gap:8px;margin-top:20px;justify-content:flex-end;">
                <button type="submit" class="btn btn-primary">Save Log</button>
                <button type="button" class="btn btn-secondary" onclick="closeModal()">Cancel</button>
            </div>
        </form>
    `;
    showModal('Mark Faculty Attendance', formContent);

    // Default date to today
    document.getElementById('attendanceDate').value = new Date().toISOString().split('T')[0];

    loadFacultyForDropdown('attendanceFaculty');

    // Load subjects for selection
    fetch('/api/subjects?page=0&size=1000')
        .then(res => res.json())
        .then(data => {
            const select = document.getElementById('attendanceSubject');
            select.innerHTML = '<option value="">Select Subject</option>';
            (data.content || []).forEach(s => {
                const option = document.createElement('option');
                option.value = s.id;
                option.textContent = `${s.code} - ${s.name}`;
                select.appendChild(option);
            });
        });

    document.getElementById('attendanceForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const data = {
            facultyId: parseInt(document.getElementById('attendanceFaculty').value),
            subjectId: parseInt(document.getElementById('attendanceSubject').value),
            date: document.getElementById('attendanceDate').value,
            status: document.getElementById('attendanceStatus').value
        };

        try {
            const response = await fetch('/api/attendance', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });
            if (!response.ok) {
                const error = await response.json();
                throw new Error(error.message || 'Failed to record attendance');
            }
            closeModal();
            loadAttendance();
            showToast('Success', 'Attendance log saved successfully', 'success');
            if (typeof loadDashboardStats === 'function') loadDashboardStats();
        } catch (error) {
            showToast('Error', error.message, 'error');
        }
    });
}

async function deleteAttendance(id) {
    if (!await confirmAction('Are you sure you want to delete this attendance log?')) return;

    try {
        const response = await fetch(`/api/attendance/${id}`, { method: 'DELETE' });
        if (!response.ok) throw new Error('Failed to delete attendance record');
        loadAttendance();
        showToast('Success', 'Attendance log deleted', 'success');
        if (typeof loadDashboardStats === 'function') loadDashboardStats();
    } catch (error) {
        showToast('Error', error.message, 'error');
    }
}