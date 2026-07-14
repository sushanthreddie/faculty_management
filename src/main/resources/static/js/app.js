// Main Application Controller
document.addEventListener('DOMContentLoaded', function() {
    // Check authentication
    const user = JSON.parse(localStorage.getItem('user') || 'null');
    if (!user) {
        window.location.href = '/login.html';
        return;
    }

    // Set user info
    document.getElementById('userName').textContent = user.facultyName || user.username || 'User';
    document.getElementById('userRole').textContent = user.role || 'User';
    document.getElementById('userAvatar').textContent = (user.facultyName || user.username || 'U')[0].toUpperCase();

    // Build role-based sidebar
    buildSidebar(user);

    // Navigation
    const navItems = document.querySelectorAll('.nav-item[data-page]');
    const pageTitle = document.getElementById('pageTitle');
    const pageSubtitle = document.getElementById('pageSubtitle');
    const pageContent = document.getElementById('pageContent');

    const pageInfo = {
        dashboard: {
            title: user.role === 'ADMIN' ? 'Admin Dashboard' : 'Faculty Dashboard',
            subtitle: user.role === 'ADMIN' ?
                'Overview of faculty management' :
                'Your academic overview'
        },
        faculty: { title: 'Faculty Management', subtitle: 'Manage faculty members' },
        departments: { title: 'Department Management', subtitle: 'Manage academic departments' },
        subjects: { title: 'Subject Management', subtitle: 'Manage courses and subjects' },
        timetable: { title: 'Timetable', subtitle: 'Weekly class schedule' },
        attendance: { title: 'Attendance', subtitle: 'Mark and track attendance' },
        leaves: { title: 'Leave Management', subtitle: 'Manage leave requests' },
        substitute: { title: 'Substitute Faculty', subtitle: 'Manage substitute assignments' },
        register: { title: 'Register Faculty', subtitle: 'Add new faculty members' },
        reports: { title: 'Reports', subtitle: 'View and export reports' },
        profile: { title: 'Profile', subtitle: 'Your personal and professional details' }
    };

    function navigateTo(page) {
        // Check if user has access to this page
        const navItem = document.querySelector(`.nav-item[data-page="${page}"]`);
        if (!navItem) {
            showToast('Access Denied', 'You do not have permission to access this page', 'error');
            return;
        }

        // Update active state
        navItems.forEach(item => item.classList.remove('active'));
        navItem.classList.add('active');

        // Update header
        const info = pageInfo[page] || pageInfo.dashboard;
        pageTitle.textContent = info.title;
        pageSubtitle.textContent = info.subtitle;

        // Render page based on role
        switch(page) {
            case 'dashboard':
                if (user.role === 'ADMIN') {
                    if (typeof renderAdminDashboard === 'function') renderAdminDashboard(pageContent);
                } else {
                    if (typeof renderFacultyDashboard === 'function') renderFacultyDashboard(pageContent);
                }
                break;
            case 'faculty':
                if (typeof renderFaculty === 'function') renderFaculty(pageContent);
                break;
            case 'departments':
                if (typeof renderDepartments === 'function') renderDepartments(pageContent);
                break;
            case 'subjects':
                if (typeof renderSubjectsModule === 'function') renderSubjectsModule(pageContent);
                break;
            case 'timetable':
                if (typeof renderTimetableModule === 'function') renderTimetableModule(pageContent);
                break;
            case 'attendance':
                if (typeof renderAttendanceModule === 'function') renderAttendanceModule(pageContent);
                break;
            case 'leaves':
                if (typeof renderLeaveModule === 'function') renderLeaveModule(pageContent);
                break;
            case 'substitute':
                if (typeof renderSubstituteModule === 'function') renderSubstituteModule(pageContent);
                break;
            case 'register':
                if (typeof renderRegisterModule === 'function') renderRegisterModule(pageContent);
                break;
            case 'reports':
                if (typeof renderReportsModule === 'function') renderReportsModule(pageContent);
                break;
            case 'profile':
                if (typeof renderProfileModule === 'function') renderProfileModule(pageContent);
                break;
            default:
                pageContent.innerHTML = `
                    <div class="empty-state">
                        <div class="empty-icon">📄</div>
                        <h3>Page not found</h3>
                        <p>The requested page does not exist</p>
                    </div>
                `;
        }

        if (typeof lucide !== 'undefined') {
            lucide.createIcons();
        }

        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    // Build sidebar with role-based items
    function buildSidebar(user) {
        const sidebarNav = document.querySelector('.sidebar-nav');
        const isAdmin = user && user.role === 'ADMIN';

        // Clear existing nav items (keep nav-section-label)
        const navLabels = sidebarNav.querySelectorAll('.nav-section-label');
        const navItems = sidebarNav.querySelectorAll('.nav-item:not(#logoutBtn)');
        navItems.forEach(item => item.remove());

        // Define nav items based on role
        const mainNavItems = [
            { page: 'dashboard', label: 'Dashboard', icon: '📊' }
        ];

        const adminNavItems = [
            { page: 'faculty', label: 'Faculty', icon: '👨‍🏫' },
            { page: 'departments', label: 'Departments', icon: '🏛️' },
            { page: 'subjects', label: 'Subjects', icon: '📚' }
        ];

        const academicNavItems = [
            { page: 'timetable', label: 'Timetable', icon: '📅' },
            { page: 'attendance', label: 'Attendance', icon: '✅' },
            { page: 'leaves', label: 'Leave Management', icon: '🏖️' }
        ];

        const adminOnlyNavItems = [
            { page: 'substitute', label: 'Substitute Faculty', icon: '🔄' },
            { page: 'register', label: 'Register Faculty', icon: '📝' },
            { page: 'reports', label: 'Reports', icon: '📊' }
        ];

        const profileNavItems = [
            { page: 'profile', label: 'Profile', icon: '👤' }
        ];

        // Build sections
        const sections = [
            { label: 'Main', items: mainNavItems },
            { label: 'Management', items: isAdmin ? adminNavItems : [] },
            { label: 'Academic', items: academicNavItems },
            { label: 'Administration', items: isAdmin ? adminOnlyNavItems : [] },
            { label: 'Account', items: profileNavItems }
        ];

        // Rebuild sidebar
        let newHTML = '';
        sections.forEach(section => {
            if (section.items.length === 0) return;
            newHTML += `<div class="nav-section-label">${section.label}</div>`;
            section.items.forEach(item => {
                newHTML += `
                    <button class="nav-item" data-page="${item.page}">
                        ${item.icon}
                        ${item.label}
                    </button>
                `;
            });
        });

        // Insert before sidebar-footer
        const sidebarFooter = document.querySelector('.sidebar-footer');
        const tempDiv = document.createElement('div');
        tempDiv.innerHTML = newHTML;
        while (tempDiv.firstChild) {
            sidebarNav.insertBefore(tempDiv.firstChild, sidebarFooter);
        }

        // Update nav items reference
        const newNavItems = document.querySelectorAll('.nav-item[data-page]');
        newNavItems.forEach(item => {
            item.addEventListener('click', () => {
                navigateTo(item.dataset.page);
            });
        });

        // Set active state for dashboard by default
        const dashboardItem = document.querySelector('.nav-item[data-page="dashboard"]');
        if (dashboardItem) dashboardItem.classList.add('active');
    }

    // Nav item click handlers (initial)
    navItems.forEach(item => {
        item.addEventListener('click', () => {
            navigateTo(item.dataset.page);
        });
    });

    // Load initial page
    navigateTo('dashboard');

    // Logout
    document.getElementById('logoutBtn').addEventListener('click', async () => {
        if (confirm('Are you sure you want to sign out?')) {
            try {
                await fetch('/api/auth/logout', { method: 'POST' });
                localStorage.removeItem('user');
                showToast('Signed Out', 'You have been signed out successfully', 'success');
                setTimeout(() => window.location.href = '/login.html', 500);
            } catch (error) {
                showToast('Error', 'Failed to sign out', 'error');
            }
        }
    });

    // Mobile menu
    document.getElementById('menuToggle').addEventListener('click', () => {
        document.getElementById('sidebar').classList.toggle('active');
    });

    document.addEventListener('click', (e) => {
        const sidebar = document.getElementById('sidebar');
        const toggle = document.getElementById('menuToggle');
        if (window.innerWidth <= 768 &&
            !sidebar.contains(e.target) &&
            !toggle.contains(e.target)) {
            sidebar.classList.remove('active');
        }
    });

    // Global search
    document.getElementById('globalSearch').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            const query = e.target.value.trim();
            if (query) {
                const facultyNav = document.querySelector('[data-page="faculty"]');
                if (facultyNav) {
                    facultyNav.click();
                    setTimeout(() => {
                        const searchInput = document.getElementById('facultySearch');
                        if (searchInput) {
                            searchInput.value = query;
                            searchInput.dispatchEvent(new Event('input'));
                        }
                    }, 300);
                }
            }
        }
    });

    if (typeof initNotifications === 'function') {
        initNotifications();
    }

    console.log('🎓 FacultyHub initialized - Role:', user.role);
});

function showModal(title, content) {
    document.getElementById('modalTitle').textContent = title;
    document.getElementById('modalBody').innerHTML = content;
    document.getElementById('modalOverlay').classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closeModal() {
    document.getElementById('modalOverlay').classList.remove('active');
    document.body.style.overflow = '';
}

document.getElementById('modalClose').addEventListener('click', closeModal);
document.getElementById('modalOverlay').addEventListener('click', (e) => {
    if (e.target === e.currentTarget) closeModal();
});

document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeModal();
});