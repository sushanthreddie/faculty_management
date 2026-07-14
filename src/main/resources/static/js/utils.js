// ===== GLOBAL FETCH INTERCEPTOR =====
(function() {
    const originalFetch = window.fetch;
    window.fetch = async function(url, options = {}) {
        const userStr = localStorage.getItem('user');
        options.headers = options.headers || {};

        const isApi = typeof url === 'string' && url.startsWith('/api/');
        if (isApi) {
            if (!options.headers['Content-Type'] && (options.method === 'POST' || options.method === 'PUT')) {
                options.headers['Content-Type'] = 'application/json';
            }
            if (userStr) {
                const user = JSON.parse(userStr);
                if (!options.headers['X-User-Role']) {
                    options.headers['X-User-Role'] = user.role;
                }
                if (!options.headers['X-User-Id']) {
                    options.headers['X-User-Id'] = String(user.id);
                }
            }
        }

        try {
            const response = await originalFetch(url, options);

            if (isApi) {
                if (response.status === 401) {
                    localStorage.removeItem('user');
                    window.location.href = '/login.html';
                } else if (response.status === 403) {
                    showToast('Access Denied', 'You do not have permission to access this resource.', 'error');
                    setTimeout(() => {
                        window.location.href = '/index.html';
                    }, 1500);
                }
            }
            return response;
        } catch (error) {
            console.error('Fetch interceptor network error:', error);
            throw error;
        }
    };
})();

// ===== SESSION TIMEOUT =====
(function() {
    const TIMEOUT_DURATION = 15 * 60 * 1000; // 15 minutes of inactivity
    let timeoutTimer;

    function resetTimer() {
        clearTimeout(timeoutTimer);
        timeoutTimer = setTimeout(logoutUser, TIMEOUT_DURATION);
    }

    function logoutUser() {
        const user = localStorage.getItem('user');
        if (user) {
            localStorage.removeItem('user');
            showToast('Session Expired', 'You have been logged out due to inactivity', 'warning');
            setTimeout(() => {
                window.location.href = '/login.html';
            }, 1000);
        }
    }

    if (localStorage.getItem('user')) {
        window.addEventListener('load', resetTimer);
        document.addEventListener('mousemove', resetTimer);
        document.addEventListener('keypress', resetTimer);
        document.addEventListener('click', resetTimer);
        document.addEventListener('scroll', resetTimer);
        resetTimer();
    }
})();

// ===== TOAST SYSTEM =====
function showToast(title, message, type = 'info') {
    const container = document.getElementById('toastContainer');
    const icons = {
        success: '✅',
        error: '❌',
        warning: '⚠️',
        info: 'ℹ️'
    };

    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `
        <div class="toast-icon">${icons[type] || icons.info}</div>
        <div class="toast-content">
            <div class="toast-title">${title}</div>
            <div class="toast-message">${message}</div>
        </div>
    `;

    container.appendChild(toast);

    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateX(100%)';
        setTimeout(() => toast.remove(), 300);
    }, 5000);
}

// ===== CONFIRMATION =====
function confirmAction(message) {
    return new Promise((resolve) => {
        const confirmed = window.confirm(message);
        resolve(confirmed);
    });
}

// ===== API HELPERS =====
async function apiFetch(url, options = {}) {
    const defaultOptions = {
        headers: {
            'Content-Type': 'application/json',
        }
    };
    const mergedOptions = { ...defaultOptions, ...options };

    try {
        const response = await fetch(url, mergedOptions);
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

// ===== FORMAT HELPERS =====
function formatDate(date) {
    if (!date) return '-';
    const d = new Date(date);
    return d.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });
}

function formatDateTime(date) {
    if (!date) return '-';
    const d = new Date(date);
    return d.toLocaleString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

function formatTime(time) {
    if (!time) return '-';
    if (typeof time === 'string') {
        const parts = time.split(':');
        if (parts.length >= 2) {
            const date = new Date();
            date.setHours(parseInt(parts[0]), parseInt(parts[1]));
            return date.toLocaleTimeString('en-US', {
                hour: '2-digit',
                minute: '2-digit'
            });
        }
        return time;
    }
    if (time.hours !== undefined) {
        const date = new Date();
        date.setHours(time.hours, time.minutes || 0);
        return date.toLocaleTimeString('en-US', {
            hour: '2-digit',
            minute: '2-digit'
        });
    }
    return time;
}

// ===== BADGE HELPERS =====
function getStatusBadge(status) {
    const map = {
        'PENDING': 'badge-warning',
        'APPROVED': 'badge-success',
        'REJECTED': 'badge-danger',
        'CANCELLED': 'badge-info',
        'PRESENT': 'badge-success',
        'ABSENT': 'badge-danger',
        'LEAVE': 'badge-warning',
        'ACTIVE': 'badge-success',
        'INACTIVE': 'badge-danger',
        'ON_LEAVE': 'badge-warning'
    };
    return map[status] || 'badge-info';
}

// ===== DEBOUNCE =====
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// ===== LOAD DROPDOWNS =====
async function loadDepartmentsForDropdown(selectId) {
    try {
        const data = await apiFetch('/api/departments');
        const select = document.getElementById(selectId);
        if (!select) return;

        select.innerHTML = '<option value="">All Departments</option>';
        data.forEach(dept => {
            const option = document.createElement('option');
            option.value = dept.id;
            option.textContent = dept.name;
            select.appendChild(option);
        });
        return data;
    } catch (error) {
        console.error('Error loading departments:', error);
        return [];
    }
}

async function loadFacultyForDropdown(selectId) {
    try {
        const data = await apiFetch('/api/faculty');
        const select = document.getElementById(selectId);
        if (!select) return;

        select.innerHTML = '<option value="">All Faculty</option>';
        data.forEach(faculty => {
            const option = document.createElement('option');
            option.value = faculty.id;
            option.textContent = faculty.name;
            select.appendChild(option);
        });
        return data;
    } catch (error) {
        console.error('Error loading faculty:', error);
        return [];
    }
}

// ===== EXPORT HELPERS =====
function exportToCSV(data, filename) {
    if (!data || data.length === 0) {
        showToast('No Data', 'No data to export', 'warning');
        return;
    }

    const headers = Object.keys(data[0]);
    const csv = [
        headers.join(','),
        ...data.map(row => headers.map(h => {
            const val = (row[h] || '').toString().replace(/"/g, '""');
            return `"${val}"`;
        }).join(','))
    ].join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${filename}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    showToast('Export Complete', 'Data exported successfully', 'success');
}

// ===== PAGINATION RENDERER =====
function renderPagination(totalPages, containerId, onPageClick, currentPage) {
    const container = document.getElementById(containerId);
    if (!container) return;

    if (totalPages <= 1) {
        container.innerHTML = '';
        return;
    }

    let html = '';
    html += `<button ${currentPage === 0 ? 'disabled' : ''} onclick="window.currentPage = ${currentPage - 1}; ${onPageClick}();">←</button>`;
    for (let i = 0; i < totalPages; i++) {
        html += `<button class="${i === currentPage ? 'active' : ''}" onclick="window.currentPage = ${i}; ${onPageClick}();">${i + 1}</button>`;
    }
    html += `<button ${currentPage >= totalPages - 1 ? 'disabled' : ''} onclick="window.currentPage = ${currentPage + 1}; ${onPageClick}();">→</button>`;
    container.innerHTML = html;
}