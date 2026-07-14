// Faculty Dashboard - Role-based dashboard for faculty members

function renderFacultyDashboard(container) {
    const user = JSON.parse(localStorage.getItem('user') || '{}');

    container.innerHTML = `
        <div class="stats-grid">
            <div class="stat-card">
                <div class="stat-header">
                    <span class="stat-label">Today's Classes</span>
                    <div class="stat-icon blue">
                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="18" x="3" y="4" rx="2" ry="2"/><line x1="16" x2="16" y1="2" y2="6"/><line x1="8" x2="8" y1="2" y2="6"/><line x1="3" x2="21" y1="10" y2="10"/></svg>
                    </div>
                </div>
                <div class="stat-value" id="todayClasses">-</div>
                <div class="stat-change">Classes scheduled today</div>
            </div>
            <div class="stat-card">
                <div class="stat-header">
                    <span class="stat-label">Attendance</span>
                    <div class="stat-icon green">
                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
                    </div>
                </div>
                <div class="stat-value" id="attendancePercentage">-</div>
                <div class="stat-change">Overall attendance</div>
            </div>
            <div class="stat-card">
                <div class="stat-header">
                    <span class="stat-label">Leave Status</span>
                    <div class="stat-icon orange">
                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 2v4"/><path d="M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/></svg>
                    </div>
                </div>
                <div class="stat-value" id="leaveStatus">-</div>
                <div class="stat-change">Pending leaves: <span id="pendingLeaveCount">0</span></div>
            </div>
            <div class="stat-card">
                <div class="stat-header">
                    <span class="stat-label">Substitute Classes</span>
                    <div class="stat-icon purple">
                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
                    </div>
                </div>
                <div class="stat-value" id="substituteClasses">-</div>
                <div class="stat-change">Classes you're substituting</div>
            </div>
        </div>

        <!-- Today's Schedule -->
        <div class="card">
            <div class="card-header">
                <h3>📅 Today's Schedule</h3>
                <span class="badge badge-info" id="todayDate"></span>
            </div>
            <div class="card-body">
                <div class="table-wrapper">
                    <table class="data-table">
                        <thead>
                            <tr>
                                <th>Time</th>
                                <th>Subject</th>
                                <th>Classroom</th>
                                <th>Semester</th>
                                <th>Status</th>
                            </tr>
                        </thead>
                        <tbody id="todayScheduleBody">
                            <tr><td colspan="5" style="text-align:center;padding:32px;color:var(--text-muted);">No classes today</td></tr>
                        </tbody>
                    </table>
                </div>
            </div>
        </div>

        <!-- Quick Actions -->
        <div class="card">
            <div class="card-header">
                <h3>⚡ Quick Actions</h3>
            </div>
            <div class="card-body">
                <div style="display:flex;gap:12px;flex-wrap:wrap;">
                    <button class="btn btn-primary" onclick="navigateToPage('attendance')">View Attendance</button>
                    <button class="btn btn-success" onclick="navigateToPage('leaves')">Apply Leave</button>
                    <button class="btn btn-secondary" onclick="navigateToPage('timetable')">View Timetable</button>
                    <button class="btn btn-outline" onclick="navigateToPage('profile')">My Profile</button>
                </div>
            </div>
        </div>
    `;

    // Load faculty dashboard data
    loadFacultyDashboardData();
}

async function loadFacultyDashboardData() {
    try {
        const user = JSON.parse(localStorage.getItem('user') || '{}');

        // Get today's date
        const today = new Date();
        document.getElementById('todayDate').textContent = today.toLocaleDateString('en-US', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });

        // Load faculty data
        const facultyResponse = await fetch('/api/faculty');
        const allFaculty = await facultyResponse.json();
        const currentFaculty = allFaculty.find(f => f.userId === user.id);

        if (currentFaculty) {
            // Load attendance
            const attendanceResponse = await fetch(`/api/attendance?facultyId=${currentFaculty.id}`);
            const attendanceData = await attendanceResponse.json();

            if (attendanceData && attendanceData.length > 0) {
                const present = attendanceData.filter(a => a.status === 'PRESENT').length;
                const total = attendanceData.length;
                const percentage = Math.round((present / total) * 100);
                document.getElementById('attendancePercentage').textContent = percentage + '%';
            } else {
                document.getElementById('attendancePercentage').textContent = '0%';
            }

            // Load leave status
            const leaveResponse = await fetch(`/api/leaves?facultyId=${currentFaculty.id}`);
            const leaveData = await leaveResponse.json();

            if (leaveData) {
                const pending = leaveData.filter(l => l.status === 'PENDING').length;
                document.getElementById('pendingLeaveCount').textContent = pending;
                const approved = leaveData.filter(l => l.status === 'APPROVED').length;
                document.getElementById('leaveStatus').textContent = approved > 0 ? 'On Leave' : 'Active';
            }

            // Load today's schedule
            const timetableResponse = await fetch(`/api/timetable/faculty/${currentFaculty.id}`);
            const timetableData = await timetableResponse.json();

            const todayName = today.toLocaleDateString('en-US', { weekday: 'long' }).toUpperCase();
            const todayClasses = timetableData.filter(t => t.dayOfWeek === todayName);

            document.getElementById('todayClasses').textContent = todayClasses.length || 0;

            const tbody = document.getElementById('todayScheduleBody');
            if (todayClasses.length === 0) {
                tbody.innerHTML = '<tr><td colspan="5" style="text-align:center;padding:32px;color:var(--text-muted);">No classes today 🎉</td></tr>';
            } else {
                tbody.innerHTML = todayClasses.map(t => `
                    <tr>
                        <td>${formatTime(t.startTime)} - ${formatTime(t.endTime)}</td>
                        <td><strong>${t.subjectName || '-'}</strong></td>
                        <td>${t.classroom || '-'}</td>
                        <td>${t.semester || '-'}</td>
                        <td><span class="badge ${t.substitute ? 'badge-warning' : 'badge-success'}">${t.substitute ? 'Substitute' : 'Regular'}</span></td>
                    </tr>
                `).join('');
            }

            // Load substitute classes count
            const substituteClasses = timetableData.filter(t => t.substitute && t.substituteFacultyId === currentFaculty.id);
            document.getElementById('substituteClasses').textContent = substituteClasses.length || 0;
        }
    } catch (error) {
        console.error('Error loading faculty dashboard:', error);
        showToast('Error', 'Failed to load dashboard data', 'error');
    }
}