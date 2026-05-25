import { useState, useEffect } from 'react';
import AdminLayout from '../layout/AdminLayout';
import BookingDetailModal from './BookingDetailModal';
import * as bookingApi from '@/services/api/bookingApi';
import * as paymentApi from '@/services/api/paymentApi';
import * as tourApi from '@/services/api/tourApi';
import useToast from '@/hooks/useToast';
import '../styles/AdminBookings.css';

const BOOKING_STATUS = {
  PENDING: 'PENDING',
  CONFIRMED: 'CONFIRMED',
  COMPLETED: 'COMPLETED',
  CANCELLED: 'CANCELLED',
  DEPOSITED: 'DEPOSITED',
};

const STATUS_COLORS = {
  PENDING: '#FFA500',
  CONFIRMED: '#4CAF50',
  COMPLETED: '#2196F3',
  CANCELLED: '#f44336',
  DEPOSITED: '#FF9800',
};

export default function AdminBookingsPage() {
  const toast = useToast();
  const [bookings, setBookings] = useState([]);
  const [filteredBookings, setFilteredBookings] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [searchTerm, setSearchTerm] = useState('');
  const [paymentSummaries, setPaymentSummaries] = useState({});
  const [tourNames, setTourNames] = useState({});

  // Load all bookings
  useEffect(() => {
    loadBookings();
  }, []);

  // Filter bookings when status or search changes
  useEffect(() => {
    filterBookings();
  }, [filterStatus, searchTerm, bookings]);

  const loadBookings = async () => {
    try {
      setLoading(true);
      console.log('📚 Loading all bookings...');
      const data = await bookingApi.getAllBookings();
      console.log('✅ Bookings loaded:', data);
      
      // Log first booking to see structure
      if (data && data.length > 0) {
        console.log('📋 First booking structure:', data[0]);
        console.log('📋 First booking keys:', Object.keys(data[0]));
      }
      
      // Enrich bookings with detailed info if needed
      let enrichedBookings = [];
      if (data && data.length > 0) {
        enrichedBookings = await Promise.all(
          data.map(async (booking) => {
            try {
              const detail = await bookingApi.getBookingById(booking.bookingId);
              console.log(`📊 Booking ${booking.bookingId} detail:`, detail);
              return detail || booking;
            } catch (err) {
              console.warn('⚠️ Failed to get detail for', booking.bookingId);
              return booking;
            }
          })
        );
      }
      
      setBookings(enrichedBookings || data || []);

      // Load payment summaries and tour names for each booking
      const summaries = {};
      const tours = {};
      
      for (const booking of (data || [])) {
        try {
          const summary = await paymentApi.getPaymentSummary(booking.bookingId);
          summaries[booking.bookingId] = summary;
        } catch (err) {
          console.warn('⚠️ Failed to load payment summary for', booking.bookingId);
          summaries[booking.bookingId] = null;
        }

        // Load tour name if tourId exists and tourName is missing
        if (booking.tourId && !booking.tourName) {
          try {
            const tour = await tourApi.getTourById(booking.tourId);
            tours[booking.tourId] = tour.title || tour.tourName || 'Unknown Tour';
          } catch (err) {
            console.warn('⚠️ Failed to load tour for', booking.tourId);
            tours[booking.tourId] = 'Unknown Tour';
          }
        }
      }
      
      setPaymentSummaries(summaries);
      setTourNames(tours);
    } catch (err) {
      console.error('❌ Failed to load bookings:', err);
    } finally {
      setLoading(false);
    }
  };

  const filterBookings = () => {
    let filtered = [...bookings];

    // Filter by status
    if (filterStatus !== 'ALL') {
      filtered = filtered.filter(b => b.status === filterStatus);
    }

    // Filter by search term
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(b =>
        b.bookingId?.toLowerCase().includes(term) ||
        b.tourTitle?.toLowerCase().includes(term) ||
        b.customerName?.toLowerCase().includes(term) ||
        b.customerEmail?.toLowerCase().includes(term)
      );
    }

    // Sort by newest first (createdAt desc)
    filtered.sort((a, b) => {
      const dateA = new Date(a.createdAt || a.bookingDate || 0);
      const dateB = new Date(b.createdAt || b.bookingDate || 0);
      return dateB - dateA;
    });

    setFilteredBookings(filtered);
  };

  const handleViewDetail = (booking) => {
    setSelectedBooking(booking);
    setShowModal(true);
  };

  const handleStatusChange = async (bookingId, newStatus) => {
    console.log(`🔥 handleStatusChange called - bookingId: ${bookingId}, newStatus: ${newStatus}`);
    console.log(`📌 Current booking status: ${bookings.find(b => b.bookingId === bookingId)?.status}`);
    
    // Optimistic update - cập nhật UI ngay lập tức
    const oldBooking = bookings.find(b => b.bookingId === bookingId);
    console.log(`💾 Old booking data:`, oldBooking);
    
    const updatedBookings = bookings.map(b => 
      b.bookingId === bookingId ? { ...b, status: newStatus } : b
    );
    console.log(`✨ Setting bookings with new status:`, updatedBookings.find(b => b.bookingId === bookingId));
    setBookings(updatedBookings);
    
    try {
      toast.info(`⏳ Đang đổi status thành ${newStatus}...`);
      console.log(`🔄 Calling API - PATCH /api/bookings/${bookingId}/status?status=${newStatus}`);
      const result = await bookingApi.updateBookingStatus(bookingId, newStatus);
      console.log(`✅ API response:`, result);
      toast.success('✅ Cập nhật status thành công');
      
      // Delay trước khi reload để tránh race condition
      setTimeout(() => {
        console.log(`🔁 Reloading bookings after 1 second...`);
        loadBookings();
      }, 1000);
    } catch (err) {
      console.error('❌ API Error:');
      console.error('Status:', err.response?.status);
      console.error('Data:', err.response?.data);
      console.error('Message:', err.message);
      toast.error('Lỗi khi cập nhật status');
      
      // Revert lại status cũ nếu API fail
      if (oldBooking) {
        console.log(`⏮️ Reverting to old status:`, oldBooking.status);
        setBookings(bookings.map(b => 
          b.bookingId === bookingId ? { ...b, status: oldBooking.status } : b
        ));
      }
    }
  };

  const handleCancelBooking = async (bookingId, reason = 'Admin cancelled') => {
    try {
      toast.info('⏳ Đang hủy booking...');
      console.log(`🗑️ Cancelling booking ${bookingId}...`);
      await bookingApi.cancelBookingByAdmin(bookingId, reason);
      console.log('✅ Booking cancelled successfully');
      toast.success('✅ Hủy booking thành công');
      setShowModal(false);
      loadBookings();
    } catch (err) {
      console.error('❌ Failed to cancel booking:', err);
      toast.error('Lỗi khi hủy booking');
    }
  };

  const stats = {
    total: bookings.length,
    pending: bookings.filter(b => b.status === BOOKING_STATUS.PENDING).length,
    confirmed: bookings.filter(b => b.status === BOOKING_STATUS.CONFIRMED).length,
    completed: bookings.filter(b => b.status === BOOKING_STATUS.COMPLETED).length,
    cancelled: bookings.filter(b => b.status === BOOKING_STATUS.CANCELLED).length,
  };

  return (
    <div className="admin-bookings-container">
        <div className="page-header">
          <h1>📝 Quản lý Booking</h1>
          <button className="refresh-btn" onClick={loadBookings} disabled={loading}>
            {loading ? '⏳ Đang tải...' : '🔄 Làm mới'}
          </button>
        </div>

        {/* Stats */}
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-number">{stats.total}</div>
            <div className="stat-label">Tổng Booking</div>
          </div>
          <div className="stat-card pending">
            <div className="stat-number">{stats.pending}</div>
            <div className="stat-label">Chờ xử lý</div>
          </div>
          <div className="stat-card confirmed">
            <div className="stat-number">{stats.confirmed}</div>
            <div className="stat-label">Xác nhận</div>
          </div>
          <div className="stat-card completed">
            <div className="stat-number">{stats.completed}</div>
            <div className="stat-label">Hoàn thành</div>
          </div>
          <div className="stat-card cancelled">
            <div className="stat-number">{stats.cancelled}</div>
            <div className="stat-label">Đã hủy</div>
          </div>
        </div>

        {/* Filters */}
        <div className="filter-section">
          <div className="filter-group">
            <label>Lọc theo trạng thái:</label>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="filter-select"
            >
              <option value="ALL">Tất cả</option>
              <option value={BOOKING_STATUS.PENDING}>Chờ xử lý</option>
              <option value={BOOKING_STATUS.CONFIRMED}>Xác nhận</option>
              <option value={BOOKING_STATUS.COMPLETED}>Hoàn thành</option>
              <option value={BOOKING_STATUS.DEPOSITED}>Đã cọc</option>
              <option value={BOOKING_STATUS.CANCELLED}>Đã hủy</option>
            </select>
          </div>

          <div className="filter-group">
            <label>Tìm kiếm:</label>
            <input
              type="text"
              placeholder="Booking ID, Tour, Tên khách, Email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="search-input"
            />
          </div>
        </div>

        {/* Bookings Table */}
        <div className="bookings-table-container">
          {filteredBookings.length === 0 ? (
            <div className="empty-state">
              <p>📭 Không có booking nào</p>
            </div>
          ) : (
            <table className="bookings-table">
              <thead>
                <tr>
                  <th>Booking ID</th>
                  <th>Khách hàng</th>
                  <th>Mã Tour</th>
                  <th>Tour</th>
                  <th>Ngày khởi hành</th>
                  <th>Trạng thái</th>
                  <th>Số lượng khách</th>
                  <th>Tổng tiền</th>
                  <th>Đã thanh toán</th>
                  <th>Hành động</th>
                </tr>
              </thead>
              <tbody>
                {filteredBookings.map((booking) => {
                  const summary = paymentSummaries[booking.bookingId];
                  const tourName = booking.tourTitle || booking.tourName || tourNames[booking.tourId] || 'Unknown Tour';
                  
                  // Tính tổng số khách = số người lớn + số trẻ em
                  const numberOfGuests = (booking.numAdults || 0) + (booking.numChildren || 0);
                  
                  return (
                    <tr key={booking.bookingId}>
                      <td className="booking-id">{booking.bookingId?.slice(0, 8)}...</td>
                      <td>{booking.customerName || booking.userName || 'Unknown'}</td>
                      <td className="tour-id" title={booking.tourId}>{booking.tourId?.slice(0, 8)}</td>
                      <td>{tourName}</td>
                      <td>{booking.departureDate ? new Date(booking.departureDate).toLocaleDateString('vi-VN') : 'N/A'}</td>
                      <td>
                        <select
                          value={booking.status || booking.paymentStatus}
                          onChange={(e) => handleStatusChange(booking.bookingId, e.target.value)}
                          className="status-select"
                          style={{
                            padding: '6px 10px',
                            borderRadius: '4px',
                            border: '1px solid #ddd',
                            backgroundColor: STATUS_COLORS[booking.status || booking.paymentStatus],
                            color: '#fff',
                            fontWeight: '600',
                            cursor: 'pointer',
                            minWidth: '120px'
                          }}
                        >
                          <option value={BOOKING_STATUS.PENDING}>Chờ xử lý</option>
                          <option value={BOOKING_STATUS.DEPOSITED}>Đã cọc</option>
                          <option value={BOOKING_STATUS.CONFIRMED}>Xác nhận</option>
                          <option value={BOOKING_STATUS.COMPLETED}>Hoàn thành</option>
                          <option value={BOOKING_STATUS.CANCELLED}>Đã hủy</option>
                        </select>
                      </td>
                      <td className="center">{numberOfGuests}</td>
                      <td className="money">
                        {booking.totalAmount?.toLocaleString('vi-VN')}đ
                      </td>
                      <td className="money">
                        {booking.paidAmount ? `${booking.paidAmount.toLocaleString('vi-VN')}đ` : (summary?.paidAmount ? `${summary.paidAmount.toLocaleString('vi-VN')}đ` : '0đ')}
                      </td>
                      <td>
                        <button
                          className="btn-detail"
                          onClick={() => handleViewDetail(booking)}
                        >
                          👁️ Chi tiết
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>

        {/* Detail Modal */}
        {showModal && selectedBooking && (
          <BookingDetailModal
            booking={selectedBooking}
            paymentSummary={paymentSummaries[selectedBooking.bookingId]}
            onClose={() => setShowModal(false)}
            onStatusChange={handleStatusChange}
            onCancel={handleCancelBooking}
          />
        )}
      </div>
    );
  }
