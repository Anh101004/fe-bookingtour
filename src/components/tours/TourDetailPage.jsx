import { useState, useEffect } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { Footer } from '@/components/common/Navbar';
import { fmt, renderStars } from '@/utils/formatting';
import * as tourApi from '@/services/api/tourApi';
import * as scheduleApi from '@/services/api/scheduleApi';
import * as reviewApi from '@/services/api/reviewApi';
import * as favApi from '@/services/api/favoriteTourApi';
import * as bookingApi from '@/services/api/bookingApi';
import * as hotelApi from '@/services/api/hotelApi';
import * as notificationService from '@/services/notificationService';
import { TOKEN_KEY } from '@/constants/appConstants';
import '@/styles/global.css';

// Constants
const SCHEDULE_STATUS_COLOR = {
  AVAILABLE: { bg: '#e8f5e9', text: '#2e7d32', label: 'Còn chỗ' },
  FULL: { bg: '#ffebee', text: '#c62828', label: 'Hết chỗ' },
  COMING: { bg: '#fff3e0', text: '#e65100', label: 'Sắp khởi hành' }
};

// Helper: render stars
const renderStarsHelper = (rating) => {
  const r = Math.round(rating);
  return '★'.repeat(r) + '☆'.repeat(5 - r);
};

// GradientHero component
const GradientHero = ({ tour }) => {
  const getEmojiByDestination = (dest) => {
    const d = dest?.toLowerCase() || '';
    if (d.includes('hà nội')) return '🏛️';
    if (d.includes('sài gòn') || d.includes('hồ chí minh')) return '🏙️';
    if (d.includes('đà nẵng')) return '🏖️';
    if (d.includes('phú quốc')) return '🏝️';
    if (d.includes('sapa')) return '⛰️';
    return '🌏';
  };

  const emoji = getEmojiByDestination(tour.destination);
  const gradients = ['linear-gradient(135deg, #667eea 0%, #764ba2 100%)', 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)', 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)'];
  const gradient = gradients[Math.abs(tour.tourId?.charCodeAt(0) || 0) % gradients.length];

  return { emoji, gradient };
};

// ItineraryDay sub-component
function ItineraryDay({ day, data, index }) {
  const dayNumber = day || data?.dayNumber || data?.day || (index + 1);
  
  // Extract vehicles and hotels for this day from schedule
  const vehicles = data?.vehicles || [];
  const hotels = data?.hotels || [];
  
  return (
    <div style={{ marginBottom: '12px', border: '1px solid #e0e0e0', borderRadius: '8px', overflow: 'hidden' }}>
      <div style={{ padding: '16px', background: '#0E7C6E', color: 'white', fontWeight: '600', fontSize: '16px' }}>
        Ngày {dayNumber}
      </div>
      <div style={{ padding: '16px', background: 'white' }}>
        {/* Show description/activities if available */}
        {(data?.description || data?.activities) && (
          <p style={{ color: '#666', lineHeight: '1.8', marginBottom: '12px' }}>
            {data?.description || data?.activities}
          </p>
        )}
        
        {/* Show vehicles (transport) */}
        {vehicles.length > 0 && (
          <div style={{ marginBottom: '12px' }}>
            <h4 style={{ margin: '0 0 8px 0', color: '#0B1C3D', fontSize: '13px', fontWeight: '600' }}>🚗 Phương tiện:</h4>
            {vehicles.map((v, idx) => (
              <div key={idx} style={{ marginBottom: '8px', fontSize: '13px', color: '#666', paddingLeft: '12px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                  <span>• {v.vehicleName} ({v.vehicleType})</span>
                  {v.pricePerPerson && (
                    <span style={{ fontWeight: '600', color: '#0E7C6E', whiteSpace: 'nowrap' }}>
                      {(v.pricePerPerson / 1000000).toFixed(1)}tr đ/người
                    </span>
                  )}
                </div>
                <div style={{ fontSize: '12px', color: '#999', marginTop: '2px' }}>
                  {v.legDescription}
                </div>
              </div>
            ))}
          </div>
        )}
        
        {/* Show meals if available */}
        {data?.meals && (
          <div style={{ marginBottom: '8px', fontSize: '13px', color: '#666' }}>
            🍽️ Bữa ăn: {data.meals}
          </div>
        )}
        
        {/* Show hotels */}
        {hotels.length > 0 && (
          <div style={{ marginTop: '12px' }}>
            <h4 style={{ margin: '0 0 8px 0', color: '#0B1C3D', fontSize: '13px', fontWeight: '600' }}>🏨 Lưu trú:</h4>
            {hotels.map((h, idx) => (
              <div key={idx} style={{ marginBottom: '8px', fontSize: '13px', color: '#666', paddingLeft: '12px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                  <span>• {h.hotelName} ({h.hotelStar}⭐)</span>
                  {h.totalPrice && (
                    <span style={{ fontWeight: '600', color: '#0E7C6E', whiteSpace: 'nowrap' }}>
                      {(h.totalPrice / 1000000).toFixed(1)}tr đ
                    </span>
                  )}
                </div>
                <div style={{ fontSize: '12px', color: '#999', marginTop: '2px' }}>
                  {h.hotelCity} - {h.roomType} ({h.numRooms} phòng)
                </div>
              </div>
            ))}
          </div>
        )}
        
        {/* Show accommodation from old format if available */}
        {data?.accommodation && (
          <div style={{ fontSize: '13px', color: '#666' }}>
            🏨 Lưu trú: {data.accommodation}
          </div>
        )}
      </div>
    </div>
  );
}

// RatingBar sub-component
function RatingBar({ star, count, total }) {
  const percentage = total > 0 ? Math.round((count / total) * 100) : 0;
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
      <span style={{ fontSize: '12px', fontWeight: '600', minWidth: '30px' }}>{star} ★</span>
      <div style={{ flex: 1, height: '8px', background: '#e0e0e0', borderRadius: '4px', overflow: 'hidden' }}>
        <div style={{ height: '100%', background: '#ffc107', width: `${percentage}%`, transition: 'width 0.3s' }}></div>
      </div>
      <span style={{ fontSize: '12px', color: '#999', minWidth: '30px' }}>{count}</span>
    </div>
  );
}

// ReviewCard sub-component
function ReviewCard({ review, currentUser, onEdit, onDelete, onReplySubmit, isAdmin, onDeleteReply, onToggleVisibility }) {
  const [showReplyForm, setShowReplyForm] = useState(false);
  const [replyComment, setReplyComment] = useState('');
  const [isSubmittingReply, setIsSubmittingReply] = useState(false);

  // Format date with time
  const formatDateWithTime = (dateStr) => {
    try {
      const date = new Date(dateStr);
      if (isNaN(date.getTime())) {
        return 'Ngày không xác định';
      }
      return date.toLocaleString('vi-VN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
      });
    } catch {
      return 'Ngày không xác định';
    }
  };

  // Check if current user owns this review
  const isOwnReview = currentUser && review.userId === currentUser.userId;

  // Handle reply submission
  const handleReplySubmit = async (e) => {
    e.preventDefault();
    if (!replyComment.trim()) {
      alert('❌ Vui lòng nhập phản hồi');
      return;
    }

    try {
      setIsSubmittingReply(true);
      console.log('💬 [ReviewCard] Submitting reply for review:', review.reviewId);
      await onReplySubmit(review.reviewId, replyComment);
      setReplyComment('');
      setShowReplyForm(false);
    } catch (err) {
      console.error('❌ [ReviewCard] Failed to submit reply:', err);
      alert('❌ Không thể gửi phản hồi. Vui lòng thử lại.');
    } finally {
      setIsSubmittingReply(false);
    }
  };

  return (
    <div style={{ padding: '16px', border: '1px solid #e0e0e0', borderRadius: '8px', marginBottom: '12px' }}>
      <div style={{ display: 'flex', gap: '12px', marginBottom: '12px' }}>
        <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: '#0E7C6E', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '700', flexShrink: 0 }}>
          {review.userFullName?.charAt(0).toUpperCase()}
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
            <span style={{ fontWeight: '600', color: '#0B1C3D' }}>
              {review.userFullName}
              {isOwnReview && <span style={{ marginLeft: '8px', fontSize: '12px', background: '#e3f2fd', color: '#1976d2', padding: '2px 8px', borderRadius: '12px' }}>📝 Của bạn</span>}
            </span>
            <span style={{ color: '#ffc107', fontSize: '14px' }}>{renderStarsHelper(review.rating)}</span>
          </div>
          <div style={{ fontSize: '12px', color: '#999' }}>📅 {formatDateWithTime(review.createdAt)}</div>
        </div>
        
        {/* Edit/Delete buttons for own reviews */}
        {isOwnReview && (
          <div style={{ display: 'flex', gap: '8px', flexShrink: 0 }}>
            <button
              onClick={() => onEdit(review)}
              title="Sửa đánh giá"
              style={{
                background: '#0E7C6E',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                padding: '6px 12px',
                fontSize: '12px',
                cursor: 'pointer',
                fontWeight: '600',
                transition: 'background 0.3s'
              }}
              onMouseEnter={(e) => e.target.style.background = '#0a5f54'}
              onMouseLeave={(e) => e.target.style.background = '#0E7C6E'}
            >
              ✏️ Sửa
            </button>
            <button
              onClick={() => {
                if (window.confirm('Bạn chắc chắn muốn xóa đánh giá này?')) {
                  onDelete(review.reviewId);
                }
              }}
              title="Xóa đánh giá"
              style={{
                background: '#f44336',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                padding: '6px 12px',
                fontSize: '12px',
                cursor: 'pointer',
                fontWeight: '600',
                transition: 'background 0.3s'
              }}
              onMouseEnter={(e) => e.target.style.background = '#d32f2f'}
              onMouseLeave={(e) => e.target.style.background = '#f44336'}
            >
              🗑️ Xóa
            </button>
          </div>
        )}
      </div>
      <p style={{ color: '#666', lineHeight: '1.6', fontSize: '13px' }}>{review.comment}</p>
      
      {/* Admin Reply Form */}
      {isAdmin && !review.adminReply && (
        <div style={{ marginTop: '12px', paddingTop: '12px', borderTop: '1px solid #e0e0e0' }}>
          {!showReplyForm ? (
            <button
              onClick={() => setShowReplyForm(true)}
              style={{
                fontSize: '12px',
                color: '#0E7C6E',
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                fontWeight: '600',
                padding: '0'
              }}
            >
              💬 Phản hồi
            </button>
          ) : (
            <form onSubmit={handleReplySubmit} style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <textarea
                value={replyComment}
                onChange={(e) => setReplyComment(e.target.value)}
                placeholder="Nhập phản hồi của bạn..."
                style={{
                  width: '100%',
                  minHeight: '80px',
                  padding: '10px',
                  border: '1px solid #ddd',
                  borderRadius: '6px',
                  fontSize: '13px',
                  fontFamily: 'inherit',
                  resize: 'vertical'
                }}
              />
              <div style={{ display: 'flex', gap: '8px' }}>
                <button
                  type="submit"
                  disabled={isSubmittingReply}
                  style={{
                    padding: '8px 16px',
                    background: isSubmittingReply ? '#ccc' : '#0E7C6E',
                    color: 'white',
                    border: 'none',
                    borderRadius: '4px',
                    fontSize: '12px',
                    fontWeight: '600',
                    cursor: isSubmittingReply ? 'not-allowed' : 'pointer',
                    transition: 'background 0.3s'
                  }}
                >
                  {isSubmittingReply ? '⏳ Đang gửi...' : '✅ Gửi'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowReplyForm(false);
                    setReplyComment('');
                  }}
                  style={{
                    padding: '8px 16px',
                    background: '#f5f5f5',
                    color: '#666',
                    border: '1px solid #ddd',
                    borderRadius: '4px',
                    fontSize: '12px',
                    fontWeight: '600',
                    cursor: 'pointer'
                  }}
                >
                  ❌ Hủy
                </button>
              </div>
            </form>
          )}
        </div>
      )}
      
      {/* Admin Reply Section */}
      {review.adminReply && (
        <div style={{ 
          marginTop: '16px', 
          paddingTop: '12px', 
          borderTop: '1px solid #e0e0e0',
          background: '#f5f5f5',
          padding: '12px',
          borderRadius: '6px',
          marginLeft: '-16px',
          marginRight: '-16px',
          marginBottom: '-16px',
          paddingLeft: '16px',
          paddingRight: '16px'
        }}>
          <div style={{ display: 'flex', gap: '10px', marginBottom: '8px', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div style={{ display: 'flex', gap: '10px', flex: 1 }}>
              <div style={{ 
                width: '32px', 
                height: '32px', 
                borderRadius: '50%', 
                background: '#0E7C6E', 
                color: 'white', 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center', 
                fontWeight: '700', 
                fontSize: '12px',
                flexShrink: 0 
              }}>
                A
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: '12px', fontWeight: '600', color: '#0B1C3D', marginBottom: '2px' }}>
                  👨‍💼 Phản hồi từ Admin {review.repliedBy && `(${review.repliedBy})`}
                </div>
                <div style={{ fontSize: '11px', color: '#999' }}>
                  📅 {review.repliedAt ? formatDateWithTime(review.repliedAt) : 'Không rõ'}
                </div>
              </div>
            </div>
            
            {/* Admin Controls for Reply */}
            {isAdmin && (
              <div style={{ display: 'flex', gap: '6px', flexShrink: 0 }}>
                <button
                  onClick={() => {
                    if (window.confirm('Xóa phản hồi này?')) {
                      onDeleteReply?.(review.reviewId);
                    }
                  }}
                  title="Xóa phản hồi"
                  style={{
                    background: '#ff6b6b',
                    color: 'white',
                    border: 'none',
                    borderRadius: '3px',
                    padding: '4px 8px',
                    fontSize: '11px',
                    cursor: 'pointer',
                    fontWeight: '600',
                    transition: 'background 0.3s'
                  }}
                  onMouseEnter={(e) => e.target.style.background = '#ff5252'}
                  onMouseLeave={(e) => e.target.style.background = '#ff6b6b'}
                >
                  🗑️
                </button>
              </div>
            )}
          </div>
          <p style={{ color: '#333', lineHeight: '1.5', fontSize: '13px', margin: '8px 0 0 0' }}>
            {review.adminReply}
          </p>
        </div>
      )}
      
      {/* Admin Hide/Show Review Button */}
      {isAdmin && (
        <div style={{ marginTop: '12px', paddingTop: '12px', borderTop: '1px solid #e0e0e0', display: 'flex', gap: '8px' }}>
          <button
            onClick={() => onToggleVisibility?.(review.reviewId, !review.isHidden)}
            title={review.isHidden ? 'Hiển thị bình luận' : 'Ẩn bình luận'}
            style={{
              fontSize: '12px',
              color: review.isHidden ? '#4caf50' : '#ff9800',
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              fontWeight: '600',
              padding: '0',
              transition: 'color 0.3s'
            }}
            onMouseEnter={(e) => e.target.style.opacity = '0.7'}
            onMouseLeave={(e) => e.target.style.opacity = '1'}
          >
            {review.isHidden ? '👁️ Hiển thị' : '🚫 Ẩn'}
          </button>
        </div>
      )}
    </div>
  );
}

