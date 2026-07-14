// Admin Dashboard - Role-based dashboard for administrators

function renderAdminDashboard(container) {
    container.innerHTML = `
        <div class="stats-grid">
            <div class="stat-card">
                <div class="stat-header">
                    <span class="stat-label">Total Faculty</span>
                    <div class="stat-icon blue">
                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
                    </div>
                </div>
                <div class="stat-value" id="totalFaculty">-</div>
                <div class="stat-change">Active faculty members</div>
            </div>
            <div class="stat-card">
                <div class="stat-header">
                    <span class="stat-label">Departments</span>
                    <div class="stat-icon purple">
                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 21h18"/><path d="M5 21V7l8-4v18"/><path d="M19 21V11l-6-4"/></svg>
                    </div>
                </div>
                <div class="stat-value" id="totalDepartments">-</div>
                <div class="stat-change">Academic departments</div>
            </div>
            <div class="stat-card">
                <div class="stat-header">
                    <span class="stat-label">Pending Leaves</span>
                    <div class="stat-icon orange">
                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 2v4"/><path d="M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/></svg>
                    </div>
                </div>
                <div class="stat-value" id="pendingLeaves">-</div>
                <div class="stat-change">Awaiting approval</div>
            </div>
            <div class="stat-card">
                <div class="stat-header">
                    <span class="stat-label">Today's Classes</span>
                    <div class="stat-icon green">
                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="18" x="3" y="4" rx="2" ry="2"/><line x1="16" x2="16" y1="2" y2="6"/><line x1="8" x2="8" y1="2" y2="6"/><line x1="3" x2="21" y1="10" y2="10"/></svg>
                    </div>
                </div>
                <div class="stat-value" id="todayClasses">-</div>
                <div class="stat-change">Scheduled for today</div>
            </div>
        </div>

        <!-- Quick Actions -->
        <div class="card">
            <div class="card-header">
                <h3>⚡ Quick Actions</h3>
            </div>
            <div class="card-body">
                <div style="display:flex;gap:12px;flex-wrap:wrap;">
                    <button class="btn btn-primary" onclick="navigateToPage('register')">Register Faculty</button>
                    <button class="btn btn-success" onclick="navigateToPage('substitute')">Manage Substitute</button>
                    <button class="btn btn-secondary" onclick="navigateToPage('leaves')">Review Leaves</button>
                    <button class="btn btn-outline" onclick="navigateToPage('reports')">Generate Reports</button>
                </div>
            </div>
        </div>

        <!-- Recent Activity -->
        <div class="card">
            <div class="card-header">
                <h3>📋 Recent Activity</h3>
                <button class="btn btn-secondary btn-sm" onclick="refreshActivity()">Refresh</button>
            </div>
            <div class="card-body">
                <div id="recentActivity">
                    <p style="color:var(--text-muted);text-align:center;padding:20px;">Loading activity...</p>
                </div>
            </div>
        </div>
    `;

    loadAdminDashboardData();
}

async function loadAdminDashboardData() {
    try {
        // Load faculty count
        const facultyResponse = await fetch('/api/faculty');
        const facultyData = await facultyResponse.json();
        document.getElementById('totalFaculty').textContent = facultyData.length || 0;

        // Load departments
        const deptResponse = await fetch('/api/departments');
        const deptData = await deptResponse.json();
        document.getElementById('totalDepartments').textContent = deptData.length || 0;

        // Load pending leaves
        const leaveResponse = await fetch('/api/leaves/pending');
        const leaveData = await leaveResponse.json();
        document.getElementById('pendingLeaves').textContent = leaveData.length || 0;

        // Load today's classes
        const today = new Date().toLocaleDateString('en-US', { weekday: 'long' }).toUpperCase();
        const timetableResponse = await fetch(`/api/timetable/day/${today}`);
        const timetableData = await timetableResponse.json();
        document.getElementById('todayClasses').textContent = timetableData.length || 0;

        // Load recent activity (leave requests and registrations)
        const activityHtml = `
            <div style="display:flex;flex-direction:column;gap:12px;">
                ${leaveData.slice(0, 5).map(l => `
                    <div style="display:flex;justify-content:space-between;align-items:center;padding:8px 0;border-bottom:1px solid var(--border-color);">
                        <div>
                            <strong>${l.facultyName || 'Unknown'}</strong>
                            <span style="color:var(--text-muted);font-size:13px;">applied for leave</span>
                            <span style="font-size:12px;color:var(--text-muted);">${formatDate(l.startDate)} - ${formatDate(l.endDate)}</span>
                        </div>
                        <span class="badge badge-warning">${l.status}</span>
                    </div>
                `).join('')}
                ${leaveData.length === 0 ? '<p style="color:var(--text-muted);text-align:center;padding:12px;">No recent activity</p>' : ''}
            </div>
        `;
        document.getElementById('recentActivity').innerHTML = activityHtml;

    } catch (error) {
        console.error('Error loading admin dashboard:', error);
        showToast('Error', 'Failed to load dashboard data', 'error');
    }
}

function refreshActivity() {
    loadAdminDashboardData();
}