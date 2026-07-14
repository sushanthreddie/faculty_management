function renderDashboard(container) {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    const isAdmin = user.role === 'Administrator';

    container.innerHTML = `
        <!-- Stats Grid -->
        <div class="stats-grid" id="dashboardStatsGrid">
            <div class="stat-card">
                <div class="stat-header">
                    <span class="stat-label">Total Faculty</span>
                    <div class="stat-icon blue">
                        <i data-lucide="users"></i>
                    </div>
                </div>
                <div class="stat-value" id="totalFaculty">-</div>
                <div class="stat-change">Registered instructors</div>
            </div>
            
            <div class="stat-card">
                <div class="stat-header">
                    <span class="stat-label">Departments</span>
                    <div class="stat-icon purple">
                        <i data-lucide="building-2"></i>
                    </div>
                </div>
                <div class="stat-value" id="totalDepartments">-</div>
                <div class="stat-change">Academic programs</div>
            </div>
            
            <div class="stat-card">
                <div class="stat-header">
                    <span class="stat-label">Subjects</span>
                    <div class="stat-icon green">
                        <i data-lucide="graduation-cap"></i>
                    </div>
                </div>
                <div class="stat-value" id="totalSubjects">-</div>
                <div class="stat-change">Courses in curriculum</div>
            </div>
            
            <div class="stat-card">
                <div class="stat-header">
                    <span class="stat-label">Present Today</span>
                    <div class="stat-icon teal">
                        <i data-lucide="check-circle"></i>
                    </div>
                </div>
                <div class="stat-value" id="presentToday">-</div>
                <div class="stat-change" id="presentRate">Attendance rate</div>
            </div>
            
            <div class="stat-card">
                <div class="stat-header">
                    <span class="stat-label">Absent Today</span>
                    <div class="stat-icon red">
                        <i data-lucide="x-circle"></i>
                    </div>
                </div>
                <div class="stat-value" id="absentToday">-</div>
                <div class="stat-change">Faculty not on duty</div>
            </div>
            
            <div class="stat-card">
                <div class="stat-header">
                    <span class="stat-label">Pending Leaves</span>
                    <div class="stat-icon orange">
                        <i data-lucide="file-text"></i>
                    </div>
                </div>
                <div class="stat-value" id="pendingLeaves">-</div>
                <div class="stat-change">Awaiting decision</div>
            </div>
            
            <div class="stat-card">
                <div class="stat-header">
                    <span class="stat-label">Substitute Classes</span>
                    <div class="stat-icon blue">
                        <i data-lucide="shuffle"></i>
                    </div>
                </div>
                <div class="stat-value" id="substituteClasses">-</div>
                <div class="stat-change">Assigned coverages</div>
            </div>
            
            <div class="stat-card">
                <div class="stat-header">
                    <span class="stat-label">Notifications</span>
                    <div class="stat-icon orange">
                        <i data-lucide="bell"></i>
                    </div>
                </div>
                <div class="stat-value" id="unreadNotifications">-</div>
                <div class="stat-change">Unread messages</div>
            </div>
        </div>

        <!-- Dashboard Layout Grid -->
        <div style="display: grid; grid-template-columns: 2fr 1fr; gap: 24px; align-items: start;" class="dashboard-layout">
            <!-- Left Side: Schedules and Availability -->
            <div style="display: flex; flex-direction: column; gap: 24px;">
                <!-- Today's Schedule -->
                <div class="card">
                    <div class="card-header">
                        <h3>Today's Classes Schedule</h3>
                        <button class="btn btn-secondary btn-sm" onclick="navigateToPage('timetable')">Full Timetable</button>
                    </div>
                    <div class="card-body" style="padding: 0;">
                        <div class="table-wrapper" style="border: none;">
                            <table class="data-table">
                                <thead>
                                    <tr>
                                        <th>Time Slot</th>
                                        <th>Subject</th>
                                        <th>Faculty</th>
                                        <th>Room</th>
                                        <th>Semester / Sec</th>
                                        <th>Type</th>
                                    </tr>
                                </thead>
                                <tbody id="todayScheduleTable">
                                    <tr><td colspan="6" style="text-align: center; padding: 24px; color: var(--text-muted);">Loading today's schedule...</td></tr>
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>

                <!-- Faculty Availability -->
                <div class="card">
                    <div class="card-header">
                        <h3>Faculty Availability Status</h3>
                        <button class="btn btn-secondary btn-sm" onclick="navigateToPage('faculty')">Faculty Directory</button>
                    </div>
                    <div class="card-body" style="padding: 0;">
                        <div class="table-wrapper" style="border: none;">
                            <table class="data-table">
                                <thead>
                                    <tr>
                                        <th>Faculty Member</th>
                                        <th>Department</th>
                                        <th>Designation</th>
                                        <th>Status Today</th>
                                    </tr>
                                </thead>
                                <tbody id="facultyAvailabilityTable">
                                    <tr><td colspan="4" style="text-align: center; padding: 24px; color: var(--text-muted);">Loading availability...</td></tr>
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Right Side: Quick Actions, Upcoming, and Recent Activities -->
            <div style="display: flex; flex-direction: column; gap: 24px;">
                <!-- Quick Actions Card -->
                <div class="card">
                    <div class="card-header">
                        <h3>Quick Actions</h3>
                    </div>
                    <div class="card-body" style="display: flex; flex-direction: column; gap: 10px;">
                        ${isAdmin ? `
                            <button class="btn btn-primary" style="width: 100%; text-align: left;" onclick="showAddFacultyForm()">
                                <i data-lucide="user-plus"></i> Add Faculty Member
                            </button>
                            <button class="btn btn-success" style="width: 100%; text-align: left;" onclick="showMarkAttendanceForm()">
                                <i data-lucide="clipboard-check"></i> Record Attendance
                            </button>
                            <button class="btn btn-outline" style="width: 100%; text-align: left;" onclick="showAddTimetableForm()">
                                <i data-lucide="calendar"></i> Add Timetable Slot
                            </button>
                        ` : `
                            <button class="btn btn-primary" style="width: 100%; text-align: left;" onclick="showApplyLeaveForm()">
                                <i data-lucide="file-plus"></i> Apply for Leave
                            </button>
                        `}
                        <button class="btn btn-secondary" style="width: 100%; text-align: left;" onclick="navigateToPage('leaves')">
                            <i data-lucide="file-text"></i> View Leave Requests
                        </button>
                    </div>
                </div>

                <!-- Recent System Activities -->
                <div class="card">
                    <div class="card-header">
                        <h3>Recent Activities & Logs</h3>
                    </div>
                    <div class="card-body" style="padding: 0;">
                        <div id="recentActivitiesList" style="max-height: 300px; overflow-y: auto; padding: 12px 16px;">
                            <div style="text-align: center; padding: 20px; color: var(--text-muted);">Loading activities...</div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;

    loadDashboardData();
}

async function loadDashboardData() {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    const todayStr = new Date().toISOString().split('T')[0];
    const todayDay = new Date().toLocaleDateString('en-US', { weekday: 'long' }).toUpperCase(); // e.g. "FRIDAY"

    // 1. Load Total Faculty Count
    try {
        const faculty = await apiFetch('/api/faculty');
        document.getElementById('totalFaculty').textContent = faculty.length || 0;
        
        // Load Faculty Availability Table
        loadFacultyAvailability(faculty);
    } catch (e) {
        document.getElementById('totalFaculty').textContent = 'Error';
    }

    // 2. Load Departments Count
    try {
        const departments = await apiFetch('/api/departments');
        document.getElementById('totalDepartments').textContent = departments.length || 0;
    } catch (e) {
        document.getElementById('totalDepartments').textContent = 'Error';
    }

    // 3. Load Subjects Count
    try {
        const subjects = await apiFetch('/api/subjects?page=0&size=1000');
        document.getElementById('totalSubjects').textContent = subjects.totalElements || 0;
    } catch (e) {
        document.getElementById('totalSubjects').textContent = 'Error';
    }

    // 4. Load Leaves Count & Pending count
    try {
        const leaves = await apiFetch('/api/leaves');
        const pending = leaves.filter(l => l.status === 'PENDING').length;
        document.getElementById('pendingLeaves').textContent = pending;
    } catch (e) {
        document.getElementById('pendingLeaves').textContent = 'Error';
    }

    // 5. Load Today's Attendance stats
    try {
        const attendance = await apiFetch(`/api/attendance?date=${todayStr}`);
        const present = attendance.filter(a => a.status === 'PRESENT').length;
        const absent = attendance.filter(a => a.status === 'ABSENT').length;
        
        document.getElementById('presentToday').textContent = present;
        document.getElementById('absentToday').textContent = absent;

        const totalMarked = present + absent;
        if (totalMarked > 0) {
            const rate = Math.round((present / totalMarked) * 100);
            document.getElementById('presentRate').textContent = `${rate}% present rate`;
        } else {
            document.getElementById('presentRate').textContent = 'No attendance recorded today';
        }
    } catch (e) {
        document.getElementById('presentToday').textContent = '0';
        document.getElementById('absentToday').textContent = '0';
        document.getElementById('presentRate').textContent = 'Status unavailable';
    }

    // 6. Load Timetable Coverages & Today's schedule
    try {
        const timetable = await apiFetch('/api/timetable');
        
        // Count substitute classes
        const subs = timetable.filter(t => t.substitute).length;
        document.getElementById('substituteClasses').textContent = subs;

        // Render today's classes schedule
        // Filter timetable entries for today's day of week
        const todayClasses = timetable.filter(t => t.dayOfWeek === todayDay);
        
        // Sort by start time
        todayClasses.sort((a, b) => a.startTime.localeCompare(b.startTime));

        const tbody = document.getElementById('todayScheduleTable');
        if (todayClasses.length === 0) {
            tbody.innerHTML = `
                <tr><td colspan="6" style="text-align: center; padding: 24px; color: var(--text-muted);">
                    <div style="font-size: 24px; margin-bottom: 8px;">🎉</div>
                    No classes scheduled for today (${todayDay.charAt(0) + todayDay.slice(1).toLowerCase()})
                </td></tr>
            `;
        } else {
            tbody.innerHTML = todayClasses.map(c => `
                <tr>
                    <td><strong>${formatTime(c.startTime)} - ${formatTime(c.endTime)}</strong></td>
                    <td>${c.subjectName}</td>
                    <td>
                        ${c.substitute ? `<span style="text-decoration: line-through; color: var(--text-muted);">${c.facultyName}</span> <i data-lucide="arrow-right" style="width: 12px; height: 12px; vertical-align: middle;"></i> <strong class="badge badge-warning">${c.substituteFacultyName}</strong>` : c.facultyName}
                    </td>
                    <td><span class="badge badge-secondary">${c.classroom}</span></td>
                    <td>Sem ${c.semester} - Sec ${c.section || 'A'}</td>
                    <td>
                        ${c.substitute ? '<span class="badge badge-danger">Substitute Cover</span>' : '<span class="badge badge-success">Regular</span>'}
                    </td>
                </tr>
            `).join('');
            if (typeof lucide !== 'undefined') {
                lucide.createIcons();
            }
        }
    } catch (e) {
        document.getElementById('substituteClasses').textContent = '0';
        document.getElementById('todayScheduleTable').innerHTML = `
            <tr><td colspan="6" style="text-align: center; padding: 24px; color: var(--danger);">Failed to load schedule</td></tr>
        `;
    }

    // 7. Load Notifications & Recent Activities
    try {
        const notifications = await apiFetch(`/api/notifications/user/${user.username || 'admin'}`);
        
        // Set count
        const unread = notifications.filter(n => !n.read).length;
        document.getElementById('unreadNotifications').textContent = unread;

        // Render recent activities
        const recentList = document.getElementById('recentActivitiesList');
        if (notifications.length === 0) {
            recentList.innerHTML = `<div style="text-align: center; padding: 20px; color: var(--text-muted);">No recent activity logged</div>`;
        } else {
            recentList.innerHTML = notifications.slice(0, 5).map(n => `
                <div style="display: flex; gap: 12px; align-items: start; padding: 10px 0; border-bottom: 1px solid var(--border-color);">
                    <div style="padding: 6px; border-radius: 50%; background: ${n.read ? 'var(--bg-hover)' : 'var(--primary-bg)'}; color: ${n.read ? 'var(--text-muted)' : 'var(--primary)'};">
                        <i data-lucide="${getNotificationIconName(n.type)}" style="width: 14px; height: 14px;"></i>
                    </div>
                    <div style="flex: 1; min-width: 0;">
                        <h4 style="font-size: 12.5px; font-weight: 600; color: #0F172A; margin: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${n.title}</h4>
                        <p style="font-size: 11.5px; color: var(--text-secondary); margin: 2px 0 0 0; line-height: 1.3;">${n.message}</p>
                        <span style="font-size: 10px; color: var(--text-muted); display: block; margin-top: 4px;">${formatDateTime(n.createdAt)}</span>
                    </div>
                </div>
            `).join('');
            if (typeof lucide !== 'undefined') {
                lucide.createIcons();
            }
        }
    } catch (e) {
        document.getElementById('unreadNotifications').textContent = '0';
        document.getElementById('recentActivitiesList').innerHTML = `<div style="text-align: center; padding: 20px; color: var(--danger);">Failed to load recent activities</div>`;
    }
}

async function loadFacultyAvailability(facultyList) {
    const todayStr = new Date().toISOString().split('T')[0];
    const tbody = document.getElementById('facultyAvailabilityTable');

    try {
        // Fetch today's attendance logs
        const attendance = await apiFetch(`/api/attendance?date=${todayStr}`);
        
        if (facultyList.length === 0) {
            tbody.innerHTML = `<tr><td colspan="4" style="text-align: center; padding: 20px; color: var(--text-muted);">No faculty registered</td></tr>`;
            return;
        }

        // Map attendance status by faculty ID
        const attStatusMap = {};
        attendance.forEach(a => {
            attStatusMap[a.facultyId] = a.status; // PRESENT, ABSENT, LEAVE
        });

        // Slice first 5 faculty members to show in the list
        const showFaculty = facultyList.slice(0, 5);

        tbody.innerHTML = showFaculty.map(f => {
            const status = attStatusMap[f.id] || f.status || 'ACTIVE'; // Fallback to database status (ON_LEAVE, ACTIVE, etc.)
            let badgeClass = 'badge-success';
            let label = 'Available';

            if (status === 'ABSENT') {
                badgeClass = 'badge-danger';
                label = 'Absent';
            } else if (status === 'LEAVE' || status === 'ON_LEAVE') {
                badgeClass = 'badge-warning';
                label = 'On Leave';
            } else if (status === 'INACTIVE') {
                badgeClass = 'badge-secondary';
                label = 'Inactive';
            }

            return `
                <tr>
                    <td><strong>${f.name}</strong></td>
                    <td>${f.departmentName || 'General'}</td>
                    <td>${f.designation}</td>
                    <td><span class="badge ${badgeClass}">${label}</span></td>
                </tr>
            `;
        }).join('');
    } catch (e) {
        tbody.innerHTML = `<tr><td colspan="4" style="text-align: center; padding: 20px; color: var(--danger);">Failed to load faculty status</td></tr>`;
    }
}

function getNotificationIconName(type) {
    switch (type) {
        case 'LEAVE_APPROVED': return 'check-circle';
        case 'LEAVE_REJECTED': return 'x-circle';
        case 'SUBSTITUTE_ASSIGNED': return 'shuffle';
        case 'TIMETABLE_UPDATED': return 'calendar';
        case 'MEETING': return 'users';
        case 'ANNOUNCEMENT': return 'megaphone';
        default: return 'bell';
    }
}

function navigateToPage(page) {
    const navItem = document.querySelector(`.nav-item[data-page="${page}"]`);
    if (navItem) navItem.click();
}