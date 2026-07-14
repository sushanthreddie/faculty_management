// Leave Management Module - Redesigned
function renderLeaveModule(container) {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    const isAdmin = user.role === 'Administrator';

    container.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:24px;flex-wrap:wrap;gap:12px;">
            <div>
                <h2 style="font-size:20px;font-weight:600;color:#0F172A;">Leave Management</h2>
                <p style="color:var(--text-secondary);font-size:13px;">${isAdmin ? 'Review and manage faculty leave requests and status logs' : 'Submit leave requests and track review status'}</p>
            </div>
            <button class="btn btn-primary btn-sm" onclick="showApplyLeaveForm()">
                <i data-lucide="plus" style="width:14px;height:14px;"></i> Apply Leave
            </button>
        </div>

        <div class="search-wrapper" style="display:flex;gap:12px;margin-bottom:20px;flex-wrap:wrap;background:transparent;border:none;padding:0;">
            <div class="input-with-icon" style="flex:1;max-width:200px;min-width:120px;">
                <div class="input-icon"><i data-lucide="filter"></i></div>
                <select id="leaveStatusFilter" class="form-control">
                    <option value="">All Statuses</option>
                    <option value="PENDING">Pending</option>
                    <option value="APPROVED">Approved</option>
                    <option value="REJECTED">Rejected</option>
                </select>
            </div>
            ${isAdmin ? `
                <div class="input-with-icon" style="flex:1;max-width:240px;min-width:150px;">
                    <div class="input-icon"><i data-lucide="user"></i></div>
                    <select id="leaveFacultyFilter" class="form-control">
                        <option value="">All Faculty</option>
                    </select>
                </div>
            ` : ''}
            <button class="btn btn-secondary" onclick="loadLeaves()">
                <i data-lucide="sliders-horizontal" style="width:14px;height:14px;"></i> Filter
            </button>
        </div>

        <div class="card">
            <div class="card-body" style="padding:0;">
                <div class="table-wrapper" style="border:none;">
                    <table class="data-table">
                        <thead>
                            <tr>
                                <th>Faculty Member</th>
                                <th>Start Date</th>
                                <th>End Date</th>
                                <th>Reason</th>
                                <th>Status</th>
                                ${isAdmin ? '<th>Actions</th>' : ''}
                            </tr>
                        </thead>
                        <tbody id="leaveTableBody">
                            <tr><td colspan="${isAdmin ? 6 : 5}" style="text-align:center;padding:24px;color:var(--text-muted);">Loading leave requests...</td></tr>
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    `;

    if (isAdmin) {
        loadFacultyForDropdown('leaveFacultyFilter');
    }
    loadLeaves();

    document.getElementById('leaveStatusFilter').addEventListener('change', loadLeaves);
    if (isAdmin) {
        document.getElementById('leaveFacultyFilter').addEventListener('change', loadLeaves);
    }
}

async function loadLeaves() {
    const status = document.getElementById('leaveStatusFilter')?.value;
    const facultyId = document.getElementById('leaveFacultyFilter')?.value;
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    const isAdmin = user.role === 'Administrator';

    try {
        let url = '/api/leaves';
        const params = new URLSearchParams();
        if (status) params.append('status', status);
        if (facultyId) params.append('facultyId', facultyId);
        
        if (!isAdmin) {
            // Find current faculty ID from username (email)
            const facultyResponse = await fetch('/api/faculty');
            const facultyData = await facultyResponse.json();
            const currentFaculty = facultyData.find(f => f.email === user.username);
            if (currentFaculty) {
                params.append('facultyId', currentFaculty.id);
            } else {
                // If it is not found, it could mean username is "admin"
                params.append('facultyId', -999); // Mock ID that returns nothing
            }
        }
        
        if (params.toString()) url += '?' + params.toString();

        const response = await fetch(url);
        const data = await response.json();

        const tbody = document.getElementById('leaveTableBody');
        if (!data || data.length === 0) {
            tbody.innerHTML = `
                <tr><td colspan="${isAdmin ? 6 : 5}">
                    <div class="empty-state">
                        <i data-lucide="plane" style="width:48px;height:48px;opacity:0.5;margin-bottom:12px;"></i>
                        <h3>No leave requests found</h3>
                        <p>${isAdmin ? 'No pending leave requests to review' : 'Submit a leave request using the Apply Leave button'}</p>
                    </div>
                </td></tr>
            `;
        } else {
            tbody.innerHTML = data.map(l => `
                <tr>
                    <td>
                        <div style="font-weight:600;color:#0F172A;">${l.facultyName || 'Staff'}</div>
                        <div style="font-size:11px;color:var(--text-muted);">${l.departmentName || ''}</div>
                    </td>
                    <td><strong>${formatDate(l.startDate)}</strong></td>
                    <td><strong>${formatDate(l.endDate)}</strong></td>
                    <td>${l.reason || '-'}</td>
                    <td><span class="badge ${getStatusBadge(l.status)}">${l.status || 'PENDING'}</span></td>
                    ${isAdmin ? `
                        <td>
                            ${l.status === 'PENDING' ? `
                                <div style="display:flex;gap:4px;">
                                    <button class="btn btn-success btn-xs" onclick="approveLeave(${l.id})">
                                        <i data-lucide="check" style="width:12px;height:12px;"></i> Approve
                                    </button>
                                    <button class="btn btn-danger btn-xs" onclick="rejectLeave(${l.id})">
                                        <i data-lucide="x" style="width:12px;height:12px;"></i> Reject
                                    </button>
                                </div>
                            ` : `
                                <span style="font-size:12px;color:var(--text-muted);font-weight:500;">Reviewed</span>
                            `}
                        </td>
                    ` : ''}
                </tr>
            `).join('');
        }
        if (typeof lucide !== 'undefined') {
            lucide.createIcons();
        }
    } catch (error) {
        console.error('Error loading leaves:', error);
        document.getElementById('leaveTableBody').innerHTML =
            '<tr><td colspan="6" style="text-align:center;color:var(--danger);padding:24px;">Error loading leave requests</td></tr>';
    }
}

async function showApplyLeaveForm() {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    const isAdmin = user.role === 'Administrator';

    try {
        let facultySelectHTML = '';
        if (isAdmin) {
            // Load faculty dropdown
            const facultyList = await apiFetch('/api/faculty');
            facultySelectHTML = `
                <div class="form-group">
                    <label for="leaveFacultySelect">Select Faculty *</label>
                    <div class="input-with-icon">
                        <div class="input-icon"><i data-lucide="user"></i></div>
                        <select id="leaveFacultySelect" class="form-control" required>
                            <option value="">Select Faculty Member</option>
                            ${facultyList.map(f => `<option value="${f.id}">${f.name}</option>`).join('')}
                        </select>
                    </div>
                </div>
            `;
        }

        const formContent = `
            <form id="leaveForm">
                ${facultySelectHTML}
                <div class="form-row">
                    <div class="form-group">
                        <label for="leaveStartDate">Start Date *</label>
                        <div class="input-with-icon">
                            <div class="input-icon"><i data-lucide="calendar"></i></div>
                            <input type="date" id="leaveStartDate" class="form-control" required>
                        </div>
                    </div>
                    <div class="form-group">
                        <label for="leaveEndDate">End Date *</label>
                        <div class="input-with-icon">
                            <div class="input-icon"><i data-lucide="calendar"></i></div>
                            <input type="date" id="leaveEndDate" class="form-control" required>
                        </div>
                    </div>
                </div>
                <div class="form-group">
                    <label for="leaveReason">Reason *</label>
                    <textarea id="leaveReason" class="form-control" rows="3" placeholder="State reason for leave request" required></textarea>
                </div>
                <div style="display:flex;gap:8px;margin-top:20px;justify-content:flex-end;">
                    <button type="submit" class="btn btn-primary">Apply Leave</button>
                    <button type="button" class="btn btn-secondary" onclick="closeModal()">Cancel</button>
                </div>
            </form>
        `;
        showModal('Submit Leave Request', formContent);

        // Set default dates
        const today = new Date();
        document.getElementById('leaveStartDate').value = today.toISOString().split('T')[0];
        const nextWeek = new Date(today);
        nextWeek.setDate(today.getDate() + 3);
        document.getElementById('leaveEndDate').value = nextWeek.toISOString().split('T')[0];

        document.getElementById('leaveForm').addEventListener('submit', async (e) => {
            e.preventDefault();
            let facultyId = null;

            if (isAdmin) {
                facultyId = parseInt(document.getElementById('leaveFacultySelect').value);
            } else {
                // Find current faculty ID from database
                const facultyResponse = await fetch('/api/faculty');
                const facultyData = await facultyResponse.json();
                const currentFaculty = facultyData.find(f => f.email === user.username);
                if (currentFaculty) {
                    facultyId = currentFaculty.id;
                }
            }

            if (!facultyId) {
                showToast('Error', 'Faculty record context not resolved', 'error');
                return;
            }

            const data = {
                facultyId: facultyId,
                startDate: document.getElementById('leaveStartDate').value,
                endDate: document.getElementById('leaveEndDate').value,
                reason: document.getElementById('leaveReason').value.trim()
            };

            try {
                const response = await fetch('/api/leaves', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(data)
                });
                if (!response.ok) {
                    const error = await response.json();
                    throw new Error(error.message || 'Failed to apply for leave');
                }
                closeModal();
                loadLeaves();
                showToast('Success', 'Leave request submitted successfully', 'success');
                if (typeof loadDashboardStats === 'function') loadDashboardStats();
            } catch (error) {
                showToast('Error', error.message, 'error');
            }
        });
    } catch (err) {
        showToast('Error', 'Failed to initialize form: ' + err.message, 'error');
    }
}

async function approveLeave(id) {
    if (!await confirmAction('Approve this leave request? This will make the faculty unavailable and trigger substitute assignments.')) return;

    try {
        const response = await fetch(`/api/leaves/${id}/approve?adminId=1`, {
            method: 'PUT'
        });
        if (!response.ok) throw new Error('Failed to approve');
        loadLeaves();
        showToast('Success', 'Leave request approved successfully!', 'success');
        if (typeof loadDashboardStats === 'function') loadDashboardStats();
    } catch (error) {
        showToast('Error', error.message, 'error');
    }
}

async function rejectLeave(id) {
    if (!await confirmAction('Reject this leave request?')) return;

    try {
        const response = await fetch(`/api/leaves/${id}/reject?adminId=1`, {
            method: 'PUT'
        });
        if (!response.ok) throw new Error('Failed to reject');
        loadLeaves();
        showToast('Success', 'Leave request rejected', 'success');
        if (typeof loadDashboardStats === 'function') loadDashboardStats();
    } catch (error) {
        showToast('Error', error.message, 'error');
    }
}