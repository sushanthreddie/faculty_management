import { useEffect, useRef, useState, useCallback } from 'react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { formatDateTime } from '../utils/format';
import { IconBell } from './Icons';

export default function NotificationBell() {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unread, setUnread] = useState(0);
  const wrapperRef = useRef(null);

  const loadNotifications = useCallback(async () => {
    if (!user?.username) return;
    try {
      const data = await api.get(`/api/notifications/user/${user.username}`);
      setNotifications(data || []);
      setUnread((data || []).filter((n) => !n.read).length);
    } catch {
      // silently ignore - notifications are non-critical
    }
  }, [user]);

  useEffect(() => {
    loadNotifications();
    const interval = setInterval(loadNotifications, 30000);
    return () => clearInterval(interval);
  }, [loadNotifications]);

  useEffect(() => {
    function handleClickOutside(e) {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setOpen(false);
      }
    }
    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, []);

  async function markRead(id) {
    try {
      await api.put(`/api/notifications/${id}/read`, {});
      loadNotifications();
    } catch {
      // ignore
    }
  }

  async function markAllRead() {
    if (!user?.username) return;
    try {
      await api.put(`/api/notifications/user/${user.username}/read-all`, {});
      loadNotifications();
    } catch {
      // ignore
    }
  }

  return (
    <div className="notification-wrapper" ref={wrapperRef}>
      <button
        className="notification-btn"
        aria-label="View Notifications"
        onClick={(e) => {
          e.stopPropagation();
          setOpen((o) => !o);
          if (!open) loadNotifications();
        }}
      >
        <IconBell />
        {unread > 0 && <span className="notification-badge">{unread}</span>}
      </button>
      <div className={`notification-dropdown ${open ? 'show' : ''}`}>
        <div className="notification-header">
          <span>Notifications</span>
          <button className="mark-all-read" onClick={markAllRead}>
            Mark all read
          </button>
        </div>
        <div className="notification-list">
          {notifications.length === 0 ? (
            <div className="empty-state-small">
              <p>No notifications</p>
            </div>
          ) : (
            notifications.map((n) => (
              <div
                key={n.id}
                className={`notification-item ${n.read ? '' : 'unread'}`}
                onClick={() => markRead(n.id)}
              >
                <div className="title">{n.title}</div>
                <div className="message">{n.message}</div>
                <div className="time">{formatDateTime(n.createdAt)}</div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
