import { API_BASE_URL, TOKEN_KEY } from '@/constants/appConstants';

const getAuthHeader = () => {
  const token = localStorage.getItem(TOKEN_KEY);
  return token ? { Authorization: `Bearer ${token}` } : {};
};

const handleResponse = async (response) => {
  try {
    const data = await response.json();
    console.log('[Notification API Response]', response.status, data);
    if (!response.ok) {
      throw new Error(data.message || 'Lỗi từ máy chủ');
    }
    return data.data || data;
  } catch (err) {
    if (err instanceof SyntaxError) {
      throw new Error('Máy chủ không phản hồi');
    }
    throw err;
  }
};

const handleFetchError = (err) => {
  if (err instanceof TypeError) {
    return new Error('Không thể kết nối tới máy chủ. Vui lòng kiểm tra backend');
  }
  return err;
};

// Get my notifications - GET /api/notifications
// Response: List<NotificationResponse>
export const getMyNotifications = async () => {
  try {
    console.log('[Notification API] Fetching notifications from:', `${API_BASE_URL}/notifications`);
    const response = await fetch(`${API_BASE_URL}/notifications`, {
      method: 'GET',
      headers: { ...getAuthHeader(), 'Content-Type': 'application/json' },
    });
    const result = await handleResponse(response);
    console.log('[Notification API] Got notifications:', result);
    return result;
  } catch (err) {
    console.error('[Notification API] Error:', err);
    throw handleFetchError(err);
  }
};

// Get unread notifications - GET /api/notifications/unread
// Response: List<NotificationResponse>
export const getMyUnread = async () => {
  try {
    const response = await fetch(`${API_BASE_URL}/notifications/unread`, {
      method: 'GET',
      headers: { ...getAuthHeader(), 'Content-Type': 'application/json' },
    });
    return handleResponse(response);
  } catch (err) {
    throw handleFetchError(err);
  }
};

// Count unread notifications - GET /api/notifications/unread/count
// Response: UnreadCountResponse { count }
export const countUnread = async () => {
  try {
    const response = await fetch(`${API_BASE_URL}/notifications/unread/count`, {
      method: 'GET',
      headers: { ...getAuthHeader(), 'Content-Type': 'application/json' },
    });
    const result = await handleResponse(response);
    return result?.count || 0;
  } catch (err) {
    throw handleFetchError(err);
  }
};

// Mark notification as read - PATCH /api/notifications/{notificationId}/read
// Response: null
export const markAsRead = async (notificationId) => {
  try {
    console.log('[Notification API] Marking as read:', notificationId);
    const response = await fetch(`${API_BASE_URL}/notifications/${notificationId}/read`, {
      method: 'PATCH',
      headers: { ...getAuthHeader(), 'Content-Type': 'application/json' },
    });
    console.log('[Notification API] Mark read response:', response.status);
    if (!response.ok) {
      throw new Error(`Mark read failed: ${response.status}`);
    }
    return true;
  } catch (err) {
    console.error('[Notification API] Mark read error:', err);
    throw handleFetchError(err);
  }
};

// Mark all notifications as read - PATCH /api/notifications/read-all
// Response: null
export const markAllAsRead = async () => {
  try {
    console.log('[Notification API] Marking all as read');
    const response = await fetch(`${API_BASE_URL}/notifications/read-all`, {
      method: 'PATCH',
      headers: { ...getAuthHeader(), 'Content-Type': 'application/json' },
    });
    console.log('[Notification API] Mark all read response:', response.status);
    if (!response.ok) {
      throw new Error(`Mark all read failed: ${response.status}`);
    }
    return true;
  } catch (err) {
    console.error('[Notification API] Mark all read error:', err);
    throw handleFetchError(err);
  }
};

// Delete notification - DELETE /api/notifications/{notificationId}
// Response: null
export const deleteNotification = async (notificationId) => {
  try {
    console.log('[Notification API] Deleting:', notificationId);
    const response = await fetch(`${API_BASE_URL}/notifications/${notificationId}`, {
      method: 'DELETE',
      headers: { ...getAuthHeader(), 'Content-Type': 'application/json' },
    });
    console.log('[Notification API] Delete response:', response.status);
    if (!response.ok) {
      throw new Error(`Delete failed: ${response.status}`);
    }
    return true;
  } catch (err) {
    console.error('[Notification API] Delete error:', err);
    throw handleFetchError(err);
  }
};

// Get notifications by user (ADMIN) - GET /api/notifications/admin/user/{userId}
// Response: List<NotificationResponse>
export const getByUserId = async (userId) => {
  try {
    const response = await fetch(`${API_BASE_URL}/notifications/admin/user/${userId}`, {
      method: 'GET',
      headers: { ...getAuthHeader(), 'Content-Type': 'application/json' },
    });
    return handleResponse(response);
  } catch (err) {
    throw handleFetchError(err);
  }
};

// Delete all notifications - DELETE /api/notifications
// Response: null
export const deleteAll = async () => {
  try {
    console.log('[Notification API] Deleting all');
    const response = await fetch(`${API_BASE_URL}/notifications`, {
      method: 'DELETE',
      headers: { ...getAuthHeader(), 'Content-Type': 'application/json' },
    });
    console.log('[Notification API] Delete all response:', response.status);
    if (!response.ok) {
      throw new Error(`Delete all failed: ${response.status}`);
    }
    return true;
  } catch (err) {
    console.error('[Notification API] Delete all error:', err);
    throw handleFetchError(err);
  }
};

// Broadcast notification (ADMIN) - POST /api/notifications/admin/broadcast
// Request: { type, title, message }
// Response: null
export const broadcast = async (type, title, message) => {
  try {
    const response = await fetch(`${API_BASE_URL}/notifications/admin/broadcast`, {
      method: 'POST',
      headers: { ...getAuthHeader(), 'Content-Type': 'application/json' },
      body: JSON.stringify({ type, title, message })
    });
    return handleResponse(response);
  } catch (err) {
    throw handleFetchError(err);
  }
};
