// Substitute Faculty Module - Admin only
function renderSubstituteModule(container) {
    const user = JSON.parse(localStorage.getItem('user') || '{}');

    if (user.role !== 'ADMIN') {
        container.innerHTML = `
            <div class="empty-state">
                <div class="empty-icon">🔒</div>
                <h3>Access Denied</h3>
                <p>You do not have permission to access this page</p>
            </div>
        `;
        return;
    }

    container.innerHTML = `
        <div style="display:flex; flex-direction:column; gap:24px;">
            <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:12px;">
                <div>
                    <h2 style="font-size:20px;font-weight:600;color:#0F172A;">Substitute Faculty Allocations</h2>
                    <p style="color:var(--text-secondary);font-size:13px;">Manage lecture coverage for absent faculty and view history</p>
                </div>
            </div>

            <!-- Tab Buttons -->
            <div class="tab-container" style="display:flex; gap:8px; border-bottom:1px solid var(--border-color); padding-bottom:8px;">
                <button class="btn btn-secondary tab-btn active" id="tabBtnAssign" onclick="switchSubstituteTab('assign')">
                    🔄 Allocate Coverage
                </button>
                <button class="btn btn-secondary tab-btn" id="tabBtnHistory" onclick="switchSubstituteTab('history')">
                    📜 Coverage History
                </button>
            </div>

            <!-- Allocate Tab Content -->
            <div id="substituteTabAssign" style="display:block;">
                <div style="display:grid; grid-template-columns:320px 1fr; gap:24px; align-items:start;">
                    <!-- Left: Select Absent Faculty -->
                    <div class="card" style="padding:20px;">
                        <div class="card-header" style="margin-bottom:16px;">
                            <h3 style="font-size:15px; font-weight:600;">1. Select Faculty Member</h3>
                        </div>
                        <div class="card-body">
                            <div class="form-group" style="margin-bottom:16px;">
                                <label for="absentFacultySelect">Select Absent/On-Leave Faculty</label>
                                <select id="absentFacultySelect" class="form-control">
                                    <option value="">Choose Faculty...</option>
                                </select>
                            </div>
                            <div style="font-size:12.5px; color:var(--text-secondary); background:var(--bg-gray); padding:12px; border-radius:var(--radius-sm); border:1px solid var(--border-color);" id="facultyAbsenceDetail">
                                Select a faculty member to scan their schedule for today.
                            </div>
                        </div>
                    </div>

                    <!-- Right: Today's Lectures & Coverage -->
                    <div class="card" style="padding:20px;">
                        <div class="card-header" style="margin-bottom:16px; display:flex; justify-content:space-between; align-items:center;">
                            <h3 style="font-size:15px; font-weight:600;">2. Today's Lectures & Substitutions</h3>
                            <span class="badge badge-info" id="currentCoverageDate">Today</span>
                        </div>
                        <div class="card-body">
                            <div class="table-wrapper">
                                <table class="data-table">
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
                                    <tbody id="todayLecturesTableBody">
                                        <tr>
                                            <td colspan="6" style="text-align:center; padding:32px; color:var(--text-muted);">
                                                Choose a faculty member from the list to view lectures
                                            </td>
                                        </tr>
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- History Tab Content -->
            <div id="substituteTabHistory" style="display:none;">
                <div class="card" style="padding:20px;">
                    <div class="card-header" style="display:flex; justify-content:space-between; align-items:center; margin-bottom:16px; flex-wrap:wrap; gap:12px;">
                        <h3 style="font-size:15px; font-weight:600;">Substitution Log</h3>
                        <div style="display:flex; gap:8px;">
                            <input type="date" id="historyFilterDate" class="form-control form-control-sm" style="width:150px;">
                            <button class="btn btn-secondary btn-sm" onclick="loadSubstituteHistory()">Filter</button>
                        </div>
                    </div>
                    <div class="card-body">
                        <div class="table-wrapper">
                            <table class="data-table">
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
                                <tbody id="substituteHistoryTableBody">
                                    <tr><td colspan="8" style="text-align:center; padding:20px;">Loading history...</td></tr>
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;

    loadAbsentFacultyDropdown();
    loadSubstituteHistory();

    document.getElementById('absentFacultySelect').addEventListener('change', scanFacultyScheduleForToday);
}

function switchSubstituteTab(tab) {
    const assignTab = document.getElementById('substituteTabAssign');
    const historyTab = document.getElementById('substituteTabHistory');
    const assignBtn = document.getElementById('tabBtnAssign');
    const historyBtn = document.getElementById('tabBtnHistory');

    if (tab === 'assign') {
        assignTab.style.display = 'block';
        historyTab.style.display = 'none';
        assignBtn.classList.add('active');
        historyBtn.classList.remove('active');
    } else {
        assignTab.style.display = 'none';
        historyTab.style.display = 'block';
        assignBtn.classList.remove('active');
        historyBtn.classList.add('active');
    }
}

async function loadAbsentFacultyDropdown() {
    try {
        const faculties = await apiFetch('/api/faculty');
        const select = document.getElementById('absentFacultySelect');
        if (!select) return;

        select.innerHTML = '<option value="">Choose Faculty...</option>';
        faculties.forEach(f => {
            const option = document.createElement('option');
            option.value = f.id;
            option.textContent = `${f.name} (${f.departmentName || 'General'})`;
            select.appendChild(option);
        });
    } catch (e) {
        showToast('Error', 'Failed to load faculty dropdown', 'error');
    }
}

let activeScannedFacultyId = null;
let activeScannedLectures = [];
let activeSubstitutesForToday = [];

async function scanFacultyScheduleForToday() {
    const facultyId = document.getElementById('absentFacultySelect').value;
    const tbody = document.getElementById('todayLecturesTableBody');
    const detailBox = document.getElementById('facultyAbsenceDetail');
    const dateEl = document.getElementById('currentCoverageDate');

    if (!facultyId) {
        tbody.innerHTML = `<tr><td colspan="6" style="text-align:center; padding:32px; color:var(--text-muted);">Choose a faculty member from the list to view lectures</td></tr>`;
        detailBox.textContent = 'Select a faculty member to scan their schedule for today.';
        return;
    }

    activeScannedFacultyId = parseInt(facultyId);
    const today = new Date();
    const dayOfWeek = today.toLocaleDateString('en-US', { weekday: 'long' }).toUpperCase();
    const isoDateStr = today.toISOString().split('T')[0];

    dateEl.textContent = `${formatDate(isoDateStr)} (${dayOfWeek.charAt(0) + dayOfWeek.slice(1).toLowerCase()})`;

    try {
        tbody.innerHTML = `<tr><td colspan="6" style="text-align:center; padding:20px;">Scanning schedule...</td></tr>`;

        // 1. Fetch faculty info
        const faculty = await apiFetch(`/api/faculty/${facultyId}`);
        
        // Check if they are absent or on leave today
        const attendanceList = await apiFetch(`/api/attendance?facultyId=${facultyId}&date=${isoDateStr}`);
        const leaveList = await apiFetch(`/api/leaves?facultyId=${facultyId}&status=APPROVED`);
        
        let statusText = "Active / Available";
        let statusClass = "text-success";
        
        const isAbsent = attendanceList.some(a => a.status === 'ABSENT');
        const isOnLeave = leaveList.some(l => {
            const start = new Date(l.startDate);
            const end = new Date(l.endDate);
            const check = new Date(isoDateStr);
            return check >= start && check <= end;
        });

        if (isAbsent) {
            statusText = "Marked ABSENT Today";
            statusClass = "text-danger";
        } else if (isOnLeave) {
            statusText = "On APPROVED LEAVE Today";
            statusClass = "text-warning";
        } else {
            statusText = `Available Today (${faculty.status})`;
        }

        detailBox.innerHTML = `
            <div style="font-weight:600; color:var(--text-primary); margin-bottom:4px;">${faculty.name}</div>
            <div style="font-size:12px; color:var(--text-secondary); margin-bottom:8px;">${faculty.designation} | ${faculty.departmentName}</div>
            <div class="${statusClass}" style="font-size:12px; font-weight:600;">Status: ${statusText}</div>
        `;

        // 2. Fetch all timetable entries for this faculty
        const timetable = await apiFetch(`/api/timetable/faculty/${facultyId}`);
        // Filter by today's day of week
        activeScannedLectures = timetable.filter(t => t.dayOfWeek.toUpperCase() === dayOfWeek);

        // 3. Fetch active substitutes for today to check if already assigned
        activeSubstitutesForToday = await apiFetch(`/api/substitutes/date/${isoDateStr}`);

        if (activeScannedLectures.length === 0) {
            tbody.innerHTML = `<tr><td colspan="6" style="text-align:center; padding:32px; color:var(--text-muted);">No classes scheduled for this faculty on ${dayOfWeek.charAt(0) + dayOfWeek.slice(1).toLowerCase()}s</td></tr>`;
            return;
        }

        renderTodayLectures(isoDateStr);
    } catch (e) {
        tbody.innerHTML = `<tr><td colspan="6" style="text-align:center; padding:20px; color:var(--danger);">Failed to load schedule</td></tr>`;
    }
}

function renderTodayLectures(dateStr) {
    const tbody = document.getElementById('todayLecturesTableBody');
    if (!tbody) return;

    tbody.innerHTML = activeScannedLectures.map(slot => {
        // Check if there is an active substitute assignment for this timetable slot
        const sub = activeSubstitutesForToday.find(sa => sa.timetableId === slot.id);

        let statusBadge = `<span class="badge badge-success">Regular Class</span>`;
        let actionBtn = `<button class="btn btn-warning btn-xs" onclick="openSubstituteAllocationModal(${slot.id}, '${dateStr}')">🔄 Assign Substitute</button>`;

        if (sub) {
            statusBadge = `<span class="badge badge-warning">Substituted: ${sub.substituteFacultyName}</span>`;
            actionBtn = `
                <div style="display:flex; gap:4px;">
                    <button class="btn btn-secondary btn-xs" onclick="openSubstituteAllocationModal(${slot.id}, '${dateStr}', ${sub.id})">✏️ Reassign</button>
                    <button class="btn btn-danger btn-xs" onclick="cancelSubstituteAssignment(${sub.id})">🗑️ Cancel</button>
                </div>
            `;
        }

        return `
            <tr>
                <td><strong>${formatTime(slot.startTime)} - ${formatTime(slot.endTime)}</strong></td>
                <td><strong>${slot.subjectName}</strong></td>
                <td><span class="badge badge-secondary">Room ${slot.classroom}</span></td>
                <td>Sem ${slot.semester} - Sec ${slot.section || 'A'}</td>
                <td>${statusBadge}</td>
                <td>${actionBtn}</td>
            </tr>
        `;
    }).join('');
}

// Open modal to assign/reassign substitute faculty
async function openSubstituteAllocationModal(timetableId, dateStr, assignmentId = null) {
    try {
        const modalBody = document.getElementById('modalBody');
        showModal('Search Available Substitute Faculty', '<div style="text-align:center;padding:24px;">Calculating availability based on 7 college rules...</div>');

        // Fetch available substitute faculty
        const availableFaculty = await apiFetch(`/api/substitutes/available-faculty?timetableId=${timetableId}&date=${dateStr}`);

        if (availableFaculty.length === 0) {
            showModal('No Faculty Available', `
                <div style="text-align:center; padding:24px;">
                    <div style="font-size:32px;margin-bottom:12px;">⚠️</div>
                    <h4>No Available Substitutes Found</h4>
                    <p style="font-size:13px;color:var(--text-secondary);margin-top:8px;">
                        All faculty are either teaching during this slot, on leave, or already covering another class.
                    </p>
                    <button class="btn btn-secondary btn-sm" style="margin-top:16px;" onclick="closeModal()">Close</button>
                </div>
            `);
            return;
        }

        const listContent = `
            <div style="max-height:480px; overflow-y:auto; padding-right:4px;">
                <p style="color:var(--text-secondary); font-size:12.5px; margin-bottom:16px;">
                    The following active instructors are free today during the slot <strong>${availableFaculty[0].availableTimeSlot}</strong>:
                </p>
                <div class="table-wrapper">
                    <table class="data-table">
                        <thead>
                            <tr>
                                <th>Faculty Member</th>
                                <th>Department</th>
                                <th>Workload (Day/Week)</th>
                                <th>Primary Subjects</th>
                                <th>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${availableFaculty.map(f => `
                                <tr>
                                    <td>
                                        <div style="font-weight:600;color:var(--text-primary);">${f.name}</div>
                                        <div style="font-size:10.5px;color:var(--text-muted);">${f.designation}</div>
                                    </td>
                                    <td>${f.departmentName}</td>
                                    <td>
                                        <div style="font-size:12px;">Today: <strong>${f.todayWorkload} lectures</strong></div>
                                        <div style="font-size:10.5px;color:var(--text-muted);">Weekly: ${f.weeklyWorkload} lectures</div>
                                    </td>
                                    <td>
                                        <div style="max-width:180px; font-size:11px; white-space:normal; color:var(--text-secondary);">
                                            ${f.assignedSubjects && f.assignedSubjects.length > 0 ? f.assignedSubjects.join(', ') : 'None'}
                                        </div>
                                    </td>
                                    <td>
                                        <button class="btn btn-primary btn-xs" onclick="confirmSubstituteAllocation(${timetableId}, '${dateStr}', ${f.id}, ${assignmentId})">
                                            Select
                                        </button>
                                    </td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
            </div>
        `;

        showModal('Select Substitute Faculty', listContent);
    } catch (e) {
        showToast('Error', 'Failed to calculate available substitute list', 'error');
    }
}

// Confirm substitute allocation
async function confirmSubstituteAllocation(timetableId, dateStr, substituteId, assignmentId) {
    if (!await confirmAction('Assign this instructor to cover this lecture slot?')) return;

    try {
        if (assignmentId) {
            // Reassignment PUT /api/substitutes/{id}?substituteFacultyId=...
            await apiFetch(`/api/substitutes/${assignmentId}?substituteFacultyId=${substituteId}`, {
                method: 'PUT'
            });
            showToast('Success', 'Substitute coverage reassigned successfully!', 'success');
        } else {
            // New Assignment POST /api/substitutes
            const body = {
                timetableId: timetableId,
                originalFacultyId: activeScannedFacultyId,
                substituteFacultyId: substituteId,
                date: dateStr,
                status: 'ASSIGNED'
            };
            await apiFetch('/api/substitutes', {
                method: 'POST',
                body: JSON.stringify(body)
            });
            showToast('Success', 'Substitute coverage assigned successfully!', 'success');
        }

        closeModal();
        scanFacultyScheduleForToday(); // reload grid
        loadSubstituteHistory(); // reload history
    } catch (err) {
        showToast('Error', err.message, 'error');
    }
}

// Cancel substitute assignment
async function cancelSubstituteAssignment(assignmentId) {
    if (!await confirmAction('Cancel this substitute coverage assignment?')) return;

    try {
        await apiFetch(`/api/substitutes/${assignmentId}/cancel`, {
            method: 'PUT'
        });
        showToast('Success', 'Substitute coverage cancelled!', 'success');
        scanFacultyScheduleForToday(); // reload grid
        loadSubstituteHistory(); // reload history
    } catch (err) {
        showToast('Error', err.message, 'error');
    }
}

// Load coverage history log
async function loadSubstituteHistory() {
    const tbody = document.getElementById('substituteHistoryTableBody');
    if (!tbody) return;

    const filterDate = document.getElementById('historyFilterDate')?.value;

    try {
        let url = '/api/substitutes';
        if (filterDate) {
            url = `/api/substitutes/date/${filterDate}`;
        }

        const data = await apiFetch(url);

        if (data.length === 0) {
            tbody.innerHTML = `<tr><td colspan="8" style="text-align:center; padding:32px; color:var(--text-muted);">No substitution records found</td></tr>`;
            return;
        }

        tbody.innerHTML = data.map(row => {
            const isAssigned = row.status === 'ASSIGNED';
            const badgeClass = isAssigned ? 'badge-success' : 'badge-danger';
            const statusLabel = isAssigned ? 'Active Cover' : 'Cancelled';

            return `
                <tr>
                    <td><strong>${formatDate(row.date)}</strong></td>
                    <td><strong>${row.subjectName}</strong></td>
                    <td>${row.originalFacultyName}</td>
                    <td><span class="badge badge-info">${row.substituteFacultyName}</span></td>
                    <td>${formatTime(row.startTime)} - ${formatTime(row.endTime)}</td>
                    <td><span class="badge badge-secondary">Room ${row.classroom}</span></td>
                    <td><span class="badge ${badgeClass}">${statusLabel}</span></td>
                    <td>
                        ${isAssigned ? `<button class="btn btn-danger btn-xs" onclick="cancelSubstituteAssignment(${row.id})">Cancel</button>` : '-'}
                    </td>
                </tr>
            `;
        }).join('');
    } catch (err) {
        tbody.innerHTML = `<tr><td colspan="8" style="text-align:center; padding:20px; color:var(--danger);">Failed to load coverage history log</td></tr>`;
    }
}
