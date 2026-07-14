// Notification System
let notificationInterval = null;

function initNotifications() {
    loadNotifications();

    // Toggle dropdown
    document.getElementById('notificationBtn').addEventListener('click', (e) => {
        e.stopPropagation();
        const dropdown = document.getElementById('notificationDropdown');
        dropdown.classList.toggle('show');
        if (dropdown.classList.contains('show')) {
            loadNotifications();
        }
    });

    // Close dropdown on click outside
    document.addEventListener('click', () => {
        document.getElementById('notificationDropdown').classList.remove('show');
    });

    // Mark all as read
    document.getElementById('markAllRead').addEventListener('click', async () => {
        const user = JSON.parse(localStorage.getItem('user') || '{}');
        try {
            await fetch(`/api/notifications/user/${user.username}/read-all`, {
                method: 'PUT'
            });
            loadNotifications();
            updateBadge();
        } catch (error) {
            console.error('Error marking all as read:', error);
        }
    });

    // Auto refresh every 30 seconds
    notificationInterval = setInterval(() => {
        updateBadge();
    }, 30000);
}

async function loadNotifications() {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    if (!user.username) return;

    try {
        const response = await fetch(`/api/notifications/user/${user.username}`);
        const notifications = await response.json();
        renderNotifications(notifications);
        updateBadge();
    } catch (error) {
        console.error('Error loading notifications:', error);
    }
}

function renderNotifications(notifications) {
    const list = document.getElementById('notificationList');

    if (!notifications || notifications.length === 0) {
        list.innerHTML = `
            <div class="empty-state" style="padding:32px 20px;">
                <div style="font-size:32px;margin-bottom:8px;">🔔</div>
                <p style="color:var(--text-secondary);font-size:14px;">No notifications</p>
            </div>
        `;
        return;
    }

    list.innerHTML = notifications.map(n => `
        <div class="notification-item ${n.read ? '' : 'unread'}" data-id="${n.id}" onclick="markNotificationRead(${n.id})">
            <div class="title">${n.title}</div>
            <div class="message">${n.message}</div>
            <div class="time">${formatDateTime(n.createdAt)}</div>
        </div>
    `).join('');
}

async function markNotificationRead(id) {
    try {
        await fetch(`/api/notifications/${id}/read`, {
            method: 'PUT'
        });
        loadNotifications();
        updateBadge();
    } catch (error) {
        console.error('Error marking notification as read:', error);
    }
}

async function updateBadge() {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    if (!user.username) return;

    try {
        const response = await fetch(`/api/notifications/user/${user.username}/count`);
        const count = await response.json();
        const badge = document.getElementById('notificationBadge');
        if (count > 0) {
            badge.textContent = count;
            badge.style.display = 'flex';
        } else {
            badge.style.display = 'none';
        }
    } catch (error) {
        console.error('Error updating badge:', error);
    }
}