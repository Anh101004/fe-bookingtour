import { useState, useRef, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import * as notificationService from '@/services/notificationService';
import * as bookingApi from '@/services/api/bookingApi';
import * as scheduleApi from '@/services/api/scheduleApi';
import * as reviewApi from '@/services/api/reviewApi';
import '@/components/common/NotificationBell.css';

export function NotificationBell() {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [notifs, setNotifs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedNotif, setSelectedNotif] = useState(null);
  const ref = useRef(null);

  // Fetch notifications on component mount
  useEffect(() => {
    fetchNotifications();
    // Refresh every 30 seconds
    const interval = setInterval(fetchNotifications, 30000);
    return () => clearInterval(interval);
  }, []);

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      const data = await notificationService.getMyNotifications();
      console.log('[NotificationBell] Fetched notifications:', data);
      if (Array.isArray(data) && data.length > 0) {
        data.forEach((notif, idx) => {
          console.log(`[NotificationBell] Notification ${idx}:`, {
            id: notif.notificationId,
            type: notif.type,
            title: notif.title,
            relatedId: notif.relatedId,
            relatedType: notif.relatedType,
            isRead: notif.isRead,
            createdAt: notif.createdAt
          });
        });
      }
      setNotifs(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('[NotificationBell] Error fetching notifications:', err);
      setNotifs([]);
    } finally {
      setLoading(false);
    }
  };

  const getNotificationIcon = (type) => {
    const typeStr = type?.toUpperCase();
    if (typeStr?.includes('REVIEW')) return '⭐';
    if (typeStr?.includes('BOOKING')) return '📅';
    if (typeStr?.includes('PAYMENT')) return '💳';
    
    switch(typeStr) {
      case 'BOOKING_CONFIRMED': return '✅';
      case 'PAYMENT_CONFIRMED': return '💳';
      case 'SCHEDULE_REMINDER': return '📅';
      case 'BOOKING_CANCELLED': return '❌';
      case 'PAYMENT_FAILED': return '⚠️';
      default: return '🔔';
    }
  };

  const formatTime = (createdAt) => {
    if (!createdAt) return 'Vừa xong';
    const date = new Date(createdAt);
    const now = new Date();
    const diff = now - date;
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return 'Vừa xong';
    if (minutes < 60) return `${minutes} phút trước`;
    if (hours < 24) return `${hours} giờ trước`;
    if (days < 7) return `${days} ngày trước`;
    return date.toLocaleDateString('vi-VN');
  };

  const unread = notifs.filter(n => !n.isRead).length;

  useEffect(() => {
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const markAll = async (e) => {
    e.stopPropagation();
    try {
      await notificationService.markAllAsRead();
      await fetchNotifications();
    } catch (err) {
      console.error('Failed to mark all as read:', err);
    }
  };

  const markOneAsRead = async (notificationId) => {
    try {
      await notificationService.markAsRead(notificationId);
      await fetchNotifications();
    } catch (err) {
      console.error('Failed to mark as read:', err);
    }
  };

  const deleteNotification = async (e, notificationId) => {
    e.stopPropagation();
    try {
      await notificationService.deleteNotification(notificationId);
      await fetchNotifications();
    } catch (err) {
      console.error('Failed to delete notification:', err);
    }
  };

  const handleNotificationClick = (notif) => {
    console.log('� [handleNotificationClick] Notification clicked from dropdown:', {
      id: notif.notificationId,
      type: notif.type,
      title: notif.title,
      relatedId: notif.relatedId,
      relatedType: notif.relatedType,
      isRead: notif.isRead
    });
    if (!notif.isRead) {
      markOneAsRead(notif.notificationId);
    }    setOpen(false);    setSelectedNotif(notif);
  };

  // Helper to resolve tourId from notification
  const resolveTourId = async (notification) => {
    console.log('🔍 [resolveTourId] Starting resolution for notification:', {
      id: notification?.notificationId,
      type: notification?.type,
      relatedId: notification?.relatedId,
      relatedType: notification?.relatedType
    });

    const relatedId = notification?.relatedId;
    const relatedType = notification?.relatedType?.toLowerCase();
    
    if (!relatedId) {
      console.error('❌ [resolveTourId] No relatedId in notification');
      return null;
    }

    console.log(`📋 [resolveTourId] Processing: relatedType="${relatedType}", relatedId="${relatedId}"`);

    // If relatedType is TOUR, relatedId is already tourId
    if (relatedType === 'tour') {
      console.log('✅ [resolveTourId] RelatedType is TOUR, using relatedId as tourId:', relatedId);
      return relatedId;
    }

    // ⭐ If relatedType is REVIEW, fetch review to get tourId
    if (relatedType === 'review') {
      try {
        console.log('⭐ [resolveTourId] RelatedType is REVIEW, fetching review details:', relatedId);
        const review = await reviewApi.getById(relatedId);
        console.log('✅ [resolveTourId] Review retrieved successfully:', {
          reviewId: review?.id,
          tourId: review?.tourId
        });
        if (review?.tourId) {
          console.log('✅ [resolveTourId] Got tourId from review:', review.tourId);
          return review.tourId;
        }
        console.warn('⚠️ [resolveTourId] Review has no tourId:', review);
        return null;
      } catch (err) {
        console.error('❌ [resolveTourId] Failed to fetch review:', {
          error: err.message,
          status: err.response?.status,
          data: err.response?.data
        });
        
        // ✅ FALLBACK 1: relatedId might be bookingId instead
        console.log('⚠️ [resolveTourId] Review fetch failed, trying as bookingId...');
        try {
          const booking = await bookingApi.getMyBookingById(relatedId);
          console.log('✅ [resolveTourId] Got booking from relatedId:', {
            bookingId: booking?.id,
            tourId: booking?.tourId
          });
          
          if (booking?.tourId) {
            console.log('✅ [resolveTourId] Got tourId from booking:', booking.tourId);
            return booking.tourId;
          } else if (booking?.schedule?.tourId) {
            console.log('✅ [resolveTourId] Got tourId from booking.schedule:', booking.schedule.tourId);
            return booking.schedule.tourId;
          }
        } catch (bookingErr) {
          console.error('⚠️ [resolveTourId] Also failed as bookingId:', bookingErr.message);
        }
        
        // ✅ FALLBACK 2: Assume relatedId is tourId
        console.log('⚠️ [resolveTourId] Assuming relatedId is tourId:', relatedId);
        return relatedId;
      }
    }

    // If relatedType is BOOKING, try to fetch booking to get tourId
    if (relatedType === 'booking') {
      try {
        console.log('📅 [resolveTourId] RelatedType is BOOKING, fetching booking details:', relatedId);
        const booking = await bookingApi.getMyBookingById(relatedId);
        console.log('✅ [resolveTourId] Booking retrieved:', {
          bookingId: booking?.id,
          tourId: booking?.tourId,
          scheduleId: booking?.scheduleId
        });

        // Try to get tourId
        if (booking?.tourId) {
          console.log('✅ [resolveTourId] Got tourId from booking:', booking.tourId);
          return booking.tourId;
        } else if (booking?.schedule?.tourId) {
          console.log('✅ [resolveTourId] Got tourId from booking.schedule:', booking.schedule.tourId);
          return booking.schedule.tourId;
        } else if (booking?.scheduleId) {
          // Try to get tourId from schedule
          try {
            console.log('📋 [resolveTourId] Fetching schedule to get tourId:', booking.scheduleId);
            const schedule = await scheduleApi.getById(booking.scheduleId);
            console.log('✅ [resolveTourId] Schedule retrieved:', {
              scheduleId: schedule?.id,
              tourId: schedule?.tourId
            });
            if (schedule?.tourId) {
              console.log('✅ [resolveTourId] Got tourId from schedule:', schedule.tourId);
              return schedule.tourId;
            }
            console.warn('⚠️ [resolveTourId] Schedule has no tourId:', schedule);
          } catch (err) {
            console.error('❌ [resolveTourId] Failed to fetch schedule:', {
              scheduleId: booking.scheduleId,
              error: err.message
            });
          }
        }
        console.warn('⚠️ [resolveTourId] Could not extract tourId from booking:', booking);
      } catch (err) {
        console.error('❌ [resolveTourId] Failed to fetch booking:', {
          error: err.message,
          status: err.response?.status
        });
      }
    }

    // Fall back to relatedId as tourId
    console.log('⚠️ [resolveTourId] Could not resolve tourId via API, falling back to relatedId:', relatedId);
    return relatedId;
  };

  return (
    <div className="notif-bell" ref={ref}>
      <button className="notif-bell-btn" onClick={() => setOpen(o => !o)}>
        🔔
        {unread > 0 && <div className="notif-badge">{unread}</div>}
      </button>

      {open && (
        <div className="notif-dropdown">
          <div className="notif-drop-header">
            <span className="notif-drop-title">
              Thông báo {unread > 0 && <span style={{fontSize:13, fontWeight:400, color:"var(--text-light)"}}>({unread})</span>}
            </span>
            {unread > 0 && (
              <button className="notif-mark-all" onClick={markAll}>Đánh dấu đã đọc</button>
            )}
          </div>

          <div style={{ maxHeight: 420, overflowY: "auto" }}>
            {loading ? (
              <div style={{ padding: "40px 20px", textAlign: "center", color: "var(--text-light)", fontSize: 14 }}>
                ⏳ Đang tải...
              </div>
            ) : notifs.length === 0 ? (
              <div style={{ padding: "40px 20px", textAlign: "center", color: "var(--text-light)", fontSize: 14 }}>
                🔕 Không có thông báo nào
              </div>
            ) : notifs.map(n => (
              <div 
                key={n.notificationId} 
                onClick={() => handleNotificationClick(n)}
                style={{
                  display: "flex", gap: 14, padding: "14px 20px",
                  borderBottom: "1px solid rgba(11,28,61,0.06)",
                  background: n.isRead ? "white" : "rgba(14,124,110,0.04)",
                  cursor: "pointer",
                  transition: "var(--transition)",
                  minHeight: "60px",
                  alignItems: "flex-start",
                  paddingTop: "12px",
                  ':hover': { background: 'rgba(14,124,110,0.08)' }
                }}
                onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(14,124,110,0.08)'}
                onMouseLeave={(e) => e.currentTarget.style.background = n.isRead ? "white" : "rgba(14,124,110,0.04)"}
                >
                <div style={{ fontSize: 18, flexShrink: 0, marginTop: "2px" }}>{getNotificationIcon(n.type)}</div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 13, fontWeight: 600, color: "var(--text-dark)", marginBottom: "2px" }}>{n.title}</div>
                  <div style={{ fontSize: 12, color: "var(--text-mid)", marginBottom: "4px", lineHeight: "1.4" }}>{n.message}</div>
                  <div style={{ fontSize: 11, color: "var(--text-light)" }}>🕐 {formatTime(n.createdAt)}</div>
                </div>
                <button
                  onClick={(e) => deleteNotification(e, n.notificationId)}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: 'var(--text-light)',
                    cursor: 'pointer',
                    fontSize: 16,
                    padding: '4px 8px',
                    flexShrink: 0,
                    transition: 'var(--transition)',
                    opacity: 0.6
                  }}
                  onMouseEnter={(e) => e.target.style.opacity = '1'}
                  onMouseLeave={(e) => e.target.style.opacity = '0.6'}
                  title="Xóa thông báo"
                >
                  ✕
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
      
      {/* Notification Details Modal */}
      {selectedNotif && (
        <div style={{
          position: 'fixed',
          top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(0,0,0,0.5)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          zIndex: 10001,
          padding: '20px'
        }} onClick={() => setSelectedNotif(null)}>
          <div style={{
            background: 'white',
            borderRadius: '12px',
            padding: '32px',
            maxWidth: '500px',
            width: '100%',
            maxHeight: '85vh',
            overflowY: 'auto',
            boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
            animation: 'slide-up 0.3s ease'
          }} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '20px' }}>
              <div style={{ fontSize: 32 }}>{getNotificationIcon(selectedNotif.type)}</div>
              <button
                onClick={() => setSelectedNotif(null)}
                style={{
                  background: 'none',
                  border: 'none',
                  fontSize: 24,
                  cursor: 'pointer',
                  color: '#999'
                }}
              >
                ✕
              </button>
            </div>
            <h2 style={{ fontSize: 20, fontWeight: 600, color: '#0B1C3D', marginBottom: 12 }}>
              {selectedNotif.title}
            </h2>
            <p style={{ fontSize: 14, color: '#666', lineHeight: 1.6, marginBottom: 20 }}>
              {selectedNotif.message}
            </p>
            <div style={{ fontSize: 12, color: '#999', marginBottom: 24 }}>
              📅 {new Date(selectedNotif.createdAt).toLocaleString('vi-VN')}
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button
                onClick={() => setSelectedNotif(null)}
                style={{
                  flex: 1,
                  padding: '12px 24px',
                  background: 'white',
                  color: '#0B1C3D',
                  border: '1px solid #ddd',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontWeight: 600,
                  fontSize: 13
                }}
              >
                Đóng
              </button>
              {selectedNotif.relatedId ? (
                <button
                  onClick={async () => {
                    try {
                      console.log('🔘 [NotificationAction] Button clicked for notification:', {
                        id: selectedNotif.notificationId,
                        type: selectedNotif.type,
                        relatedId: selectedNotif.relatedId,
                        relatedType: selectedNotif.relatedType
                      });

                      const typeStr = selectedNotif.type?.toUpperCase();
                      const relatedTypeStr = selectedNotif.relatedType?.toLowerCase();
                      
                      console.log('📊 [NotificationAction] Type analysis:', {
                        typeStr,
                        relatedTypeStr,
                        isReviewReminder: typeStr === 'REVIEW_REMINDER',
                        isReviewReceived: typeStr === 'REVIEW_RECEIVED',
                        isReviewType: typeStr?.includes('REVIEW')
                      });

                      // ── REVIEW_REMINDER & REVIEW_RECEIVED: Navigate to review tab ──
                      if (typeStr === 'REVIEW_REMINDER' || typeStr === 'REVIEW_RECEIVED') {
                        console.log('⭐ [NotificationAction] Review notification - resolving tourId from reviewId...');
                        try {
                          const tourId = await resolveTourId(selectedNotif);
                          if (tourId) {
                            console.log('✅ [NotificationAction] Resolved tourId:', tourId);
                            navigate(`/tours/${tourId}?tab=reviews`);
                          } else {
                            console.error('❌ [NotificationAction] Could not resolve tourId');
                            alert('❌ Không thể lấy thông tin tour');
                          }
                        } catch (err) {
                          console.error('❌ [NotificationAction] Error resolving review:', err);
                          alert('❌ Có lỗi xảy ra. Vui lòng thử lại.');
                        }
                      }
                      // ── Other review notifications ────────
                      else if (typeStr?.includes('REVIEW') || relatedTypeStr === 'review') {
                        console.log('📍 [NotificationAction] Other review notification, resolving tourId...');
                        const tourId = await resolveTourId(selectedNotif);
                        
                        if (tourId) {
                          console.log('✅ [NotificationAction] Resolved tourId:', tourId);
                          console.log('➡️ [NotificationAction] Navigating to:', `/tours/${tourId}?tab=reviews`);
                          navigate(`/tours/${tourId}?tab=reviews`);
                        } else {
                          console.error('❌ [NotificationAction] Could not resolve tourId');
                          alert('❌ Không thể lấy thông tin tour');
                        }
                      } 
                      // ── Booking notifications ──────────────────────
                      else if (relatedTypeStr === 'booking') {
                        console.log('📅 [NotificationAction] Booking notification, navigating to profile...');
                        navigate('/profile/bookings');
                      } 
                      // ── Unsupported types ──────────────────────────
                      else {
                        console.warn('⚠️ [NotificationAction] Unsupported notification type:', {
                          typeStr,
                          relatedTypeStr
                        });
                        alert('⚠️ Loại thông báo này chưa được hỗ trợ.');
                      }
                    } catch (err) {
                      console.error('❌ [NotificationAction] Error processing notification:', err);
                      alert('❌ Có lỗi xảy ra. Vui lòng thử lại.');
                    }
                    setSelectedNotif(null);
                  }}
                  style={{
                    flex: 1,
                    padding: '12px 24px',
                    background: '#0E7C6E',
                    color: 'white',
                    border: 'none',
                    borderRadius: '6px',
                    cursor: 'pointer',
                    fontWeight: 600,
                    fontSize: 13
                  }}
                >
                  Xem chi tiết →
                </button>
              ) : (
                <button
                  onClick={() => {
                    console.log('⚠️ No relatedId for notification');
                    console.log('📍 Full notification:', selectedNotif);
                    alert('⚠️ Thông báo này không có dữ liệu liên kết. Vui lòng liên hệ hỗ trợ.');
                    setSelectedNotif(null);
                  }}
                  style={{
                    flex: 1,
                    padding: '12px 24px',
                    background: '#999',
                    color: 'white',
                    border: 'none',
                    borderRadius: '6px',
                    cursor: 'not-allowed',
                    fontWeight: 600,
                    fontSize: 13
                  }}
                  disabled
                >
                  Không có dữ liệu
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function Navbar({ user, setUser }) {
  const navigate = useNavigate();
  const location = useLocation();
  const isAdmin = useSelector(state => state.auth.user?.role === 'ADMIN');
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const userMenuRef = useRef(null);

  const navLinks = [
    { path: "/home", label: "Trang chủ" },
    { path: "/tours", label: "Tour du lịch" },
    { path: "/about", label: "Giới thiệu" },
    { path: "/contact", label: "Liên hệ" }
  ];

  const isActive = (path) => location.pathname === path;

  // Close dropdown when clicking outside
  useEffect(() => {
    const handler = (e) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleMenuNavigate = (path) => {
    setUserMenuOpen(false);
    navigate(path);
  };

  const handleLogout = () => {
    setUserMenuOpen(false);
    setUser(null);
  };

  return (
    <nav className="nav">
      <div className="nav-inner">
        <div className="nav-logo" onClick={() => navigate("/home")}>
          Viet<span>Travel</span>
        </div>
        <div className="nav-links">
          {navLinks.map(({ path, label }) => (
            <button 
              key={path} 
              className={`nav-link${isActive(path) ? " active" : ""}`} 
              onClick={() => navigate(path)}
            >
              {label}
            </button>
          ))}
        </div>
        <div className="nav-actions">
          {user ? (
            <>
              <NotificationBell />

              {/* User avatar + dropdown */}
              <div ref={userMenuRef} style={{ position: 'relative' }}>
                <button
                  onClick={() => setUserMenuOpen(o => !o)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    color: 'rgba(255,255,255,0.9)',
                    background: userMenuOpen ? 'rgba(255,255,255,0.1)' : 'none',
                    border: 'none',
                    cursor: 'pointer',
                    padding: '6px 12px',
                    borderRadius: 8,
                    transition: 'var(--transition)',
                  }}
                  onMouseEnter={e => { if (!userMenuOpen) e.currentTarget.style.background = 'rgba(255,255,255,0.08)'; }}
                  onMouseLeave={e => { if (!userMenuOpen) e.currentTarget.style.background = 'none'; }}
                >
                  <div style={{
                    width: 38,
                    height: 38,
                    borderRadius: '50%',
                    background: 'linear-gradient(135deg, var(--teal) 0%, var(--teal-light) 100%)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 18,
                    color: 'white',
                    overflow: 'hidden',
                    flexShrink: 0,
                    border: '2px solid rgba(255,255,255,0.2)',
                  }}>
                    {user?.avatarUrl ? (
                      <img src={user.avatarUrl} alt="avatar" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    ) : '👤'}
                  </div>
                  <span style={{ fontSize: 14, fontWeight: 500 }}>{user?.name || user?.fullName}</span>
                  <span style={{ fontSize: 10, opacity: 0.7, marginLeft: 2 }}>{userMenuOpen ? '▲' : '▼'}</span>
                </button>

                {/* Dropdown menu */}
                {userMenuOpen && (
                  <div style={{
                    position: 'absolute',
                    top: 'calc(100% + 8px)',
                    right: 0,
                    background: 'white',
                    borderRadius: 12,
                    boxShadow: '0 8px 32px rgba(11,28,61,0.18)',
                    minWidth: 200,
                    overflow: 'hidden',
                    zIndex: 2000,
                    border: '1px solid rgba(11,28,61,0.08)',
                    animation: 'fadeInDown 0.15s ease',
                  }}>
                    {/* User info header */}
                    <div style={{
                      padding: '14px 16px',
                      borderBottom: '1px solid rgba(11,28,61,0.08)',
                      background: 'linear-gradient(135deg, #f8f9ff 0%, #f0faf9 100%)',
                    }}>
                      <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--navy)' }}>
                        {user?.fullName || user?.name}
                      </div>
                      <div style={{ fontSize: 11, color: 'var(--text-light)', marginTop: 2 }}>
                        {user?.email}
                      </div>
                    </div>

                    {/* Menu items */}
                    {[
                      { icon: '👤', label: 'Thông tin cá nhân', path: '/profile/info' },
                      { icon: '🎫', label: 'Đặt tour của tôi',  path: '/profile/bookings' },
                      { icon: '❤️', label: 'Tour yêu thích',    path: '/favorites' },
                      { icon: '🔐', label: 'Đổi mật khẩu',      path: '/profile/password' },
                    ].map(item => (
                      <button
                        key={item.path}
                        onClick={() => handleMenuNavigate(item.path)}
                        style={{
                          width: '100%',
                          display: 'flex',
                          alignItems: 'center',
                          gap: 10,
                          padding: '11px 16px',
                          background: 'none',
                          border: 'none',
                          cursor: 'pointer',
                          fontSize: 13,
                          color: 'var(--text-dark)',
                          textAlign: 'left',
                          transition: 'var(--transition)',
                          borderBottom: '1px solid rgba(11,28,61,0.04)',
                        }}
                        onMouseEnter={e => e.currentTarget.style.background = 'rgba(14,124,110,0.06)'}
                        onMouseLeave={e => e.currentTarget.style.background = 'none'}
                      >
                        <span style={{ fontSize: 16 }}>{item.icon}</span>
                        <span>{item.label}</span>
                      </button>
                    ))}

                    {/* Admin link */}
                    {isAdmin && (
                      <button
                        onClick={() => handleMenuNavigate('/admin/dashboard')}
                        style={{
                          width: '100%',
                          display: 'flex',
                          alignItems: 'center',
                          gap: 10,
                          padding: '11px 16px',
                          background: 'none',
                          border: 'none',
                          borderTop: '1px solid rgba(11,28,61,0.08)',
                          cursor: 'pointer',
                          fontSize: 13,
                          color: '#7C3AED',
                          textAlign: 'left',
                          transition: 'var(--transition)',
                          fontWeight: 600,
                        }}
                        onMouseEnter={e => e.currentTarget.style.background = 'rgba(124,58,237,0.06)'}
                        onMouseLeave={e => e.currentTarget.style.background = 'none'}
                      >
                        <span style={{ fontSize: 16 }}>🏢</span>
                        <span>Trang quản trị</span>
                      </button>
                    )}

                    {/* Logout */}
                    <button
                      onClick={handleLogout}
                      style={{
                        width: '100%',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 10,
                        padding: '11px 16px',
                        background: 'none',
                        border: 'none',
                        borderTop: '1px solid rgba(11,28,61,0.08)',
                        cursor: 'pointer',
                        fontSize: 13,
                        color: '#EF4444',
                        textAlign: 'left',
                        transition: 'var(--transition)',
                        fontWeight: 500,
                      }}
                      onMouseEnter={e => e.currentTarget.style.background = 'rgba(239,68,68,0.06)'}
                      onMouseLeave={e => e.currentTarget.style.background = 'none'}
                    >
                      <span style={{ fontSize: 16 }}>🚪</span>
                      <span>Đăng xuất</span>
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              <button className="btn-ghost" onClick={() => navigate("/auth/login")}>Đăng nhập</button>
              <button className="btn-primary" onClick={() => navigate("/auth/register")}>Đăng ký</button>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}

export function Footer() {
  const navigate = useNavigate();

  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <div className="footer-brand">Viet<span>Travel</span></div>
            <p className="footer-desc">Công ty du lịch hàng đầu Việt Nam với hơn 15 năm kinh nghiệm.</p>
          </div>
          <div>
            <h4>Tour du lịch</h4>
            {["Trong nước","Nước ngoài","Biển đảo"].map(l => (
              <a key={l} className="footer-link" onClick={() => navigate("/tours")}>{l}</a>
            ))}
          </div>
          <div>
            <h4>Hỗ trợ</h4>
            {["FAQ","Chính sách","Liên hệ"].map(l => (
              <a key={l} className="footer-link">{l}</a>
            ))}
          </div>
          <div>
            <h4>Liên hệ</h4>
            <div className="footer-link">📞 1900 1234</div>
            <div className="footer-link">✉️ info@viettravel.vn</div>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© 2026 VietTravel</span>
          <span>GPKD: 0123456789</span>
        </div>
      </div>
    </footer>
  );
}
