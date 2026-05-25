import { useEffect, useState } from 'react';
import * as notificationService from '@/services/notificationService';

/**
 * Debug component - shows raw notification data structure
 * Remove after testing
 */
export default function NotificationDebug() {
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    const loadNotifs = async () => {
      try {
        const data = await notificationService.getMyNotifications();
        console.log('🔍 [NotificationDebug] Raw API Response:', data);
        setNotifications(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error('🔍 [NotificationDebug] Error:', err);
      }
    };

    loadNotifs();
  }, []);

  if (notifications.length === 0) {
    return null;
  }

  return (
    <div style={{
      position: 'fixed',
      bottom: 20,
      right: 20,
      width: 400,
      maxHeight: 600,
      background: '#1e1e1e',
      color: '#00ff00',
      padding: 16,
      borderRadius: 8,
      fontSize: 11,
      fontFamily: 'monospace',
      overflowY: 'auto',
      zIndex: 9999,
      border: '1px solid #00ff00'
    }}>
      <div style={{ marginBottom: 8, fontWeight: 'bold' }}>
        📍 Notifications ({notifications.length})
      </div>
      {notifications.map((n, idx) => (
        <div key={idx} style={{ marginBottom: 16, padding: 8, background: '#2a2a2a', borderRadius: 4 }}>
          <div>[{idx}] Type: {n.type || 'N/A'}</div>
          <div>ID: {n.id || n.notificationId || 'N/A'}</div>
          <div>RelatedId: {n.relatedId || 'N/A'}</div>
          <div>RelatedType: {n.relatedType || 'N/A'}</div>
          <div>Title: {n.title || 'N/A'}</div>
          <div>Message: {n.message || 'N/A'}</div>
          <div>IsRead: {n.isRead || false}</div>
          <div style={{ marginTop: 8, fontSize: 10, wordBreak: 'break-all' }}>
            <pre style={{ margin: 0 }}>
              {JSON.stringify(n, null, 2)}
            </pre>
          </div>
        </div>
      ))}
    </div>
  );
}
