// ===== AUTHENTICATION =====

function getCurrentUser() {
    const userStr = localStorage.getItem('user');
    return userStr ? JSON.parse(userStr) : null;
}

function getCurrentRole() {
    const user = getCurrentUser();
    return user ? user.role : null;
}

function isAdmin() {
    return getCurrentRole() === 'ADMIN';
}

function isFaculty() {
    return getCurrentRole() === 'FACULTY';
}

function isAuthenticated() {
    return getCurrentUser() !== null;
}

function logout() {
    localStorage.removeItem('user');
    window.location.href = '/login.html';
}

// ===== API FETCH WITH ROLE CHECK =====
async function apiFetch(url, options = {}) {
    const user = getCurrentUser();
    const defaultOptions = {
        headers: {
            'Content-Type': 'application/json',
            'X-User-Role': user ? user.role : 'GUEST',
            'X-User-Id': user ? user.id : ''
        }
    };
    const mergedOptions = { ...defaultOptions, ...options };

    try {
        const response = await fetch(url, mergedOptions);
        if (response.status === 403) {
            showToast('Access Denied', 'You do not have permission to access this resource', 'error');
            throw new Error('Access Denied');
        }
        if (!response.ok) {
            const error = await response.json().catch(() => ({}));
            throw new Error(error.message || `HTTP ${response.status}`);
        }
        return await response.json();
    } catch (error) {
        console.error('API Error:', error);
        throw error;
    }
}

// ===== ROLE-BASED NAVIGATION =====
function getRoleBasedNavItems() {
    const user = getCurrentUser();
    const isAdmin = user && user.role === 'ADMIN';

    const allNavItems = [
        { page: 'dashboard', label: 'Dashboard', icon: '📊', adminOnly: false },
        { page: 'faculty', label: 'Faculty', icon: '👨‍🏫', adminOnly: true },
        { page: 'departments', label: 'Departments', icon: '🏛️', adminOnly: true },
        { page: 'subjects', label: 'Subjects', icon: '📚', adminOnly: true },
        { page: 'timetable', label: 'Timetable', icon: '📅', adminOnly: false },
        { page: 'attendance', label: 'Attendance', icon: '✅', adminOnly: false },
        { page: 'leaves', label: 'Leave Management', icon: '🏖️', adminOnly: false },
        { page: 'substitute', label: 'Substitute Faculty', icon: '🔄', adminOnly: true },
        { page: 'register', label: 'Register Faculty', icon: '📝', adminOnly: true },
        { page: 'reports', label: 'Reports', icon: '📊', adminOnly: true },
        { page: 'profile', label: 'Profile', icon: '👤', adminOnly: false }
    ];

    return allNavItems.filter(item => !item.adminOnly || isAdmin);
}

function getRoleBasedTitle() {
    const user = getCurrentUser();
    if (user && user.role === 'ADMIN') {
        return 'Admin Dashboard';
    }
    return 'Faculty Dashboard';
}

function getRoleBasedSubtitle() {
    const user = getCurrentUser();
    if (user && user.role === 'ADMIN') {
        return 'Manage faculty, departments, and academic activities';
    }
    return 'View your classes, attendance, and leave requests';
}