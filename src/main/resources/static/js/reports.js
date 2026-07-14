// Reports Module - Generate and Export Reports
function renderReportsModule(container) {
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
                    <h2 style="font-size:20px;font-weight:600;color:#0F172A;">Academic Reports</h2>
                    <p style="color:var(--text-secondary);font-size:13px;">Generate, filter, and export administrative data reports</p>
                </div>
                <div style="display:flex; gap:8px;" class="no-print">
                    <button class="btn btn-secondary" onclick="exportReportToCSV()">
                        📥 Export Excel (CSV)
                    </button>
                    <button class="btn btn-primary" onclick="printReportPDF()">
                        🖨️ Print / Export PDF
                    </button>
                </div>
            </div>

            <!-- Filter Card -->
            <div class="card no-print" style="padding:20px;">
                <div class="card-body">
                    <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(180px, 1fr)); gap:12px; margin-bottom:16px;">
                        <div class="form-group">
                            <label for="reportTypeSelect">Report Type</label>
                            <select id="reportTypeSelect" class="form-control">
                                <option value="faculty">Faculty Directory</option>
                                <option value="attendance">Attendance Ledger</option>
                                <option value="leaves">Leave Requests</option>
                                <option value="subjects">Subjects & Credits</option>
                                <option value="departments">Departments list</option>
                                <option value="substitutes">Substitute Allocations</option>
                            </select>
                        </div>
                        
                        <!-- Dynamic filter options based on report type -->
                        <div class="form-group" id="filterDeptContainer">
                            <label for="reportFilterDept">Department</label>
                            <select id="reportFilterDept" class="form-control">
                                <option value="">All Departments</option>
                            </select>
                        </div>

                        <div class="form-group" id="filterSemContainer">
                            <label for="reportFilterSem">Semester</label>
                            <select id="reportFilterSem" class="form-control">
                                <option value="">All Semesters</option>
                                <option value="1">Semester 1</option>
                                <option value="2">Semester 2</option>
                                <option value="3">Semester 3</option>
                                <option value="4">Semester 4</option>
                                <option value="5">Semester 5</option>
                                <option value="6">Semester 6</option>
                                <option value="7">Semester 7</option>
                                <option value="8">Semester 8</option>
                            </select>
                        </div>

                        <div class="form-group" id="filterStatusContainer">
                            <label for="reportFilterStatus">Status</label>
                            <select id="reportFilterStatus" class="form-control">
                                <option value="">All Statuses</option>
                            </select>
                        </div>

                        <div class="form-group" id="filterStartDateContainer">
                            <label for="reportFilterStartDate">Start Date</label>
                            <input type="date" id="reportFilterStartDate" class="form-control">
                        </div>

                        <div class="form-group" id="filterEndDateContainer">
                            <label for="reportFilterEndDate">End Date</label>
                            <input type="date" id="reportFilterEndDate" class="form-control">
                        </div>
                    </div>

                    <div style="display:flex; justify-content:flex-end;">
                        <button class="btn btn-primary" onclick="generateReport()">🔍 Generate Report</button>
                    </div>
                </div>
            </div>

            <!-- Report Output Card -->
            <div class="card" style="padding:24px;">
                <div class="card-body">
                    <!-- Printable Header (hidden on screen) -->
                    <div class="print-only-header" style="display:none; text-align:center; margin-bottom:24px; border-bottom:2px solid #0F172A; padding-bottom:12px;">
                        <h1 style="font-size:24px; font-weight:800; color:#0F172A; margin:0;">FacultyHub ERP Report</h1>
                        <p style="font-size:12px; color:#64748B; margin:4px 0 0;" id="printReportMeta">Report details</p>
                    </div>

                    <h3 id="reportTitleText" style="font-size:16px; font-weight:600; margin-bottom:16px;">Faculty Directory Report</h3>
                    
                    <div class="table-wrapper" style="border:none;">
                        <table class="data-table">
                            <thead id="reportTableHeader">
                                <!-- Dynamic Headers -->
                            </thead>
                            <tbody id="reportTableBody">
                                <tr><td style="text-align:center; padding:32px; color:var(--text-muted);">Click Generate Report to load data</td></tr>
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    `;

    // Inject print media stylesheet dynamically
    injectPrintStyles();

    loadDepartmentsForDropdown('reportFilterDept');
    setupFiltersForReportType();

    document.getElementById('reportTypeSelect').addEventListener('change', setupFiltersForReportType);
    
    // Initial run
    generateReport();
}

function injectPrintStyles() {
    if (document.getElementById('print-media-styles')) return;
    const style = document.createElement('style');
    style.id = 'print-media-styles';
    style.innerHTML = `
        @media print {
            body aside.sidebar, 
            body nav.top-nav, 
            body button, 
            body input, 
            body select, 
            body .no-print, 
            body .tab-container {
                display: none !important;
            }
            body main.main-content {
                margin-left: 0 !important;
                padding: 0 !important;
                width: 100% !important;
            }
            .card {
                border: none !important;
                box-shadow: none !important;
                padding: 0 !important;
            }
            .print-only-header {
                display: block !important;
            }
            .data-table {
                width: 100% !important;
                border-collapse: collapse !important;
                font-size: 11px !important;
            }
            .data-table th, .data-table td {
                border: 1px solid #E2E8F0 !important;
                padding: 6px 8px !important;
                color: #0F172A !important;
            }
            .badge {
                border: none !important;
                padding: 0 !important;
                background: transparent !important;
                color: #0F172A !important;
                font-weight: 600 !important;
            }
        }
    `;
    document.head.appendChild(style);
}

function setupFiltersForReportType() {
    const type = document.getElementById('reportTypeSelect').value;
    const semContainer = document.getElementById('filterSemContainer');
    const statusContainer = document.getElementById('filterStatusContainer');
    const statusSelect = document.getElementById('reportFilterStatus');
    const startContainer = document.getElementById('filterStartDateContainer');
    const endContainer = document.getElementById('filterEndDateContainer');

    // Default: hide date filters, semester filters
    semContainer.style.display = 'none';
    startContainer.style.display = 'none';
    endContainer.style.display = 'none';
    statusContainer.style.display = 'block';

    if (type === 'faculty') {
        statusSelect.innerHTML = `
            <option value="">All Statuses</option>
            <option value="ACTIVE">Active</option>
            <option value="ON_LEAVE">On Leave</option>
            <option value="INACTIVE">Inactive</option>
        `;
    } else if (type === 'attendance') {
        statusContainer.style.display = 'block';
        statusSelect.innerHTML = `
            <option value="">All Statuses</option>
            <option value="PRESENT">Present</option>
            <option value="ABSENT">Absent</option>
            <option value="LEAVE">Leave</option>
        `;
        startContainer.style.display = 'block';
        endContainer.style.display = 'block';
    } else if (type === 'leaves') {
        statusSelect.innerHTML = `
            <option value="">All Statuses</option>
            <option value="PENDING">Pending</option>
            <option value="APPROVED">Approved</option>
            <option value="REJECTED">Rejected</option>
            <option value="CANCELLED">Cancelled</option>
        `;
        startContainer.style.display = 'block';
        endContainer.style.display = 'block';
    } else if (type === 'subjects') {
        semContainer.style.display = 'block';
        statusContainer.style.display = 'none'; // no status for subjects
    } else if (type === 'departments') {
        statusContainer.style.display = 'none';
    } else if (type === 'substitutes') {
        statusSelect.innerHTML = `
            <option value="">All Statuses</option>
            <option value="ASSIGNED">Active Cover</option>
            <option value="CANCELLED">Cancelled</option>
        `;
        startContainer.style.display = 'block';
        endContainer.style.display = 'block';
    }
}

let lastGeneratedReportData = [];
let lastGeneratedReportType = '';

async function generateReport() {
    const type = document.getElementById('reportTypeSelect').value;
    const deptId = document.getElementById('reportFilterDept').value;
    const semester = document.getElementById('reportFilterSem').value;
    const status = document.getElementById('reportFilterStatus').value;
    const startDate = document.getElementById('reportFilterStartDate').value;
    const endDate = document.getElementById('reportFilterEndDate').value;

    const thead = document.getElementById('reportTableHeader');
    const tbody = document.getElementById('reportTableBody');
    const titleEl = document.getElementById('reportTitleText');

    tbody.innerHTML = `<tr><td style="text-align:center; padding:32px;">Generating report data...</td></tr>`;

    try {
        lastGeneratedReportType = type;

        if (type === 'faculty') {
            titleEl.textContent = "Faculty Directory Report";
            thead.innerHTML = `
                <tr>
                    <th>Faculty ID</th>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Phone</th>
                    <th>Department</th>
                    <th>Designation</th>
                    <th>Joining Date</th>
                    <th>Status</th>
                </tr>
            `;

            let data = await apiFetch('/api/faculty');
            
            // Apply client side filters
            if (deptId) {
                data = data.filter(f => f.departmentId === parseInt(deptId));
            }
            if (status) {
                data = data.filter(f => f.status === status);
            }

            lastGeneratedReportData = data.map(f => ({
                'Faculty ID': f.facultyId,
                'Name': f.name,
                'Email': f.email,
                'Phone': f.phone,
                'Department': f.departmentName,
                'Designation': f.designation,
                'Joining Date': f.joiningDate,
                'Status': f.status
            }));

            if (data.length === 0) {
                tbody.innerHTML = `<tr><td colspan="8" style="text-align:center; padding:20px;">No matching faculty records found</td></tr>`;
                return;
            }

            tbody.innerHTML = data.map(f => `
                <tr>
                    <td><strong>${f.facultyId}</strong></td>
                    <td><strong>${f.name}</strong></td>
                    <td>${f.email}</td>
                    <td>${f.phone}</td>
                    <td>${f.departmentName}</td>
                    <td>${f.designation}</td>
                    <td>${formatDate(f.joiningDate)}</td>
                    <td><span class="badge ${getStatusBadge(f.status)}">${f.status}</span></td>
                </tr>
            `).join('');

        } else if (type === 'attendance') {
            titleEl.textContent = "Attendance Ledger Report";
            thead.innerHTML = `
                <tr>
                    <th>Date</th>
                    <th>Faculty Name</th>
                    <th>Subject</th>
                    <th>Status</th>
                    <th>Marked By</th>
                </tr>
            `;

            let data = await apiFetch('/api/attendance');

            if (deptId) {
                // To filter by dept, we need to match faculty's dept. Let's load faculty list to associate dept.
                const facultyList = await apiFetch('/api/faculty');
                const deptFaculties = facultyList.filter(f => f.departmentId === parseInt(deptId)).map(f => f.id);
                data = data.filter(a => deptFaculties.includes(a.facultyId));
            }
            if (status) {
                data = data.filter(a => a.status === status);
            }
            if (startDate) {
                const start = new Date(startDate);
                data = data.filter(a => new Date(a.date) >= start);
            }
            if (endDate) {
                const end = new Date(endDate);
                data = data.filter(a => new Date(a.date) <= end);
            }

            // Sort by date desc
            data.sort((a,b) => b.date.localeCompare(a.date));

            lastGeneratedReportData = data.map(a => ({
                'Date': a.date,
                'Faculty Name': a.facultyName,
                'Subject': a.subjectName,
                'Status': a.status,
                'Marked By': a.markedBy
            }));

            if (data.length === 0) {
                tbody.innerHTML = `<tr><td colspan="5" style="text-align:center; padding:20px;">No matching attendance records found</td></tr>`;
                return;
            }

            tbody.innerHTML = data.map(a => `
                <tr>
                    <td><strong>${formatDate(a.date)}</strong></td>
                    <td><strong>${a.facultyName}</strong></td>
                    <td>${a.subjectName}</td>
                    <td><span class="badge ${getStatusBadge(a.status)}">${a.status}</span></td>
                    <td>${a.markedBy}</td>
                </tr>
            `).join('');

        } else if (type === 'leaves') {
            titleEl.textContent = "Leave Requests Report";
            thead.innerHTML = `
                <tr>
                    <th>Date Range</th>
                    <th>Faculty Name</th>
                    <th>Reason</th>
                    <th>Status</th>
                    <th>Approved By</th>
                    <th>Applied At</th>
                </tr>
            `;

            let data = await apiFetch('/api/leaves');

            if (deptId) {
                const facultyList = await apiFetch('/api/faculty');
                const deptFaculties = facultyList.filter(f => f.departmentId === parseInt(deptId)).map(f => f.id);
                data = data.filter(l => deptFaculties.includes(l.facultyId));
            }
            if (status) {
                data = data.filter(l => l.status === status);
            }
            if (startDate) {
                const start = new Date(startDate);
                data = data.filter(l => new Date(l.startDate) >= start);
            }
            if (endDate) {
                const end = new Date(endDate);
                data = data.filter(l => new Date(l.endDate) <= end);
            }

            // Sort by applied date desc
            data.sort((a,b) => (b.createdAt || '').localeCompare(a.createdAt || ''));

            lastGeneratedReportData = data.map(l => ({
                'Start Date': l.startDate,
                'End Date': l.endDate,
                'Faculty Name': l.facultyName,
                'Reason': l.reason,
                'Status': l.status,
                'Approved By': l.approvedByName || 'N/A',
                'Applied At': l.createdAt
            }));

            if (data.length === 0) {
                tbody.innerHTML = `<tr><td colspan="6" style="text-align:center; padding:20px;">No matching leave records found</td></tr>`;
                return;
            }

            tbody.innerHTML = data.map(l => `
                <tr>
                    <td><strong>${formatDate(l.startDate)} - ${formatDate(l.endDate)}</strong></td>
                    <td><strong>${l.facultyName}</strong></td>
                    <td>${l.reason}</td>
                    <td><span class="badge ${getStatusBadge(l.status)}">${l.status}</span></td>
                    <td>${l.approvedByName || '-'}</td>
                    <td>${formatDateTime(l.createdAt)}</td>
                </tr>
            `).join('');

        } else if (type === 'subjects') {
            titleEl.textContent = "Subjects & Credits Report";
            thead.innerHTML = `
                <tr>
                    <th>Subject Code</th>
                    <th>Subject Name</th>
                    <th>Credits</th>
                    <th>Semester</th>
                    <th>Department</th>
                    <th>Assigned Faculty</th>
                </tr>
            `;

            let response = await apiFetch('/api/subjects?page=0&size=1000');
            let data = response.content || [];

            if (deptId) {
                data = data.filter(s => s.departmentId === parseInt(deptId));
            }
            if (semester) {
                data = data.filter(s => s.semester === parseInt(semester));
            }

            lastGeneratedReportData = data.map(s => ({
                'Subject Code': s.code,
                'Subject Name': s.name,
                'Credits': s.credits,
                'Semester': s.semester,
                'Department': s.departmentName,
                'Assigned Faculty': s.facultyName || 'Unassigned'
            }));

            if (data.length === 0) {
                tbody.innerHTML = `<tr><td colspan="6" style="text-align:center; padding:20px;">No matching subject records found</td></tr>`;
                return;
            }

            tbody.innerHTML = data.map(s => `
                <tr>
                    <td><strong>${s.code}</strong></td>
                    <td><strong>${s.name}</strong></td>
                    <td><span class="badge badge-info">${s.credits} Credits</span></td>
                    <td>Sem ${s.semester}</td>
                    <td>${s.departmentName}</td>
                    <td>${s.facultyName || '<span class="text-danger">Unassigned</span>'}</td>
                </tr>
            `).join('');

        } else if (type === 'departments') {
            titleEl.textContent = "Academic Departments List";
            thead.innerHTML = `
                <tr>
                    <th>ID</th>
                    <th>Department Name</th>
                    <th>Description</th>
                </tr>
            `;

            let data = await apiFetch('/api/departments');

            lastGeneratedReportData = data.map(d => ({
                'ID': d.id,
                'Department Name': d.name,
                'Description': d.description
            }));

            if (data.length === 0) {
                tbody.innerHTML = `<tr><td colspan="3" style="text-align:center; padding:20px;">No department records found</td></tr>`;
                return;
            }

            tbody.innerHTML = data.map(d => `
                <tr>
                    <td><strong>${d.id}</strong></td>
                    <td><strong>${d.name}</strong></td>
                    <td>${d.description}</td>
                </tr>
            `).join('');

        } else if (type === 'substitutes') {
            titleEl.textContent = "Substitute Allocation Coverages";
            thead.innerHTML = `
                <tr>
                    <th>Date</th>
                    <th>Subject</th>
                    <th>Absent Faculty</th>
                    <th>Substitute Faculty</th>
                    <th>Time Slot</th>
                    <th>Room</th>
                    <th>Status</th>
                </tr>
            `;

            const substitutesResponse = await fetch('/api/substitutes');
            let data = await substitutesResponse.json();

            if (deptId) {
                const facultyList = await apiFetch('/api/faculty');
                const deptFaculties = facultyList.filter(f => f.departmentId === parseInt(deptId)).map(f => f.id);
                data = data.filter(sa => deptFaculties.includes(sa.originalFacultyId) || deptFaculties.includes(sa.substituteFacultyId));
            }
            if (status) {
                data = data.filter(sa => sa.status === status);
            }
            if (startDate) {
                const start = new Date(startDate);
                data = data.filter(sa => new Date(sa.date) >= start);
            }
            if (endDate) {
                const end = new Date(endDate);
                data = data.filter(sa => new Date(sa.date) <= end);
            }

            // Sort by date desc
            data.sort((a,b) => b.date.localeCompare(a.date));

            lastGeneratedReportData = data.map(sa => ({
                'Date': sa.date,
                'Subject': sa.subjectName,
                'Absent Faculty': sa.originalFacultyName,
                'Substitute Faculty': sa.substituteFacultyName,
                'Time Slot': `${sa.startTime} - ${sa.endTime}`,
                'Room': sa.classroom,
                'Status': sa.status
            }));

            if (data.length === 0) {
                tbody.innerHTML = `<tr><td colspan="7" style="text-align:center; padding:20px;">No matching substitute allocations found</td></tr>`;
                return;
            }

            tbody.innerHTML = data.map(sa => `
                <tr>
                    <td><strong>${formatDate(sa.date)}</strong></td>
                    <td><strong>${sa.subjectName}</strong></td>
                    <td>${sa.originalFacultyName}</td>
                    <td><span class="badge badge-info">${sa.substituteFacultyName}</span></td>
                    <td>${formatTime(sa.startTime)} - ${formatTime(sa.endTime)}</td>
                    <td>Room ${sa.classroom}</td>
                    <td><span class="badge ${sa.status === 'ASSIGNED' ? 'badge-success' : 'badge-danger'}">${sa.status === 'ASSIGNED' ? 'Active' : 'Cancelled'}</span></td>
                </tr>
            `).join('');
        }
    } catch (e) {
        tbody.innerHTML = `<tr><td style="text-align:center; padding:20px; color:var(--danger);">Failed to load report data: ${e.message}</td></tr>`;
    }
}

function exportReportToCSV() {
    if (lastGeneratedReportData.length === 0) {
        showToast('No Data', 'Please generate the report first', 'warning');
        return;
    }
    const filename = `${lastGeneratedReportType}_report_${new Date().toISOString().split('T')[0]}`;
    exportToCSV(lastGeneratedReportData, filename);
}

function printReportPDF() {
    const metaEl = document.getElementById('printReportMeta');
    metaEl.textContent = `Generated on ${new Date().toLocaleString()} | Type: ${lastGeneratedReportType.toUpperCase()}`;
    window.print();
}
