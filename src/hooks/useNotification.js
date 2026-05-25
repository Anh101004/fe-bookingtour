import { useState, useCallback, useEffect } from 'react';
import * as notificationService from '@/services/notificationService';

export default function useNotification() {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Load all notifications
  const loadNotifications = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await notificationService.getMyNotifications();
      setNotifications(data || []);
    } catch (err) {
      console.error('Failed to load notifications:', err);
      setError(err.message);
      setNotifications([]);
    } finally {
      setLoading(false);
    }
  }, []);

  // Load unread notifications
  const loadUnread = useCallback(async () => {
    try {
      const data = await notificationService.getMyUnread();
      setNotifications(data || []);
    } catch (err) {
      console.error('Failed to load unread notifications:', err);
    }
  }, []);

  // Get unread count
  const updateUnreadCount = useCallback(async () => {
    try {
      const count = await notificationService.countUnread();
      setUnreadCount(count || 0);
    } catch (err) {
      console.error('Failed to get unread count:', err);
    }
  }, []);

  // Mark as read
  const markAsRead = useCallback(async (notificationId) => {
    try {
      await notificationService.markAsRead(notificationId);
      setNotifications(prev =>
        prev.map(n =>
          n.id === notificationId ? { ...n, isRead: true } : n
        )
      );
      updateUnreadCount();
    } catch (err) {
      console.error('Failed to mark as read:', err);
    }
  }, [updateUnreadCount]);

  // Mark all as read
  const markAllAsRead = useCallback(async () => {
    try {
      await notificationService.markAllAsRead();
      setNotifications(prev =>
        prev.map(n => ({ ...n, isRead: true }))
      );
      setUnreadCount(0);
    } catch (err) {
      console.error('Failed to mark all as read:', err);
    }
  }, []);

  // Delete notification
  const deleteNotification = useCallback(async (notificationId) => {
    try {
      await notificationService.deleteNotification(notificationId);
      setNotifications(prev =>
        prev.filter(n => n.id !== notificationId)
      );
      updateUnreadCount();
    } catch (err) {
      console.error('Failed to delete notification:', err);
    }
  }, [updateUnreadCount]);

  // Delete all notifications
  const deleteAll = useCallback(async () => {
    try {
      await notificationService.deleteAll();
      setNotifications([]);
      setUnreadCount(0);
    } catch (err) {
      console.error('Failed to delete all notifications:', err);
    }
  }, []);

  // Load notifications on mount
  useEffect(() => {
    loadNotifications();
    updateUnreadCount();

    // Poll for new notifications every 30 seconds
    const interval = setInterval(() => {
      updateUnreadCount();
    }, 30000);

    return () => clearInterval(interval);
  }, [loadNotifications, updateUnreadCount]);

  return {
    notifications,
    unreadCount,
    loading,
    error,
    loadNotifications,
    loadUnread,
    updateUnreadCount,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    deleteAll
  };
}
