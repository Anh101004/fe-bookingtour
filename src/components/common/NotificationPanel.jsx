import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import useNotification from '@/hooks/useNotification';
import * as bookingApi from '@/services/api/bookingApi';
import * as scheduleApi from '@/services/api/scheduleApi';
import * as reviewApi from '@/services/api/reviewApi';
import '@/components/common/NotificationPanel.css';

export default function NotificationPanel() {
  const navigate = useNavigate();
  const { notifications, unreadCount, markAsRead, markAllAsRead, deleteNotification, deleteAll } = useNotification();
  const [isOpen, setIsOpen] = useState(false);

  const getNotificationIcon = (type) => {
    if (!type) return '🔔';
    const typeStr = type.toUpperCase();
    
    // Check for keywords in type string
    if (typeStr.includes('REVIEW')) return '⭐';
    if (typeStr.includes('BOOKING')) return '📅';
    if (typeStr.includes('PAYMENT')) return '💳';
    if (typeStr.includes('CANCEL') || typeStr.includes('CANCELLATION')) return '❌';
    if (typeStr.includes('CONFIRM') || typeStr.includes('CONFIRMATION')) return '✅';
    if (typeStr.includes('WARNING')) return '⚠️';
    if (typeStr.includes('INFO')) return 'ℹ️';
    
    return '🔔';
  };

  const getNotificationColor = (type) => {
    if (!type) return '#999';
    const typeStr = type.toUpperCase();
    
    if (typeStr.includes('REVIEW')) return '#FFC107';
    if (typeStr.includes('BOOKING')) return '#0E7C6E';
    if (typeStr.includes('PAYMENT')) return '#2196F3';
    if (typeStr.includes('CANCEL') || typeStr.includes('CANCELLATION')) return '#F44336';
    if (typeStr.includes('CONFIRM') || typeStr.includes('CONFIRMATION')) return '#4CAF50';
    if (typeStr.includes('WARNING')) return '#FF9800';
    if (typeStr.includes('INFO')) return '#2196F3';
    
    return '#999';
  };

  // Handle notification click - navigate based on type and relatedId
  const handleNotificationClick = async (notif) => {
    console.log('🔔 Notification clicked:', notif);
    
    // Mark as read
    if (!notif.isRead) {
      markAsRead(notif.id);
    }

    try {
      // Navigate based on notification type and related content
      if ((notif.type?.toUpperCase().includes('REVIEW') || notif.type?.toUpperCase().includes('BOOKING')) && notif.relatedId) {
        
        // ⭐ REVIEW notifications - fetch review to get tourId
        if (notif.relatedType?.toLowerCase() === 'review') {
          console.log('⭐ Handling REVIEW notification - relatedId:', notif.relatedId);
          try {
            const review = await reviewApi.getById(notif.relatedId);
            console.log('⭐ Review retrieved:', review);
            const tourId = review?.tourId;
            if (tourId) {
              console.log('⭐ Navigating to review tab for tour:', tourId);
              navigate(`/tours/${tourId}?tab=reviews`);
            } else {
              console.warn('⚠️ Could not find tourId in review');
            }
          } catch (err) {
            console.error('❌ Failed to fetch review:', err);
            console.warn('⚠️ Could not resolve tourId from review, using relatedId as fallback');
            // Fallback: try to navigate with relatedId as tourId
            navigate(`/tours/${notif.relatedId}?tab=reviews`);
          }
        } 
        // 📅 BOOKING notifications
        else if (notif.relatedType?.toLowerCase() === 'booking') {
          console.log('📅 Handling BOOKING notification - relatedId:', notif.relatedId);
          try {
            const booking = await bookingApi.getMyBookingById(notif.relatedId);
            console.log('📅 Booking retrieved:', booking);
            
            let tourId = booking?.tourId;
            if (!tourId && booking?.schedule?.tourId) {
              tourId = booking.schedule.tourId;
            }
            if (!tourId && booking?.scheduleId) {
              try {
                const schedule = await scheduleApi.getById(booking.scheduleId);
                if (schedule?.tourId) {
                  tourId = schedule.tourId;
                }
              } catch (err) {
                console.error('⚠️ Failed to fetch schedule:', err);
              }
            }
            
            if (tourId) {
              console.log('📅 Navigating to review tab for tour:', tourId);
              navigate(`/tours/${tourId}?tab=reviews`);
            } else {
              console.warn('⚠️ Could not resolve tourId from booking, navigating to profile');
              navigate(`/profile?tab=bookings`);
            }
          } catch (err) {
            console.error('❌ Failed to fetch booking:', err);
            console.warn('⚠️ Could not resolve booking details, navigating to profile');
            navigate(`/profile?tab=bookings`);
          }
        }
        // 🎫 TOUR notifications 
        else if (notif.relatedType?.toLowerCase() === 'tour') {
          console.log('🎫 Handling TOUR notification - relatedId:', notif.relatedId);
          navigate(`/tours/${notif.relatedId}?tab=reviews`);
        }
        // 🔔 Default handling for other types
        else {
          console.log('🔔 Unknown relatedType, attempting to navigate');
          navigate(`/tours/${notif.relatedId}?tab=reviews`);
        }
        
        setIsOpen(false);
      } else {
        console.log('⚠️ Unknown notification type or missing relatedId:', notif.type, notif.relatedId);
      }
    } catch (err) {
      console.error('❌ Error handling notification click:', err);
      alert('❌ Có lỗi xảy ra. Vui lòng thử lại.');
    }
  };

  return (
    <div style={{ position: 'relative' }}>
      {/* Notification Bell Icon */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        style={{
          position: 'relative',
          background: 'none',
          border: 'none',
          fontSize: '20px',
          cursor: 'pointer',
          padding: '8px'
        }}
        title="Thông báo"
      >
        🔔
        {unreadCount > 0 && (
          <span
            style={{
              position: 'absolute',
              top: '0',
              right: '0',
              background: '#F44336',
              color: 'white',
              borderRadius: '50%',
              width: '20px',
              height: '20px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '12px',
              fontWeight: 'bold'
            }}
          >
            {unreadCount}
          </span>
        )}
      </button>

      {/* Notification Panel */}
      {isOpen && (
        <div
          style={{
            position: 'absolute',
            top: '40px',
            right: '0',
            width: '350px',
            maxHeight: '500px',
            background: 'white',
            border: '1px solid #ddd',
            borderRadius: '8px',
            boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
            zIndex: 1000,
            overflow: 'hidden',
            display: 'flex',
            flexDirection: 'column'
          }}
        >
          {/* Header */}
          <div
            style={{
              padding: '16px',
              background: '#0E7C6E',
              color: 'white',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}
          >
            <div style={{ fontWeight: '600', fontSize: '16px' }}>
              🔔 Thông báo ({notifications.length})
            </div>
            <div style={{ display: 'flex', gap: '8px' }}>
              {unreadCount > 0 && (
                <button
                  onClick={markAllAsRead}
                  style={{
                    background: 'rgba(255,255,255,0.3)',
                    border: 'none',
                    color: 'white',
                    padding: '4px 8px',
                    borderRadius: '4px',
                    cursor: 'pointer',
                    fontSize: '12px'
                  }}
                  title="Đánh dấu tất cả đã đọc"
                >
                  ✓ Tất cả
                </button>
              )}
              {notifications.length > 0 && (
                <button
                  onClick={deleteAll}
                  style={{
                    background: 'rgba(255,255,255,0.3)',
                    border: 'none',
                    color: 'white',
                    padding: '4px 8px',
                    borderRadius: '4px',
                    cursor: 'pointer',
                    fontSize: '12px'
                  }}
                  title="Xóa tất cả"
                >
                  🗑️
                </button>
              )}
            </div>
          </div>

          {/* Notifications List */}
          <div
            style={{
              flex: 1,
              overflowY: 'auto',
              borderTop: '1px solid #e0e0e0'
            }}
          >
            {notifications.length === 0 ? (
              <div
                style={{
                  padding: '32px 16px',
                  textAlign: 'center',
                  color: '#999',
                  fontSize: '14px'
                }}
              >
                📭 Không có thông báo
              </div>
            ) : (
              notifications.map(notif => (
                <div
                  key={notif.id}
                  style={{
                    padding: '12px 16px',
                    borderBottom: '1px solid #f0f0f0',
                    background: notif.isRead ? 'white' : '#f9f9f9',
                    cursor: 'pointer',
                    transition: 'background 0.2s'
                  }}
                  onClick={() => handleNotificationClick(notif)}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = '#f5f5f5';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = notif.isRead ? 'white' : '#f9f9f9';
                  }}
                >
                  <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
                    {/* Icon */}
                    <span style={{ fontSize: '20px', marginTop: '2px' }}>
                      {getNotificationIcon(notif.type)}
                    </span>

                    {/* Content */}
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div
                        style={{
                          fontWeight: notif.isRead ? '400' : '600',
                          color: '#0B1C3D',
                          marginBottom: '4px',
                          wordBreak: 'break-word'
                        }}
                      >
                        {notif.title}
                      </div>
                      <div
                        style={{
                          fontSize: '13px',
                          color: '#666',
                          lineHeight: '1.4',
                          marginBottom: '6px',
                          wordBreak: 'break-word'
                        }}
                      >
                        {notif.message}
                      </div>
                      <div
                        style={{
                          fontSize: '12px',
                          color: '#999'
                        }}
                      >
                        📅 {new Date(notif.createdAt).toLocaleString('vi-VN')}
                      </div>
                    </div>

                    {/* Actions */}
                    <div
                      style={{
                        display: 'flex',
                        gap: '8px',
                        flexDirection: 'column',
                        alignItems: 'flex-end'
                      }}
                    >
                      {!notif.isRead && (
                        <span
                          style={{
                            width: '8px',
                            height: '8px',
                            borderRadius: '50%',
                            background: getNotificationColor(notif.type)
                          }}
                        />
                      )}
                      {/* View Details Button */}
                      {((notif.type?.toUpperCase().includes('REVIEW') || notif.type?.toUpperCase().includes('BOOKING')) && notif.relatedId) && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleNotificationClick(notif);
                          }}
                          style={{
                            background: getNotificationColor(notif.type),
                            color: 'white',
                            border: 'none',
                            padding: '4px 8px',
                            borderRadius: '4px',
                            cursor: 'pointer',
                            fontSize: '12px',
                            fontWeight: '600',
                            whiteSpace: 'nowrap'
                          }}
                          title="Xem chi tiết"
                        >
                          Xem chi tiết →
                        </button>
                      )}
                      {/* Delete Button */}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          deleteNotification(notif.id);
                        }}
                        style={{
                          background: 'none',
                          border: 'none',
                          color: '#999',
                          cursor: 'pointer',
                          padding: '0 4px',
                          fontSize: '14px'
                        }}
                        title="Xóa"
                      >
                        ✕
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Overlay to close panel */}
      {isOpen && (
        <div
          onClick={() => setIsOpen(false)}
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            zIndex: 999
          }}
        />
      )}
    </div>
  );
}