// BookingStickyCard sub-component
function BookingStickyCard({ tour, schedules, reviews, user, navigate, showToast, selectedSchedule, setSelectedSchedule }) {
  const [scheduleHotels, setScheduleHotels] = useState([]);
  const [adults, setAdults] = useState(1);
  const [children, setChildren] = useState(0);
  const [paymentType, setPaymentType] = useState('deposit'); // 'deposit' or 'full'

  // Load hotels when schedule is selected
  useEffect(() => {
    const loadScheduleDetails = async () => {
      if (!selectedSchedule?.scheduleId) {
        setScheduleHotels([]);
        return;
      }
      
      try {
        console.log('🔄 BookingStickyCard Loading schedule details for scheduleId:', selectedSchedule.scheduleId);
        
        // Get full schedule details with hotels
        const fullSchedule = await scheduleApi.getById(selectedSchedule.scheduleId);
        console.log('📋 BookingStickyCard Full schedule details:', fullSchedule);
        
        // Extract hotels from the schedule
        let hotels = fullSchedule?.hotels || [];
        console.log('🏨 BookingStickyCard Hotels from schedule:', hotels);
        
        // If hotels array is empty, extract from itineraries
        if (!Array.isArray(hotels) || hotels.length === 0) {
          console.log('⚠️ Hotels array empty, extracting from itineraries...');
          const itineraries = fullSchedule?.itineraries || [];
          const accommodations = new Map(); // Use map to deduplicate
          
          itineraries.forEach((day) => {
            if (day.accommodation) {
              const key = day.accommodation.toLowerCase().trim();
              if (!accommodations.has(key)) {
                accommodations.set(key, {
                  hotelName: day.accommodation,
                  nights: 1,
                  day: day.dayNumber,
                  description: day.description,
                  meals: day.meals
                });
              } else {
                // Increment nights for same hotel
                const existing = accommodations.get(key);
                existing.nights += 1;
              }
            }
          });
          
          hotels = Array.from(accommodations.values());
          console.log('🏨 Hotels extracted from itineraries:', hotels);
        }
        
        setScheduleHotels(Array.isArray(hotels) ? hotels : []);
      } catch (err) {
        console.error('❌ BookingStickyCard Failed to load schedule details:', err);
        setScheduleHotels([]);
      }
    };
    
    loadScheduleDetails();
  }, [selectedSchedule?.scheduleId]);

  const handleBook = async (isRetry = false) => {
    if (!user) {
      showToast('❌ Vui lòng đăng nhập để đặt tour');
      navigate('/auth/login');
      return;
    }

    if (!selectedSchedule) {
      showToast('❌ Vui lòng chọn lịch khởi hành');
      return;
    }

    // Check if schedule is cancelled
    if (selectedSchedule.status === 'CANCELLED') {
      showToast('❌ Lịch khởi hành này đã bị hủy. Vui lòng chọn lịch khác');
      return;
    }

    // Check if schedule is full
    if (selectedSchedule.availableSeats <= 0) {
      showToast('❌ Lịch khởi hành này đã hết chỗ. Vui lòng chọn lịch khác');
      return;
    }

    // Check if number of passengers exceeds available seats
    const totalPassengers = adults + children;
    if (totalPassengers > selectedSchedule.availableSeats) {
      showToast(`❌ Chỉ còn ${selectedSchedule.availableSeats} chỗ trống. Vui lòng giảm số lượng khách`);
      return;
    }

    try {
      // Call real API to create booking
      const bookingRequest = {
        scheduleId: selectedSchedule.scheduleId,
        numAdults: adults,
        numChildren: children,
        customerName: user.name || user.username || 'Khách hàng',
        customerEmail: user.email,
        customerPhone: user.phone || '',
        depositPercent: paymentType === 'deposit' ? 30 : 30,
        notes: ''
      };

      const createdBooking = await bookingApi.createBooking(bookingRequest);
      const bookingId = createdBooking.bookingId;
      const depositAmount = paymentType === 'deposit' ? Math.round(totalPrice * 0.3) : totalPrice;

      console.log('Booking created:', createdBooking);
      showToast('✅ Đặt tour thành công!');
      
      setTimeout(() => {
        navigate(`/payment/${bookingId}`, { 
          state: { 
            paymentType: paymentType === 'deposit' ? 'DEPOSIT' : 'FULL',
            amount: depositAmount,
            totalAmount: totalPrice
          } 
        });
      }, 1000);
    } catch (err) {
      console.error('Booking error:', err);
      
      // Handle specific error codes
      const statusCode = err.response?.status;
      const errorMessage = err.response?.data?.message;
      
      if (statusCode === 409 && !isRetry) {
        // 409 Conflict - User might have already booked this schedule
        // Check if previous booking was cancelled - if so, delete it and retry
        try {
          const myBookings = await bookingApi.getMyBookings();
          const existingBooking = myBookings.find(b => b.scheduleId === selectedSchedule.scheduleId);
          
          if (existingBooking) {
            if (existingBooking.status === 'CANCELLED') {
              // Previous booking was cancelled, delete it and retry
              console.log('Deleting cancelled booking:', existingBooking.bookingId);
              try {
                // Attempt to delete the cancelled booking via request cancellation
                await bookingApi.requestCancellation(existingBooking.bookingId, { reason: 'Auto-cleanup: cancelled booking' });
              } catch (delErr) {
                console.warn('Could not delete old booking, attempting rebooking anyway:', delErr);
              }
              
              // Wait a moment then retry with isRetry flag to prevent infinite loop
              await new Promise(resolve => setTimeout(resolve, 500));
              return handleBook(true); // Pass true to prevent another 409 check
            } else {
              // Previous booking is still active
              showToast(`⚠️ Bạn đã có đơn đặt cho lịch này (Trạng thái: ${existingBooking.status}). Vui lòng chọn lịch khác`);
            }
          } else {
            // No existing booking found, show generic conflict message
            showToast('⚠️ ' + errorMessage);
          }
        } catch (checkErr) {
          console.error('Error checking existing bookings:', checkErr);
          showToast('⚠️ ' + errorMessage);
        }
      } else if (statusCode === 409 && isRetry) {
        // This is a retry and still getting 409 - something is wrong on backend
        showToast('❌ Không thể đặt tour. Vui lòng liên hệ hỗ trợ');
      } else if (errorMessage) {
        showToast('❌ ' + errorMessage);
      } else {
        showToast('❌ Lỗi khi đặt tour. Vui lòng thử lại');
      }
    }
  };

  const price = tour.priceAdult || tour.price || 0;
  const totalPrice = price * adults;
  const depositAmount = Math.round(totalPrice * 0.3);
  const paymentAmount = paymentType === 'deposit' ? depositAmount : totalPrice;
  
  // Calculate average rating from reviews
  const avgRating = reviews.length > 0 
    ? (reviews.reduce((sum, r) => sum + (r.rating || 0), 0) / reviews.length).toFixed(1)
    : 0;
  const reviewCount = reviews.length;

  return (
    <div style={{ position: 'sticky', top: '90px', background: 'white', border: '1px solid #e0e0e0', borderRadius: '12px', padding: '24px' }}>
      {/* Rating */}
      <div style={{ marginBottom: '20px', paddingBottom: '16px', borderBottom: '1px solid #e0e0e0' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
          <span style={{ color: '#ffc107', fontSize: '16px' }}>{renderStarsHelper(avgRating)}</span>
          <span style={{ fontWeight: '700', color: '#0B1C3D' }}>{avgRating}</span>
          <span style={{ fontSize: '12px', color: '#999' }}>({reviewCount} đánh giá)</span>
        </div>
      </div>

      {/* Schedule selector */}
      <div style={{ marginBottom: '16px' }}>
        <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#0B1C3D', marginBottom: '8px' }}>Chọn lịch khởi hành</label>
        {schedules.length === 0 ? (
          <div style={{ padding: '12px', background: '#fff3cd', border: '1px solid #ffc107', borderRadius: '6px', color: '#856404', fontSize: '13px' }}>
            ⚠️ Hiện chưa có lịch khởi hành. Vui lòng quay lại sau.
          </div>
        ) : (
          <>
            <select
              value={selectedSchedule?.scheduleId || ''}
              onChange={(e) => {
                const scheduleId = e.target.value;
                console.log('🔄 BookingStickyCard Schedule select onChange - scheduleId:', scheduleId);
                const sched = schedules.find(s => s.scheduleId === scheduleId);
                console.log('🔄 BookingStickyCard Found schedule:', sched);
                setSelectedSchedule(sched || null);
                console.log('🔄 BookingStickyCard Set selectedSchedule to:', sched?.scheduleId);
              }}
              style={{
                width: '100%',
                padding: '10px',
                border: '1px solid #ddd',
                borderRadius: '6px',
                fontSize: '13px',
                color: '#0B1C3D'
              }}
            >
              <option value="">-- Chọn ngày khởi hành --</option>
              {schedules.map(s => (
                <option key={s.scheduleId} value={s.scheduleId}>
                  {new Date(s.departureDate).toLocaleDateString('vi-VN')} - {new Date(s.returnDate || s.endDate).toLocaleDateString('vi-VN')} ({s.availableSeats} chỗ)
                </option>
              ))}
            </select>
            
            {/* Warning messages */}
            {selectedSchedule && selectedSchedule.status === 'CANCELLED' && (
              <div style={{ marginTop: '8px', padding: '10px', background: '#f8d7da', border: '1px solid #f5c6cb', borderRadius: '6px', color: '#721c24', fontSize: '12px' }}>
                ❌ Lịch khởi hành này đã bị hủy. Vui lòng chọn lịch khác.
              </div>
            )}
            
            {selectedSchedule && selectedSchedule.availableSeats <= 0 && (
              <div style={{ marginTop: '8px', padding: '10px', background: '#f8d7da', border: '1px solid #f5c6cb', borderRadius: '6px', color: '#721c24', fontSize: '12px' }}>
                ❌ Lịch khởi hành này đã hết chỗ. Vui lòng chọn lịch khác.
              </div>
            )}
          </>
        )}
      </div>

      {/* Selected Schedule Details */}
      {selectedSchedule && (
        <div style={{ marginBottom: '16px', padding: '12px', background: '#f8f9fa', border: '1px solid #e9ecef', borderRadius: '6px' }}>
          <div style={{ fontSize: '12px', fontWeight: '600', color: '#0B1C3D', marginBottom: '10px' }}>📋 Chi tiết lịch đã chọn</div>
          
          {/* Guide Info */}
          {selectedSchedule.guideName && (
            <div style={{ marginBottom: '8px', padding: '8px', background: 'white', borderRadius: '4px', fontSize: '12px' }}>
              <div style={{ fontWeight: '600', color: '#0E7C6E', marginBottom: '2px' }}>👨‍💼 Hướng dẫn viên</div>
              <div style={{ color: '#0B1C3D' }}>{selectedSchedule.guideName}</div>
              {selectedSchedule.guideEmail && <div style={{ color: '#666', fontSize: '11px' }}>📧 {selectedSchedule.guideEmail}</div>}
            </div>
          )}

          {/* Schedule Duration */}
          <div style={{ marginBottom: '8px', padding: '8px', background: 'white', borderRadius: '4px', fontSize: '12px' }}>
            <div style={{ fontWeight: '600', color: '#0E7C6E', marginBottom: '2px' }}>📅 Thời gian lịch trình</div>
            {selectedSchedule.startDate && selectedSchedule.endDate ? (
              <div style={{ color: '#0B1C3D' }}>
                {new Date(selectedSchedule.startDate).toLocaleDateString('vi-VN')} đến {new Date(selectedSchedule.endDate).toLocaleDateString('vi-VN')}
              </div>
            ) : selectedSchedule.departureDate ? (
              <div style={{ color: '#0B1C3D' }}>
                Khởi hành: {new Date(selectedSchedule.departureDate).toLocaleDateString('vi-VN')}
              </div>
            ) : null}
          </div>

          {/* Hotels */}
          <div style={{ padding: '12px', background: '#fff8f5', border: '1px solid #ffe0cc', borderRadius: '6px', fontSize: '12px', marginBottom: '12px' }}>
            <div style={{ fontWeight: '700', color: '#0E7C6E', marginBottom: '12px', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '6px' }}>
              🏨 Khách sạn lưu trú
              {scheduleHotels.length > 0 && (
                <span style={{ fontSize: '11px', fontWeight: '600', background: '#0E7C6E', color: 'white', padding: '2px 8px', borderRadius: '12px' }}>
                  {scheduleHotels.length}
                </span>
              )}
            </div>
            {scheduleHotels && scheduleHotels.length > 0 ? (
              scheduleHotels.map((hotel, idx) => (
                <div key={idx} style={{ marginBottom: '12px', padding: '10px', background: 'white', borderRadius: '6px', border: '1px solid #ffe0cc' }}>
                  <div style={{ fontWeight: '600', color: '#0B1C3D', marginBottom: '6px', fontSize: '13px' }}>
                    {idx + 1}. {hotel.hotelName || hotel.name || 'Khách sạn'}
                  </div>
                  {hotel.nights && (
                    <div style={{ fontSize: '12px', color: '#555', marginBottom: '4px', paddingLeft: '4px' }}>
                      <strong>Số đêm:</strong> {hotel.nights} đêm
                    </div>
                  )}
                  {hotel.meals && (
                    <div style={{ fontSize: '12px', color: '#555', marginBottom: '4px', paddingLeft: '4px' }}>
                      <strong>Bữa ăn:</strong> {hotel.meals}
                    </div>
                  )}
                  {(hotel.roomType || hotel.type) && (
                    <div style={{ fontSize: '12px', color: '#555', marginBottom: '4px', paddingLeft: '4px' }}>
                      <strong>Loại phòng:</strong> {hotel.roomType || hotel.type}
                    </div>
                  )}
                </div>
              ))
            ) : (
              <div style={{ fontSize: '12px', color: '#999', fontStyle: 'italic', paddingLeft: '4px' }}>
                ℹ️ Danh sách khách sạn sẽ được cập nhật. Liên hệ với chúng tôi để biết thêm chi tiết.
              </div>
            )}
          </div>
        </div>
      )}

      {/* Guest counts */}
      <div style={{ marginBottom: '16px' }}>
        <div style={{ marginBottom: '10px' }}>
          <label style={{ fontSize: '13px', fontWeight: '600', color: '#0B1C3D', marginBottom: '6px', display: 'block' }}>Người lớn</label>
          <div style={{ display: 'flex', gap: '8px' }}>
            <button onClick={() => setAdults(Math.max(1, adults - 1))} style={{ padding: '8px 12px', border: '1px solid #ddd', borderRadius: '4px', cursor: 'pointer' }}>−</button>
            <input type="number" value={adults} onChange={(e) => setAdults(parseInt(e.target.value) || 1)} style={{ flex: 1, padding: '8px', border: '1px solid #ddd', borderRadius: '4px', textAlign: 'center' }} />
            <button onClick={() => setAdults(adults + 1)} style={{ padding: '8px 12px', border: '1px solid #ddd', borderRadius: '4px', cursor: 'pointer' }}>+</button>
          </div>
        </div>
        <div>
          <label style={{ fontSize: '13px', fontWeight: '600', color: '#0B1C3D', marginBottom: '6px', display: 'block' }}>Trẻ em</label>
          <div style={{ display: 'flex', gap: '8px' }}>
            <button onClick={() => setChildren(Math.max(0, children - 1))} style={{ padding: '8px 12px', border: '1px solid #ddd', borderRadius: '4px', cursor: 'pointer' }}>−</button>
            <input type="number" value={children} onChange={(e) => setChildren(parseInt(e.target.value) || 0)} style={{ flex: 1, padding: '8px', border: '1px solid #ddd', borderRadius: '4px', textAlign: 'center' }} />
            <button onClick={() => setChildren(children + 1)} style={{ padding: '8px 12px', border: '1px solid #ddd', borderRadius: '4px', cursor: 'pointer' }}>+</button>
          </div>
        </div>
      </div>

      {/* Payment type selector */}
      <div style={{ marginBottom: '16px', paddingBottom: '16px', borderBottom: '1px solid #e0e0e0' }}>
        <label style={{ fontSize: '13px', fontWeight: '600', color: '#0B1C3D', marginBottom: '10px', display: 'block' }}>💳 Hình thức thanh toán</label>
        <div style={{ display: 'flex', gap: '8px', flexDirection: 'column' }}>
          <button
            onClick={() => setPaymentType('deposit')}
            style={{
              padding: '10px',
              border: paymentType === 'deposit' ? '2px solid #0E7C6E' : '1px solid #ddd',
              borderRadius: '6px',
              background: paymentType === 'deposit' ? '#f0f9f8' : 'white',
              cursor: 'pointer',
              fontSize: '12px',
              fontWeight: '600',
              color: paymentType === 'deposit' ? '#0E7C6E' : '#666',
              textAlign: 'left'
            }}
          >
            💰 Thanh toán cọc (30%) - {fmt(depositAmount.toString())} đ
          </button>
          <button
            onClick={() => setPaymentType('full')}
            style={{
              padding: '10px',
              border: paymentType === 'full' ? '2px solid #0E7C6E' : '1px solid #ddd',
              borderRadius: '6px',
              background: paymentType === 'full' ? '#f0f9f8' : 'white',
              cursor: 'pointer',
              fontSize: '12px',
              fontWeight: '600',
              color: paymentType === 'full' ? '#0E7C6E' : '#666',
              textAlign: 'left'
            }}
          >
            ✅ Thanh toán toàn bộ (100%) - {fmt(totalPrice.toString())} đ
          </button>
        </div>
      </div>

      {/* Price summary */}
      <div style={{ background: '#fff3e0', padding: '12px', borderRadius: '8px', marginBottom: '16px' }}>
        <div style={{ fontSize: '12px', color: '#e65100', marginBottom: '4px' }}>
          {paymentType === 'deposit' ? 'SỐ TIỀN CẦN THANH TOÁN' : 'TỔNG TIỀN TOUR'}
        </div>
        <div style={{ fontSize: '24px', fontWeight: '700', color: '#0E7C6E' }}>{fmt(paymentAmount.toString())} đ</div>
        <div style={{ fontSize: '11px', color: '#999', marginTop: '4px' }}>
          {paymentType === 'deposit' 
            ? `Cọc (30%) • Còn lại: ${fmt(totalPrice - depositAmount)} đ thanh toán khi tour` 
            : `Thanh toán toàn bộ`}
        </div>
      </div>

      {/* CTA Button */}
      {selectedSchedule && selectedSchedule.status === 'CANCELLED' ? (
        <button disabled style={{ width: '100%', padding: '14px', background: '#ccc', color: '#999', border: 'none', borderRadius: '8px', fontSize: '14px', fontWeight: '600', cursor: 'not-allowed', marginBottom: '8px' }}>
          ❌ Lịch này đã bị hủy
        </button>
      ) : selectedSchedule && selectedSchedule.availableSeats <= 0 ? (
        <button disabled style={{ width: '100%', padding: '14px', background: '#ccc', color: '#999', border: 'none', borderRadius: '8px', fontSize: '14px', fontWeight: '600', cursor: 'not-allowed', marginBottom: '8px' }}>
          ❌ Lịch này đã hết chỗ
        </button>
      ) : selectedSchedule && (adults + children) > selectedSchedule.availableSeats ? (
        <button disabled style={{ width: '100%', padding: '14px', background: '#ccc', color: '#999', border: 'none', borderRadius: '8px', fontSize: '14px', fontWeight: '600', cursor: 'not-allowed', marginBottom: '8px' }}>
          ❌ Quá số lượng khách ({selectedSchedule.availableSeats} chỗ)
        </button>
      ) : (
        <button onClick={handleBook} style={{ width: '100%', padding: '14px', background: '#0E7C6E', color: 'white', border: 'none', borderRadius: '8px', fontSize: '14px', fontWeight: '600', cursor: 'pointer', marginBottom: '8px' }}>
          Đặt tour ngay
        </button>
      )}

      {/* Features */}
      <div style={{ fontSize: '12px', color: '#666' }}>
        <div style={{ marginBottom: '8px', display: 'flex', gap: '6px' }}>✅ <span>Xác nhận ngay sau khi đặt</span></div>
        <div style={{ marginBottom: '8px', display: 'flex', gap: '6px' }}>✅ <span>Hỗ trợ 24/7</span></div>
        <div style={{ display: 'flex', gap: '6px' }}>✅ <span>Hoàn tiền 100% nếu hủy trước 3 ngày</span></div>
      </div>
    </div>
  );
}

export default function TourDetailPage({ user, favs, toggleFav, showToast }) {
  const { tourId } = useParams();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  
  const [tour, setTour] = useState(null);
  const [schedules, setSchedules] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [itineraries, setItineraries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isFavorited, setIsFavorited] = useState(false);
  const [activeTab, setActiveTab] = useState(searchParams.get('tab') || 'overview');
  const [openDay, setOpenDay] = useState(null);
  const [reviewPage, setReviewPage] = useState(0);
  const [reviewTotal, setReviewTotal] = useState(0);
  const [selectedScheduleForView, setSelectedScheduleForView] = useState(null);
  const [scheduleVehicles, setScheduleVehicles] = useState([]);
  const [scheduleHotelsDetail, setScheduleHotelsDetail] = useState([]);
  
  // Review form state
  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: '', bookingId: '' });
  const [hoverRating, setHoverRating] = useState(0);
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);
  const [reviewSuccess, setReviewSuccess] = useState(false);
  const [completedBookings, setCompletedBookings] = useState([]);
  const [loadingCompletedBookings, setLoadingCompletedBookings] = useState(false);
  
  // Edit review state
  const [isEditingReview, setIsEditingReview] = useState(false);
  const [editingReviewId, setEditingReviewId] = useState(null);
  const [editingReviewData, setEditingReviewData] = useState({ rating: 5, comment: '' });
  const [editingHoverRating, setEditingHoverRating] = useState(0);
  const [isUpdatingReview, setIsUpdatingReview] = useState(false);

  // Update activeTab when URL tab parameter changes
  useEffect(() => {
    const tabFromUrl = searchParams.get('tab');
    if (tabFromUrl) {
      console.log('📌 Tab from URL:', tabFromUrl);
      setActiveTab(tabFromUrl);
    }
  }, [searchParams]);

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);

        // Load tour
        try {
          const tourData = await tourApi.getTourById(tourId);
          setTour(tourData);
        } catch (err) {
          console.error('Tour error:', err);
          setTour(null);
        }

        // Load itineraries + schedules in parallel (for complete itinerary data)
        try {
          console.log('📋 Loading itineraries from both endpoints in parallel...');
          
          // Load both endpoints at the same time
          const [itinerariesFromTour, schedulesFromAll] = await Promise.allSettled([
            tourApi.getTourItineraries(tourId),
            scheduleApi.getByTourId(tourId)
          ]).then(results => [
            results[0].status === 'fulfilled' ? results[0].value : [],
            results[1].status === 'fulfilled' ? results[1].value : []
          ]);
          
          console.log('📋 TourApi itineraries:', itinerariesFromTour);
          console.log('📋 ScheduleApi full schedules:', schedulesFromAll);
          
          // Use itineraries if available, otherwise use schedules
          const itinerariesData = (itinerariesFromTour && itinerariesFromTour.length > 0) 
            ? itinerariesFromTour 
            : schedulesFromAll;
          
          if (itinerariesData?.length > 0) {
            console.log('📋 Final itineraries:', itinerariesData[0]);
          }
          setItineraries(itinerariesData || []);
        } catch (err) {
          console.error('❌ Itineraries error:', err);
          setItineraries([]);
        }

        // Load schedules
        try {
          const schedulesData = await scheduleApi.getAvailableByTourId(tourId);
          console.log('📅 Schedules loaded:', schedulesData);
          // Filter out CANCELLED schedules to prevent booking
          const validSchedules = (schedulesData || []).filter(s => s.status !== 'CANCELLED' && s.availableSeats > 0);
          setSchedules(validSchedules);
        } catch (err) {
          console.error('❌ Schedules error:', err);
          setSchedules([]);
        }

        // Load reviews
        try {
          const reviewsData = await reviewApi.getByTourId(tourId);
          console.log('⭐ Reviews loaded:', reviewsData);
          setReviews(reviewsData || []);
        } catch (err) {
          console.error('❌ Reviews error:', err);
          setReviews([]);
        }

        // Check favorites
        const token = localStorage.getItem(TOKEN_KEY);
        if (token && user) {
          try {
            const fav = await favApi.getAllFavorites();
            const isFav = fav?.some(f => (f.tourId || f.id) === tourId);
            setIsFavorited(!!isFav);
          } catch (err) {
            console.warn('Favorites error:', err);
          }
        }

        // Load completed bookings for this tour (for review form)
        if (token && user) {
          try {
            setLoadingCompletedBookings(true);
            const myBookings = await bookingApi.getMyBookings();
            console.log('📚 All my bookings:', myBookings);
            console.log('📚 Number of bookings:', myBookings?.length);
            console.log('📚 Current tourId looking for:', tourId);
            
            // Log first booking structure for debugging
            if (myBookings && myBookings.length > 0) {
              console.log('📚 First booking structure:', myBookings[0]);
              console.log('📚 First booking keys:', Object.keys(myBookings[0]));
              console.log('📚 First booking schedule:', myBookings[0].schedule);
              console.log('📚 First booking tour:', myBookings[0].tour);
            }
            
            // Filter for COMPLETED bookings of this specific tour
            const completedForTour = (myBookings || []).filter(booking => {
              // Try multiple ways to get tour ID
              const bookingTourId = 
                booking.schedule?.tour?.tourId || 
                booking.tour?.tourId ||
                booking.tourId;
              
              const isCompleted = booking.status === 'COMPLETED';
              const isSameTour = bookingTourId === tourId;
              
              console.log('📚 Booking:', booking.bookingCode, 
                '| TourId:', bookingTourId, 
                '| Status:', booking.status, 
                '| Match:', isSameTour && isCompleted);
              
              return isCompleted && isSameTour;
            });
            
            console.log('📚 Completed bookings for this tour:', completedForTour);
            setCompletedBookings(completedForTour);
          } catch (err) {
            console.warn('Failed to load completed bookings:', err);
            setCompletedBookings([]);
          } finally {
            setLoadingCompletedBookings(false);
          }
        }
      } catch (error) {
        console.error('Load error:', error);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [tourId, user]);

  // Load vehicle and hotel details when schedule is selected for viewing
  useEffect(() => {
    const loadScheduleDetails = async () => {
      console.log('📍 useEffect triggered - selectedScheduleForView:', selectedScheduleForView?.scheduleId);
      
      if (!selectedScheduleForView?.scheduleId) {
        console.log('📍 No schedule selected, clearing vehicles/hotels');
        setScheduleVehicles([]);
        setScheduleHotelsDetail([]);
        return;
      }

      try {
        console.log('🔄 Loading schedule details for viewing scheduleId:', selectedScheduleForView.scheduleId);
        
        // Get full schedule details
        const fullSchedule = await scheduleApi.getById(selectedScheduleForView.scheduleId);
        console.log('📋 Full schedule details:', fullSchedule);
        console.log('📋 Full schedule keys:', fullSchedule ? Object.keys(fullSchedule) : 'N/A');
        
        // Extract vehicles and hotels from full schedule response
        let vehicles = fullSchedule?.vehicles || [];
        let hotels = fullSchedule?.hotels || [];
        
        console.log('🚗 Vehicles from fullSchedule:', vehicles);
        console.log('🏨 Hotels from fullSchedule:', hotels);
        console.log('🏨 Hotels is array?', Array.isArray(hotels));
        console.log('🏨 Hotels length:', hotels?.length);
        
        // If vehicles empty, try to fetch from separate endpoint
        if (!Array.isArray(vehicles) || vehicles.length === 0) {
          console.log('🚗 Vehicles empty, fetching from separate endpoint...');
          try {
            const vehiclesFromApi = await scheduleApi.getVehiclesByScheduleId(selectedScheduleForView.scheduleId);
            vehicles = Array.isArray(vehiclesFromApi) ? vehiclesFromApi : [];
            console.log('🚗 Vehicles from API:', vehicles);
          } catch (vehicleErr) {
            console.warn('⚠️ Failed to fetch vehicles separately:', vehicleErr);
          }
        }
        
        // If hotels array is empty, try to fetch from separate endpoint first
        if (!Array.isArray(hotels) || hotels.length === 0) {
          console.log('🏨 Hotels empty, trying separate endpoint first...');
          try {
            const hotelsFromApi = await scheduleApi.getHotelsByScheduleId(selectedScheduleForView.scheduleId);
            if (Array.isArray(hotelsFromApi) && hotelsFromApi.length > 0) {
              hotels = hotelsFromApi;
              console.log('🏨 Hotels from API:', hotels);
            }
          } catch (hotelErr) {
            console.warn('⚠️ Failed to fetch hotels from API:', hotelErr);
            // If API fails, try extracting from itineraries as fallback
            console.log('🏨 Extracting from itineraries as fallback...');
            const itineraries = fullSchedule?.itineraries || [];
            const accommodations = [];
            
            itineraries.forEach((day) => {
              if (day.accommodation) {
                const exists = accommodations.find(acc => 
                  acc.hotelName.toLowerCase().trim() === day.accommodation.toLowerCase().trim()
                );
                
                if (!exists) {
                  accommodations.push({
                    hotelName: day.accommodation,
                    nights: 1,
                    day: day.dayNumber,
                    description: day.description,
                    meals: day.meals
                  });
                } else {
                  exists.nights += 1;
                }
              }
            });
            
            if (accommodations.length > 0) {
              hotels = accommodations;
              console.log('🏨 Hotels extracted from itineraries:', hotels);
            }
          }
        }
        
        console.log('✅ Final vehicles to display:', vehicles);
        console.log('✅ Final hotels to display:', hotels);
        
        setScheduleVehicles(Array.isArray(vehicles) ? vehicles : []);
        setScheduleHotelsDetail(Array.isArray(hotels) ? hotels : []);
      } catch (err) {
        console.error('❌ Failed to load schedule details:', err);
        // Only clear if there's a critical error - don't lose previous data
        setScheduleVehicles(prev => {
          console.log('ℹ️ Keeping previous vehicles due to error:', prev);
          return prev;
        });
        setScheduleHotelsDetail(prev => {
          console.log('ℹ️ Keeping previous hotels due to error:', prev);
          return prev;
        });
      }
    };

    loadScheduleDetails();
  }, [selectedScheduleForView?.scheduleId]);

  const handleToggleFavorite = async () => {
    const token = localStorage.getItem(TOKEN_KEY);
    if (!token) {
      showToast('❌ Vui lòng đăng nhập');
      navigate('/auth/login');
      return;
    }

    try {
      const res = await favApi.toggleFavorite(tourId);
      setIsFavorited(res.isFavorited);
      showToast(res.isFavorited ? '❤️ Đã yêu thích' : '🤍 Bỏ yêu thích');
    } catch (err) {
      showToast('❌ Có lỗi xảy ra');
    }
  };

  // Handle review submission
  const handleSubmitReview = async (e) => {
    e.preventDefault();
    
    const token = localStorage.getItem(TOKEN_KEY);
    if (!token) {
      showToast('❌ Vui lòng đăng nhập để đánh giá');
      navigate('/auth/login');
      return;
    }

    if (!reviewForm.rating || !reviewForm.comment.trim()) {
      showToast('❌ Vui lòng chọn số sao và nhập nhận xét');
      return;
    }

    if (!reviewForm.bookingId) {
      showToast('❌ Vui lòng chọn lần tour bạn muốn đánh giá');
      return;
    }

    try {
      setIsSubmittingReview(true);
      
      // Log user information
      console.log('👤 User object:', user);
      console.log('👤 User ID:', user?.id);
      console.log('👤 User userId:', user?.userId);
      
      const reviewPayload = {
        bookingId: reviewForm.bookingId,
        rating: reviewForm.rating,
        comment: reviewForm.comment
      };
      console.log('📤 Sending review payload:', JSON.stringify(reviewPayload, null, 2));
      
      const newReview = await reviewApi.create(reviewPayload);
      
      // Add new review to the list
      setReviews([newReview, ...reviews]);
      setReviewForm({ rating: 5, comment: '', bookingId: '' });
      setReviewSuccess(true);
      showToast('✅ Đánh giá của bạn đã được gửi');
      
      // 🔔 Backend automatically sends notifications after review created:
      // - REVIEW_RECEIVED → to customer (thank you for review)
      // - NEW_REVIEW → to admin (new review to reply)
      // Refresh notification count to show new notifications
      setTimeout(() => {
        try {
          notificationService.countUnread().catch(err => 
            console.warn('⚠️ Failed to update unread count:', err)
          );
        } catch (err) {
          console.warn('⚠️ Notification refresh skipped:', err);
        }
      }, 500);
      
      // Reset success message after 3 seconds
      setTimeout(() => setReviewSuccess(false), 3000);
    } catch (err) {
      console.error('❌ Failed to submit review:', err);
      console.error('📍 Error status:', err.response?.status);
      console.error('📍 Error data:', err.response?.data);
      console.error('📍 Error message:', err.response?.data?.message);
      console.error('📍 Full error:', JSON.stringify(err.response?.data, null, 2));
      
      // Show detailed error message
      if (err.response?.data?.errors) {
        console.error('📍 Validation errors:', err.response.data.errors);
      }
      
      const errorMsg = err.response?.data?.message || 'Không thể gửi đánh giá, vui lòng thử lại';
      showToast('❌ ' + errorMsg);
    } finally {
      setIsSubmittingReview(false);
    }
  };

  // Handle edit review
  const handleEditReview = (review) => {
    setEditingReviewId(review.reviewId);
    setEditingReviewData({ rating: review.rating, comment: review.comment });
    setIsEditingReview(true);
  };

  // Handle update review
  const handleUpdateReview = async (e) => {
    e.preventDefault();
    
    if (!editingReviewData.rating || !editingReviewData.comment.trim()) {
      showToast('❌ Vui lòng chọn số sao và nhập nhận xét');
      return;
    }

    try {
      setIsUpdatingReview(true);
      
      const updatePayload = {
        rating: editingReviewData.rating,
        comment: editingReviewData.comment
      };
      
      console.log('📝 Updating review:', editingReviewId, updatePayload);
      await reviewApi.update(editingReviewId, updatePayload);
      
      // Update review in the list
      setReviews(reviews.map(r => 
        r.reviewId === editingReviewId 
          ? { ...r, ...updatePayload }
          : r
      ));
      
      setIsEditingReview(false);
      setEditingReviewId(null);
      showToast('✅ Cập nhật đánh giá thành công');
    } catch (err) {
      console.error('❌ Failed to update review:', err);
      const errorMsg = err.response?.data?.message || 'Không thể cập nhật đánh giá, vui lòng thử lại';
      showToast('❌ ' + errorMsg);
    } finally {
      setIsUpdatingReview(false);
    }
  };

  // Handle delete review
  const handleDeleteReview = async (reviewId) => {
    try {
      console.log('🗑️ Deleting review:', reviewId);
      await reviewApi.deleteReview(reviewId);
      
      // Remove review from the list
      setReviews(reviews.filter(r => r.reviewId !== reviewId));
      showToast('✅ Xóa đánh giá thành công');
    } catch (err) {
      console.error('❌ Failed to delete review:', err);
      const errorMsg = err.response?.data?.message || 'Không thể xóa đánh giá, vui lòng thử lại';
      showToast('❌ ' + errorMsg);
    }
  };

  const handleReplySubmit = async (reviewId, replyComment) => {
    try {
      console.log('💬 [TourDetailPage] Admin replying to review:', reviewId);
      await reviewApi.addReply(reviewId, replyComment);
      
      // Refresh reviews to show the new reply
      const updatedReviews = await reviewApi.getByTourId(tourId);
      setReviews(updatedReviews);
      
      showToast('✅ Gửi phản hồi thành công');
    } catch (err) {
      console.error('❌ Failed to submit reply:', err);
      const errorMsg = err.response?.data?.message || 'Không thể gửi phản hồi, vui lòng thử lại';
      throw new Error(errorMsg);
    }
  };

  const handleDeleteReply = async (reviewId) => {
    try {
      console.log('🗑️ [TourDetailPage] Admin deleting reply from review:', reviewId);
      await reviewApi.deleteReply(reviewId);
      
      // Refresh reviews to remove the reply
      const updatedReviews = await reviewApi.getByTourId(tourId);
      setReviews(updatedReviews);
      
      showToast('✅ Xóa phản hồi thành công');
    } catch (err) {
      console.error('❌ Failed to delete reply:', err);
      const errorMsg = err.response?.data?.message || 'Không thể xóa phản hồi, vui lòng thử lại';
      showToast('❌ ' + errorMsg);
    }
  };

  const handleToggleVisibility = async (reviewId, isHidden) => {
    try {
      console.log('👁️ [TourDetailPage] Toggling review visibility:', reviewId, 'Hidden:', isHidden);
      await reviewApi.toggleReviewVisibility(reviewId, isHidden);
      
      // Refresh reviews to update visibility status
      const updatedReviews = await reviewApi.getByTourId(tourId);
      setReviews(updatedReviews);
      
      showToast(isHidden ? '✅ Đã ẩn bình luận' : '✅ Đã hiển thị bình luận');
    } catch (err) {
      console.error('❌ Failed to toggle visibility:', err);
      const errorMsg = err.response?.data?.message || 'Không thể cập nhật trạng thái bình luận, vui lòng thử lại';
      showToast('❌ ' + errorMsg);
    }
  };

  if (loading) {
    return <div className="page" style={{ padding: '60px 20px', textAlign: 'center' }}>⏳ Đang tải...</div>;
  }

  if (!tour) {
    return (
      <div className="page" style={{ padding: '60px 20px', textAlign: 'center', minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ fontSize: '48px', marginBottom: '16px' }}>❌</div>
        <h1 style={{ fontSize: '24px', color: '#0B1C3D', marginBottom: '12px', fontWeight: '700' }}>Tour không tồn tại</h1>
        <p style={{ fontSize: '14px', color: '#666', marginBottom: '24px', maxWidth: '400px' }}>
          Tour bạn đang tìm kiếm không có sẵn hoặc ID không hợp lệ. Vui lòng quay lại trang chủ để chọn tour khác.
        </p>
        <button
          onClick={() => navigate('/')}
          style={{
            padding: '12px 32px',
            background: '#0E7C6E',
            color: 'white',
            border: 'none',
            borderRadius: '6px',
            fontSize: '14px',
            fontWeight: '600',
            cursor: 'pointer',
            transition: 'background 0.3s'
          }}
          onMouseEnter={(e) => e.target.style.background = '#0a5f54'}
          onMouseLeave={(e) => e.target.style.background = '#0E7C6E'}
        >
          ← Quay lại trang chủ
        </button>
      </div>
    );
  }

  const { emoji, gradient } = GradientHero({ tour });
  const avgRating = reviews.length > 0 ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1) : 4.5;
  const ratingCounts = { 5: reviews.filter(r => r.rating === 5).length, 4: reviews.filter(r => r.rating === 4).length, 3: reviews.filter(r => r.rating === 3).length, 2: reviews.filter(r => r.rating === 2).length, 1: reviews.filter(r => r.rating === 1).length };

  return (
    <div className="page">
      {/* HERO SECTION */}
      <section style={{ background: gradient, paddingTop: '0', paddingBottom: '0', minHeight: '480px', display: 'flex', alignItems: 'flex-end', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.3)' }}></div>
        <div style={{ position: 'relative', zIndex: 2, width: '100%', padding: '60px 0' }}>
          <div className="container">
            {/* Back Button */}
            <button 
              onClick={() => navigate(-1)}
              style={{ 
                background: 'rgba(255,255,255,0.2)', 
                border: '1px solid rgba(255,255,255,0.3)',
                color: 'white', 
                padding: '8px 16px', 
                borderRadius: '6px',
                fontSize: '14px',
                cursor: 'pointer',
                marginBottom: '16px',
                transition: 'all 0.3s',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px'
              }}
              onMouseEnter={(e) => {
                e.target.style.background = 'rgba(255,255,255,0.3)';
              }}
              onMouseLeave={(e) => {
                e.target.style.background = 'rgba(255,255,255,0.2)';
              }}
            >
              ← Quay lại
            </button>

            {/* Title & Badge */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div>
                <div style={{ fontSize: '48px', marginBottom: '20px', color: 'white', display: 'flex', alignItems: 'center', gap: '16px' }}>
                  <span>{emoji}</span>
                  {tour.title}
                </div>
                <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                  <span style={{ background: 'rgba(255,255,255,0.2)', color: 'white', padding: '6px 12px', borderRadius: '20px', fontSize: '12px', fontWeight: '600' }}>📅 {tour.durationDays} ngày {tour.durationNights} đêm</span>
                  <span style={{ background: 'rgba(255,255,255,0.2)', color: 'white', padding: '6px 12px', borderRadius: '20px', fontSize: '12px', fontWeight: '600' }}>📍 {tour.destination}</span>
                  <span style={{ background: 'rgba(255,255,255,0.2)', color: 'white', padding: '6px 12px', borderRadius: '20px', fontSize: '12px', fontWeight: '600' }}>🏨 {tour.tourType?.name}</span>
                </div>
              </div>
              <button onClick={handleToggleFavorite} style={{ fontSize: '48px', background: 'none', border: 'none', cursor: 'pointer', marginTop: '20px' }}>
                {isFavorited ? '❤️' : '🤍'}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* STICKY TAB NAVIGATION */}
      <div style={{ background: 'white', borderBottom: '1px solid #e0e0e0', position: 'sticky', top: '68px', zIndex: 100 }}>
        <div className="container">
          <div style={{ display: 'flex', gap: '0' }}>
            {['overview', 'itinerary', 'schedules', 'reviews'].map(tab => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                style={{
                  flex: 1,
                  padding: '16px',
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  fontSize: '14px',
                  fontWeight: '600',
                  color: activeTab === tab ? '#0E7C6E' : '#999',
                  borderBottom: activeTab === tab ? '3px solid #0E7C6E' : 'none',
                  transition: 'all 0.3s'
                }}
              >
                {tab === 'overview' && '📋 Tổng quan'}
                {tab === 'itinerary' && '🗺️ Lịch trình'}
                {tab === 'schedules' && '🚗 Lịch xe & Khách sạn'}
                {tab === 'reviews' && '⭐ Đánh giá'}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* MAIN CONTENT */}
      <section style={{ padding: '40px 0' }}>
        <div className="container">
          <div style={{ display: 'grid', gridTemplateColumns: '2fr 360px', gap: '40px' }}>
            {/* LEFT - CONTENT TABS */}
            <div>
              {/* OVERVIEW */}
              {activeTab === 'overview' && (
                <div>
                  <h2 style={{ fontSize: '24px', marginBottom: '16px', color: '#0B1C3D', fontWeight: '700' }}>Tổng quan</h2>
                  <p style={{ color: '#666', lineHeight: '1.8', marginBottom: '30px' }}>{tour.description}</p>
                  
                  <h3 style={{ fontSize: '18px', marginBottom: '12px', color: '#0B1C3D', fontWeight: '600' }}>Điểm nổi bật</h3>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '30px' }}>
                    <div style={{ padding: '16px', background: '#f9f9f9', borderRadius: '8px' }}>
                      <div style={{ fontSize: '24px', marginBottom: '8px' }}>⭐</div>
                      <div style={{ fontWeight: '600', color: '#0B1C3D', marginBottom: '4px' }}>Chất lượng cao</div>
                      <div style={{ fontSize: '12px', color: '#666' }}>Dịch vụ 5 sao, hướng dẫn chuyên nghiệp</div>
                    </div>
                    <div style={{ padding: '16px', background: '#f9f9f9', borderRadius: '8px' }}>
                      <div style={{ fontSize: '24px', marginBottom: '8px' }}>🏆</div>
                      <div style={{ fontWeight: '600', color: '#0B1C3D', marginBottom: '4px' }}>Giá tốt nhất</div>
                      <div style={{ fontSize: '12px', color: '#666' }}>Mức giá cạnh tranh, không phí ẩn</div>
                    </div>
                    <div style={{ padding: '16px', background: '#f9f9f9', borderRadius: '8px' }}>
                      <div style={{ fontSize: '24px', marginBottom: '8px' }}>🎯</div>
                      <div style={{ fontWeight: '600', color: '#0B1C3D', marginBottom: '4px' }}>Yên tâm</div>
                      <div style={{ fontSize: '12px', color: '#666' }}>Bảo hiểm đầy đủ, hỗ trợ 24/7</div>
                    </div>
                    <div style={{ padding: '16px', background: '#f9f9f9', borderRadius: '8px' }}>
                      <div style={{ fontSize: '24px', marginBottom: '8px' }}>📅</div>
                      <div style={{ fontWeight: '600', color: '#0B1C3D', marginBottom: '4px' }}>Linh hoạt</div>
                      <div style={{ fontSize: '12px', color: '#666' }}>Hoàn tiền trước 3 ngày</div>
                    </div>
                  </div>

                  <h3 style={{ fontSize: '18px', marginBottom: '12px', color: '#0B1C3D', fontWeight: '600' }}>Thông tin chi tiết</h3>
                  <div style={{ background: '#f9f9f9', padding: '20px', borderRadius: '8px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                    <div><div style={{ fontSize: '12px', color: '#999', marginBottom: '4px' }}>Mức giá từ</div><div style={{ fontSize: '18px', fontWeight: '700', color: '#0E7C6E' }}>{fmt((tour.priceAdult || tour.price)?.toString() || '0')} đ</div></div>
                    <div><div style={{ fontSize: '12px', color: '#999', marginBottom: '4px' }}>Thời lượng</div><div style={{ fontSize: '18px', fontWeight: '700', color: '#0E7C6E' }}>{tour.durationDays} ngày {tour.durationNights} đêm</div></div>
                    <div><div style={{ fontSize: '12px', color: '#999', marginBottom: '4px' }}>Loại tour</div><div style={{ fontSize: '18px', fontWeight: '700', color: '#0E7C6E' }}>{tour.tourType?.name}</div></div>
                    <div><div style={{ fontSize: '12px', color: '#999', marginBottom: '4px' }}>Điểm đến</div><div style={{ fontSize: '18px', fontWeight: '700', color: '#0E7C6E' }}>{tour.destination}</div></div>
                  </div>
                </div>
              )}

              {/* ITINERARY */}
              {activeTab === 'itinerary' && (
                <div>
                  <h2 style={{ fontSize: '24px', marginBottom: '24px', color: '#0B1C3D', fontWeight: '700' }}>Lịch trình chi tiết</h2>
                  {itineraries.length === 0 ? (
                    <div style={{ padding: '20px', background: '#f5f5f5', borderRadius: '8px', color: '#999' }}>
                      ℹ️ Chưa có lịch trình chi tiết
                    </div>
                  ) : (
                    itineraries.map((day, index) => (
                      <ItineraryDay
                        key={day.id || index}
                        day={day.day || day.dayNumber}
                        data={day}
                        index={index}
                      />
                    ))
                  )}
                </div>
              )}

              {/* SCHEDULES - VEHICLES & HOTELS */}
              {activeTab === 'schedules' && (
                <div>
                  <h2 style={{ fontSize: '24px', marginBottom: '24px', color: '#0B1C3D', fontWeight: '700' }}>🚗 Lịch xe & 🏨 Khách sạn</h2>
                  
                  {schedules.length === 0 ? (
                    <div style={{ padding: '20px', background: '#f5f5f5', borderRadius: '8px', color: '#999' }}>
                      ℹ️ Hiện chưa có lịch khởi hành nào
                    </div>
                  ) : (
                    <>
                      {!selectedScheduleForView ? (
                        <div style={{ padding: '20px', background: '#fff3e0', borderRadius: '8px', color: '#e65100', fontSize: '13px' }}>
                          👆 Vui lòng chọn một lịch khởi hành ở trên để xem chi tiết phương tiện và khách sạn
                        </div>
                      ) : (
                        <>
                      {/* VEHICLES SECTION */}
                      <div style={{ marginTop: '30px', marginBottom: '30px' }}>
                        <h3 style={{ fontSize: '18px', marginBottom: '16px', color: '#0B1C3D', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '8px' }}>
                          🚗 Phương tiện di chuyển
                          {scheduleVehicles.length > 0 && (
                            <span style={{ fontSize: '12px', fontWeight: '600', background: '#0E7C6E', color: 'white', padding: '2px 8px', borderRadius: '12px' }}>
                              {scheduleVehicles.length}
                            </span>
                          )}
                        </h3>
                        
                        {scheduleVehicles.length === 0 ? (
                          <div style={{ padding: '16px', background: '#f5f5f5', borderRadius: '6px', color: '#999', fontSize: '13px' }}>
                            ℹ️ Danh sách phương tiện sẽ được cập nhật
                          </div>
                        ) : (
                          <div style={{ display: 'grid', gap: '16px' }}>
                            {scheduleVehicles.map((vehicle, idx) => (
                              <div key={idx} style={{ padding: '16px', border: '1px solid #e0e0e0', borderRadius: '8px', background: '#fafafa' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px', paddingBottom: '12px', borderBottom: '1px solid #e0e0e0' }}>
                                  <div style={{ flex: 1 }}>
                                    <div style={{ fontWeight: '600', color: '#0B1C3D', fontSize: '14px', marginBottom: '4px' }}>
                                      {idx + 1}. {vehicle.legDescription || `Chặng ${idx + 1}`}
                                    </div>
                                    <div style={{ fontSize: '12px', color: '#666' }}>
                                      🚗 {vehicle.vehicleName || vehicle.vehicle?.name || 'Phương tiện'}
                                    </div>
                                  </div>
                                  {vehicle.pricePerPerson && (
                                    <div style={{ textAlign: 'right', paddingLeft: '12px' }}>
                                      <div style={{ fontSize: '12px', color: '#999', marginBottom: '4px' }}>Giá</div>
                                      <div style={{ fontWeight: '700', fontSize: '16px', color: '#0E7C6E' }}>
                                        {fmt(vehicle.pricePerPerson.toString())}
                                      </div>
                                      <div style={{ fontSize: '11px', color: '#666' }}>đ/người</div>
                                    </div>
                                  )}
                                </div>
                                {vehicle.vehicle && (
                                  <div style={{ display: 'grid', gap: '6px', fontSize: '13px', color: '#666', paddingLeft: '12px' }}>
                                    {vehicle.vehicle.type && <div>🚌 <strong>Loại:</strong> {vehicle.vehicle.type}</div>}
                                    {vehicle.vehicle.licensePlate && <div>📍 <strong>Biển số:</strong> {vehicle.vehicle.licensePlate}</div>}
                                    {vehicle.vehicle.capacity && <div>👥 <strong>Sức chứa:</strong> {vehicle.vehicle.capacity} chỗ</div>}
                                    {vehicle.departureTime && <div>⏰ <strong>Khởi hành:</strong> {vehicle.departureTime}</div>}
                                    {vehicle.arrivalTime && <div>🏁 <strong>Đến:</strong> {vehicle.arrivalTime}</div>}
                                    {vehicle.estimatedDuration && <div>⏱️ <strong>Thời gian:</strong> {vehicle.estimatedDuration}</div>}
                                  </div>
                                )}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                      {/* HOTELS SECTION */}
                      <div style={{ marginTop: '30px' }}>
                        <h3 style={{ fontSize: '18px', marginBottom: '16px', color: '#0B1C3D', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '8px' }}>
                          🏨 Khách sạn lưu trú
                          {scheduleHotelsDetail.length > 0 && (
                            <span style={{ fontSize: '12px', fontWeight: '600', background: '#0E7C6E', color: 'white', padding: '2px 8px', borderRadius: '12px' }}>
                              {scheduleHotelsDetail.length}
                            </span>
                          )}
                        </h3>
                        
                        {scheduleHotelsDetail.length === 0 ? (
                          <div style={{ padding: '16px', background: '#f5f5f5', borderRadius: '6px', color: '#999', fontSize: '13px' }}>
                            ℹ️ Danh sách khách sạn sẽ được cập nhật
                          </div>
                        ) : (
                          <div style={{ display: 'grid', gap: '16px' }}>
                            {scheduleHotelsDetail.map((hotel, idx) => (
                              <div key={idx} style={{ padding: '16px', border: '1px solid #e0e0e0', borderRadius: '8px', background: '#fafafa' }}>
                                <div style={{ fontWeight: '600', color: '#0B1C3D', marginBottom: '8px', fontSize: '14px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                                  {idx + 1}. {hotel.hotelName || hotel.hotel?.name || 'Khách sạn'} 
                                  {hotel.hotel?.starRating && <span>{'⭐'.repeat(Math.round(hotel.hotel.starRating))}</span>}
                                  {hotel.nights && <span style={{ fontSize: '12px', fontWeight: '400', color: '#666', marginLeft: 'auto' }}>({hotel.nights} đêm)</span>}
                                </div>
                                <div style={{ display: 'grid', gap: '6px', fontSize: '13px', color: '#666', paddingLeft: '12px' }}>
                                  {(hotel.checkInDate || hotel.startDate) && (
                                    <div>📅 <strong>Nhận phòng:</strong> {new Date(hotel.checkInDate || hotel.startDate).toLocaleDateString('vi-VN')}</div>
                                  )}
                                  {(hotel.checkOutDate || hotel.endDate) && (
                                    <div>📅 <strong>Trả phòng:</strong> {new Date(hotel.checkOutDate || hotel.endDate).toLocaleDateString('vi-VN')}</div>
                                  )}
                                  {hotel.nights && (
                                    <div>🌙 <strong>Số đêm:</strong> {hotel.nights} đêm</div>
                                  )}
                                  {hotel.numRooms && <div>🛏️ <strong>Số phòng:</strong> {hotel.numRooms}</div>}
                                  {hotel.room?.type && <div>🏠 <strong>Loại phòng:</strong> {hotel.room.type}</div>}
                                  {hotel.roomType && <div>🏠 <strong>Loại phòng:</strong> {hotel.roomType}</div>}
                                  {hotel.meals && <div>🍽️ <strong>Bữa ăn:</strong> {hotel.meals}</div>}
                                  {hotel.totalPrice && <div>💰 <strong>Tổng giá:</strong> {fmt(hotel.totalPrice.toString())} đ</div>}
                                  {hotel.room?.pricePerNight && <div>💵 <strong>Giá/đêm:</strong> {fmt(hotel.room.pricePerNight.toString())} đ</div>}
                                </div>
                              </div>
                            ))}
                          </div>
                        )}

                        {/* Cost Summary */}
                        {selectedScheduleForView && (selectedScheduleForView.totalTransportCostPerPerson || scheduleHotelsDetail.length > 0) && (
                          <div style={{ marginTop: '24px', padding: '16px', background: '#f0f9f8', border: '1px solid #0E7C6E', borderRadius: '8px' }}>
                            <h4 style={{ fontSize: '14px', fontWeight: '700', color: '#0E7C6E', margin: '0 0 12px 0' }}>💰 Tóm tắt chi phí</h4>
                            <div style={{ display: 'grid', gap: '8px' }}>
                              {scheduleHotelsDetail.length > 0 && scheduleHotelsDetail[0]?.nights && (
                                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', color: '#0B1C3D' }}>
                                  <span><strong>🌙 Số đêm:</strong></span>
                                  <span style={{ fontWeight: '600', color: '#0E7C6E' }}>{scheduleHotelsDetail[0].nights} đêm</span>
                                </div>
                              )}
                              {selectedScheduleForView.totalTransportCostPerPerson && (
                                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', color: '#0B1C3D' }}>
                                  <span><strong>🚗 Vận chuyển/người:</strong></span>
                                  <span style={{ fontWeight: '600', color: '#0E7C6E' }}>{fmt(selectedScheduleForView.totalTransportCostPerPerson.toString())} đ</span>
                                </div>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                        </>
                      )}
                    </>
                  )}
                </div>
              )}

              {/* REVIEWS */}
              {activeTab === 'reviews' && (
                <div>
                  <h2 style={{ fontSize: '24px', marginBottom: '24px', color: '#0B1C3D', fontWeight: '700' }}>Đánh giá từ khách hàng ({reviews.length})</h2>
                  
                  {/* Rating Summary */}
                  <div style={{ background: '#f9f9f9', padding: '24px', borderRadius: '12px', marginBottom: '30px' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '100px 1fr', gap: '30px' }}>
                      <div style={{ textAlign: 'center' }}>
                        <div style={{ fontSize: '48px', fontWeight: '700', color: '#0E7C6E', marginBottom: '8px' }}>{avgRating}</div>
                        <div style={{ color: '#ffc107', fontSize: '18px', marginBottom: '4px' }}>{renderStarsHelper(avgRating)}</div>
                        <div style={{ fontSize: '12px', color: '#999' }}>({reviews.length} đánh giá)</div>
                      </div>
                      <div>
                        <RatingBar star={5} count={ratingCounts[5]} total={reviews.length} />
                        <RatingBar star={4} count={ratingCounts[4]} total={reviews.length} />
                        <RatingBar star={3} count={ratingCounts[3]} total={reviews.length} />
                        <RatingBar star={2} count={ratingCounts[2]} total={reviews.length} />
                        <RatingBar star={1} count={ratingCounts[1]} total={reviews.length} />
                      </div>
                    </div>
                  </div>

                  {/* Review Form */}
                  {user && (
                    <div style={{ background: '#fff8e1', padding: '24px', borderRadius: '12px', marginBottom: '30px', border: '1px solid #ffe082' }}>
                      <h3 style={{ fontSize: '18px', marginBottom: '16px', color: '#0B1C3D', fontWeight: '600' }}>
                        ⭐ Chia sẻ đánh giá của bạn
                      </h3>
                      
                      {reviewSuccess && (
                        <div style={{ background: '#c8e6c9', padding: '12px', borderRadius: '6px', marginBottom: '16px', color: '#2e7d32', fontSize: '14px' }}>
                          ✅ Cảm ơn bạn đã chia sẻ đánh giá!
                        </div>
                      )}

                      <form onSubmit={handleSubmitReview} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                        {/* Booking Selection */}
                        <div>
                          <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', color: '#0B1C3D' }}>
                            Lần tour bạn muốn đánh giá *
                          </label>
                          {loadingCompletedBookings ? (
                            <div style={{ padding: '12px', color: '#666', fontSize: '14px' }}>⏳ Đang tải...</div>
                          ) : completedBookings.length === 0 ? (
                            <div style={{ padding: '12px', background: '#fff3cd', border: '1px solid #ffc107', borderRadius: '6px', color: '#856404', fontSize: '13px' }}>
                              ⚠️ Bạn chưa có lần tour hoàn thành nào. Vui lòng hoàn thành tour trước khi đánh giá.
                            </div>
                          ) : (
                            <select
                              value={reviewForm.bookingId}
                              onChange={(e) => setReviewForm({ ...reviewForm, bookingId: e.target.value })}
                              style={{
                                width: '100%',
                                padding: '10px',
                                border: '1px solid #ddd',
                                borderRadius: '6px',
                                fontSize: '13px',
                                color: '#0B1C3D'
                              }}
                            >
                              <option value="">-- Chọn lần tour --</option>
                              {completedBookings.map(booking => (
                                <option key={booking.bookingId} value={booking.bookingId}>
                                  {booking.bookingCode} - {new Date(booking.schedule?.departureDate || booking.departureDate).toLocaleDateString('vi-VN')}
                                </option>
                              ))}
                            </select>
                          )}
                        </div>

                        {/* Rating Selection */}
                        <div>
                          <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', color: '#0B1C3D' }}>
                            Bạn đánh giá tour này bao nhiêu sao? *
                          </label>
                          <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                            {[1, 2, 3, 4, 5].map(star => (
                              <button
                                key={star}
                                type="button"
                                onClick={() => setReviewForm({ ...reviewForm, rating: star })}
                                onMouseEnter={() => setHoverRating(star)}
                                onMouseLeave={() => setHoverRating(0)}
                                style={{
                                  fontSize: '32px',
                                  background: 'none',
                                  border: 'none',
                                  cursor: 'pointer',
                                  color: '#FFC107',
                                  opacity: (hoverRating || reviewForm.rating) >= star ? 1 : 0.3,
                                  transition: 'opacity 0.2s, transform 0.1s',
                                  transform: (hoverRating || reviewForm.rating) >= star ? 'scale(1.1)' : 'scale(1)'
                                }}
                              >
                                ★
                              </button>
                            ))}
                            <span style={{ marginLeft: '12px', fontSize: '14px', color: '#666' }}>
                              {hoverRating || reviewForm.rating} sao
                            </span>
                          </div>
                        </div>

                        {/* Comment */}
                        <div>
                          <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', color: '#0B1C3D' }}>
                            Nhận xét của bạn *
                          </label>
                          <textarea
                            value={reviewForm.comment}
                            onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
                            placeholder="Hãy chia sẻ trải nghiệm của bạn với tour này..."
                            style={{
                              width: '100%',
                              minHeight: '100px',
                              padding: '12px',
                              border: '1px solid #ddd',
                              borderRadius: '6px',
                              fontSize: '14px',
                              fontFamily: 'inherit',
                              resize: 'vertical'
                            }}
                          />
                        </div>

                        {/* Submit Button */}
                        <button
                          type="submit"
                          disabled={isSubmittingReview}
                          style={{
                            padding: '12px 24px',
                            background: isSubmittingReview ? '#ccc' : '#0E7C6E',
                            color: 'white',
                            border: 'none',
                            borderRadius: '6px',
                            fontSize: '14px',
                            fontWeight: '600',
                            cursor: isSubmittingReview ? 'not-allowed' : 'pointer',
                            transition: 'background 0.3s'
                          }}
                          onMouseEnter={(e) => {
                            if (!isSubmittingReview) e.target.style.background = '#0a5f54';
                          }}
                          onMouseLeave={(e) => {
                            if (!isSubmittingReview) e.target.style.background = '#0E7C6E';
                          }}
                        >
                          {isSubmittingReview ? '⏳ Đang gửi...' : '📤 Gửi đánh giá'}
                        </button>
                      </form>
                    </div>
                  )}

                  {!user && (
                    <div style={{ background: '#e3f2fd', padding: '24px', borderRadius: '12px', marginBottom: '30px', border: '1px solid #64b5f6', textAlign: 'center' }}>
                      <p style={{ color: '#1565c0', fontSize: '14px', marginBottom: '12px' }}>
                        🔐 Vui lòng <strong>đăng nhập</strong> để chia sẻ đánh giá của bạn
                      </p>
                      <button
                        onClick={() => navigate('/auth/login')}
                        style={{
                          padding: '8px 16px',
                          background: '#1976d2',
                          color: 'white',
                          border: 'none',
                          borderRadius: '6px',
                          fontSize: '14px',
                          fontWeight: '600',
                          cursor: 'pointer'
                        }}
                      >
                        Đăng nhập
                      </button>
                    </div>
                  )}

                  {/* Reviews List */}
                  <h3 style={{ fontSize: '18px', marginBottom: '16px', color: '#0B1C3D', fontWeight: '600' }}>
                    Đánh giá từ khách hàng ({reviews.length})
                  </h3>
                  {reviews.slice(0, 5).map(review => (
                    <ReviewCard 
                      key={review.reviewId} 
                      review={review} 
                      currentUser={user}
                      onEdit={handleEditReview}
                      onDelete={handleDeleteReview}
                      onReplySubmit={handleReplySubmit}
                      onDeleteReply={handleDeleteReply}
                      onToggleVisibility={handleToggleVisibility}
                      isAdmin={user?.role === 'ADMIN'}
                    />
                  ))}
                  
                  {/* Edit Review Modal */}
                  {isEditingReview && (
                    <div style={{
                      position: 'fixed',
                      top: 0, left: 0, right: 0, bottom: 0,
                      background: 'rgba(0,0,0,0.5)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      zIndex: 1000
                    }} onClick={() => setIsEditingReview(false)}>
                      <div style={{
                        background: 'white',
                        borderRadius: '12px',
                        padding: '32px',
                        maxWidth: '500px',
                        width: '90%',
                        boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
                        animation: 'slideUp 0.3s ease'
                      }} onClick={(e) => e.stopPropagation()}>
                        <h2 style={{ fontSize: '20px', fontWeight: '600', color: '#0B1C3D', marginBottom: '24px' }}>
                          ✏️ Sửa đánh giá
                        </h2>
                        
                        <form onSubmit={handleUpdateReview} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                          {/* Rating Selection */}
                          <div>
                            <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', color: '#0B1C3D' }}>
                              Bạn đánh giá tour này bao nhiêu sao? *
                            </label>
                            <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                              {[1, 2, 3, 4, 5].map(star => (
                                <button
                                  key={star}
                                  type="button"
                                  onClick={() => setEditingReviewData({ ...editingReviewData, rating: star })}
                                  onMouseEnter={() => setEditingHoverRating(star)}
                                  onMouseLeave={() => setEditingHoverRating(0)}
                                  style={{
                                    fontSize: '32px',
                                    background: 'none',
                                    border: 'none',
                                    cursor: 'pointer',
                                    color: '#FFC107',
                                    opacity: (editingHoverRating || editingReviewData.rating) >= star ? 1 : 0.3,
                                    transition: 'opacity 0.2s, transform 0.1s',
                                    transform: (editingHoverRating || editingReviewData.rating) >= star ? 'scale(1.1)' : 'scale(1)'
                                  }}
                                >
                                  ★
                                </button>
                              ))}
                              <span style={{ marginLeft: '12px', fontSize: '14px', color: '#666' }}>
                                {editingHoverRating || editingReviewData.rating} sao
                              </span>
                            </div>
                          </div>

                          {/* Comment */}
                          <div>
                            <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', color: '#0B1C3D' }}>
                              Nhận xét của bạn *
                            </label>
                            <textarea
                              value={editingReviewData.comment}
                              onChange={(e) => setEditingReviewData({ ...editingReviewData, comment: e.target.value })}
                              placeholder="Hãy chia sẻ trải nghiệm của bạn với tour này..."
                              style={{
                                width: '100%',
                                minHeight: '100px',
                                padding: '12px',
                                border: '1px solid #ddd',
                                borderRadius: '6px',
                                fontSize: '14px',
                                fontFamily: 'inherit',
                                resize: 'vertical'
                              }}
                            />
                          </div>

                          {/* Action Buttons */}
                          <div style={{ display: 'flex', gap: '12px', marginTop: '16px' }}>
                            <button
                              type="button"
                              onClick={() => setIsEditingReview(false)}
                              style={{
                                flex: 1,
                                padding: '12px 24px',
                                background: '#f5f5f5',
                                color: '#0B1C3D',
                                border: 'none',
                                borderRadius: '6px',
                                fontSize: '14px',
                                fontWeight: '600',
                                cursor: 'pointer',
                                transition: 'background 0.3s'
                              }}
                              onMouseEnter={(e) => e.target.style.background = '#e0e0e0'}
                              onMouseLeave={(e) => e.target.style.background = '#f5f5f5'}
                            >
                              Hủy
                            </button>
                            <button
                              type="submit"
                              disabled={isUpdatingReview}
                              style={{
                                flex: 1,
                                padding: '12px 24px',
                                background: isUpdatingReview ? '#ccc' : '#0E7C6E',
                                color: 'white',
                                border: 'none',
                                borderRadius: '6px',
                                fontSize: '14px',
                                fontWeight: '600',
                                cursor: isUpdatingReview ? 'not-allowed' : 'pointer',
                                transition: 'background 0.3s'
                              }}
                              onMouseEnter={(e) => {
                                if (!isUpdatingReview) e.target.style.background = '#0a5f54';
                              }}
                              onMouseLeave={(e) => {
                                if (!isUpdatingReview) e.target.style.background = '#0E7C6E';
                              }}
                            >
                              {isUpdatingReview ? '⏳ Đang cập nhật...' : '💾 Lưu thay đổi'}
                            </button>
                          </div>
                        </form>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* RIGHT - STICKY BOOKING CARD */}
            <BookingStickyCard 
              tour={tour} 
              schedules={schedules} 
              reviews={reviews} 
              user={user} 
              navigate={navigate} 
              showToast={showToast}
              selectedSchedule={selectedScheduleForView}
              setSelectedSchedule={setSelectedScheduleForView}
            />
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
