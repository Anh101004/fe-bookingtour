import { useState, useEffect } from 'react';
import * as paymentApi from '@/services/api/paymentApi';
import * as scheduleApi from '@/services/api/scheduleApi';
import * as tourApi from '@/services/api/tourApi';
import * as hotelApi from '@/services/api/hotelApi';
import * as bookingApi from '@/services/api/bookingApi';
import * as invoiceApi from '@/services/api/invoiceApi';
import useToast from '@/hooks/useToast';
import '../styles/BookingDetailModal.css';

const BOOKING_STATUS = {
  PENDING: 'PENDING',
  CONFIRMED: 'CONFIRMED',
  COMPLETED: 'COMPLETED',
  CANCELLED: 'CANCELLED',
  DEPOSITED: 'DEPOSITED',
};

const getStatusLabel = (status) => {
  const statusMap = {
    'PENDING': '⏳ Chờ xử lý',
    'UNPAID': '⏳ Chưa thanh toán',
    'DEPOSITED': '💰 Đã cọc (30%)',
    'CONFIRMED': '✅ Xác nhận',
    'COMPLETED': '✅ Đã thanh toán hết',
    'CANCELLED': '❌ Đã hủy',
  };
  return statusMap[status] || status;
};

const getStatusColor = (status) => {
  const colorMap = {
    'PENDING': '#FFA500',
    'UNPAID': '#FFA500',
    'DEPOSITED': '#FF9800',
    'CONFIRMED': '#4CAF50',
    'COMPLETED': '#2196F3',
    'CANCELLED': '#f44336',
  };
  return colorMap[status] || '#999';
};

export default function BookingDetailModal({
  booking,
  paymentSummary,
  onClose,
  onStatusChange,
  onCancel,
}) {
  const toast = useToast();
  console.log('🔍 BookingDetailModal - Full booking object:', booking);
  console.log('🔍 Booking keys:', Object.keys(booking || {}));
  console.log('🔍 Payment summary:', paymentSummary);
  const [cancelReason, setCancelReason] = useState('');
  const [showCancelForm, setShowCancelForm] = useState(false);
  const [payments, setPayments] = useState([]);
  const [refunds, setRefunds] = useState([]);
  const [loadingPayments, setLoadingPayments] = useState(false);
  const [showRefundForm, setShowRefundForm] = useState(false);
  const [refundReason, setRefundReason] = useState('');
  const [activeTab, setActiveTab] = useState('info');
  const [scheduleDetail, setScheduleDetail] = useState(null);
  const [tourDetail, setTourDetail] = useState(null);
  const [hotelDetail, setHotelDetail] = useState(null);
  const [hotelRooms, setHotelRooms] = useState([]);
  const [enrichedBooking, setEnrichedBooking] = useState(booking);

  const loadPaymentsAndRefunds = async () => {
    try {
      setLoadingPayments(true);
      const [paymentsData, refundsData] = await Promise.all([
        paymentApi.getPaymentsByBooking(booking.bookingId),
        paymentApi.getRefundsByBooking(booking.bookingId),
      ]);
      setPayments(Array.isArray(paymentsData) ? paymentsData : []);
      setRefunds(Array.isArray(refundsData) ? refundsData : []);
    } catch (err) {
      console.error('❌ Failed to load payments/refunds:', err);
    } finally {
      setLoadingPayments(false);
    }
  };

  const loadScheduleDetail = async () => {
    try {
      if (!booking.scheduleId) {
        console.log('No scheduleId in booking');
        return;
      }
      console.log('Fetching schedule detail for:', booking.scheduleId);
      const schedule = await scheduleApi.getById(booking.scheduleId);
      console.log('Schedule detail loaded:', schedule);
      setScheduleDetail(schedule);
    } catch (err) {
      console.error('❌ Failed to load schedule detail:', err);
    }
  };

  const loadTourDetail = async () => {
    try {
      if (!booking.tourId) {
        console.log('No tourId in booking');
        return;
      }
      console.log('Fetching tour detail for:', booking.tourId);
      const tour = await tourApi.getTourById(booking.tourId);
      console.log('Tour detail loaded:', tour);
      setTourDetail(tour);
      // Merge tour data vào booking
      setEnrichedBooking(prev => ({
        ...prev,
        tourName: tour?.title || tour?.name || prev.tourName,
        destination: tour?.destination || prev.destination,
        durationDays: tour?.durationDays || prev.durationDays,
        durationNights: tour?.durationNights || prev.durationNights,
      }));
    } catch (err) {
      console.error('❌ Failed to load tour detail:', err);
    }
  };

  const loadHotelDetail = async () => {
    try {
      if (!scheduleDetail?.hotelId) {
        console.log('No hotelId in schedule');
        return;
      }
      console.log('🏨 Fetching hotel detail for:', scheduleDetail.hotelId);
      const [hotel, rooms] = await Promise.all([
        hotelApi.getById(scheduleDetail.hotelId),
        hotelApi.getRooms(scheduleDetail.hotelId),
      ]);
      console.log('🏨 Hotel detail loaded:', hotel);
      console.log('🛏️ Hotel rooms loaded:', rooms);
      setHotelDetail(hotel);
      setHotelRooms(Array.isArray(rooms) ? rooms : []);
    } catch (err) {
      console.error('❌ Failed to load hotel detail:', err);
    }
  };

  useEffect(() => {
    loadPaymentsAndRefunds();
    loadScheduleDetail();
    loadTourDetail();
  }, [booking.bookingId]);

  useEffect(() => {
    // Load hotel detail khi schedule detail thay đổi
    if (scheduleDetail?.hotelId) {
      loadHotelDetail();
    }
  }, [scheduleDetail]);

  const handleConfirmPayment = async (paymentId) => {
    try {
      toast.info('⏳ Đang xác nhận thanh toán...');
      console.log('🔵 [STEP 1] Confirming payment:', paymentId);
      
      const paymentResult = await paymentApi.confirmPayment(paymentId, { paymentNote: 'Confirmed by admin' });
      console.log('🟢 [STEP 1] Payment confirmed:', paymentResult);
      toast.success('✅ Xác nhận thanh toán thành công');
      
      // Automatically send invoice email after payment confirmation
      console.log('🔵 [STEP 2] Starting invoice email process...');
      console.log('🔵 [STEP 2] Booking ID:', booking?.bookingId);
      console.log('🔵 [STEP 2] Customer Email:', booking?.customerEmail);
      
      setTimeout(async () => {
        try {
          console.log('🔵 [STEP 3] Fetching invoices for booking:', booking.bookingId);
          const invoices = await invoiceApi.getInvoicesByBooking(booking.bookingId);
          console.log('🟢 [STEP 3] Invoices fetched:', invoices);
          
          if (invoices && invoices.length > 0) {
            console.log('🟢 [STEP 4] Found', invoices.length, 'invoice(s)');
            const latestInvoice = invoices[invoices.length - 1];
            console.log('🔵 [STEP 5] Resending email for invoice:', latestInvoice.invoiceId);
            
            const emailResult = await invoiceApi.resendInvoiceEmail(latestInvoice.invoiceId);
            console.log('🟢 [STEP 5] Email sent successfully:', emailResult);
            console.log('🟢 [STEP 5] Email sent to:', booking.customerEmail);
            
            toast.success('📧 Đã gửi hóa đơn đến email khách hàng');
          } else {
            console.error('❌ [STEP 4] No invoices found!');
            toast.warning('⚠️ Không tìm thấy hóa đơn, vui lòng thử lại sau');
          }
        } catch (err) {
          console.error('❌ [STEP 3-5] Error fetching/sending invoices:', {
            message: err.message,
            response: err.response?.data,
            status: err.response?.status
          });
          console.error('❌ Full error:', err);
          
          // WORKAROUND: Backend error - show user instructions
          if (err.response?.status === 500) {
            toast.warning('⚠️ Hóa đơn sẽ được gửi email riêng. Backend hiện có lỗi.');
            console.log('📝 Admin cần gửi email hóa đơn thủ công hoặc báo IT');
          }
        }
      }, 2000);
      
      await loadPaymentsAndRefunds();
    } catch (err) {
      console.error('❌ [STEP 1] Failed to confirm payment:', {
        message: err.message,
        response: err.response?.data,
        status: err.response?.status
      });
      console.error('❌ Full error:', err);
      toast.error('Lỗi khi xác nhận thanh toán: ' + err.message);
    }
  };

  const handleCancelPayment = async (paymentId) => {
    try {
      toast.info('⏳ Đang hủy thanh toán...');
      await paymentApi.cancelPayment(paymentId);
      toast.success('✅ Hủy thanh toán thành công');
      await loadPaymentsAndRefunds();
    } catch (err) {
      console.error('❌ Failed to cancel payment:', err);
      toast.error('Lỗi khi hủy thanh toán');
    }
  };

  const handleCreateRefund = async () => {
    if (!refundReason.trim()) {
      toast.error('Vui lòng nhập lý do hoàn tiền');
      return;
    }
    try {
      await paymentApi.createRefund({
        bookingId: booking.bookingId,
        paymentId: payments[0]?.paymentId || '',
        refundReason: refundReason,
      });
      toast.success('Tạo yêu cầu hoàn tiền thành công');
      setRefundReason('');
      setShowRefundForm(false);
      await loadPaymentsAndRefunds();
    } catch (err) {
      console.error('❌ Failed to create refund:', err);
      toast.error('Lỗi khi tạo yêu cầu hoàn tiền');
    }
  };

  const handleProcessRefund = async (refundId, approved) => {
    try {
      toast.info(`⏳ Đang ${approved ? 'duyệt' : 'từ chối'} hoàn tiền...`);
      await paymentApi.processRefund(refundId, approved, 'Processed by admin');
      toast.success(`✅ ${approved ? 'Duyệt' : 'Từ chối'} hoàn tiền thành công`);
      await loadPaymentsAndRefunds();
    } catch (err) {
      console.error('❌ Failed to process refund:', err);
      toast.error('Lỗi khi xử lý hoàn tiền');
    }
  };

  const handleSubmitCancel = () => {
    onCancel(booking.bookingId, cancelReason || 'Admin cancelled');
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>📋 Chi tiết Booking</h2>
          <button className="close-btn" onClick={onClose}>✕</button>
        </div>

        {/* Tabs */}
        <div className="modal-tabs">
          <button
            className={`tab-button ${activeTab === 'info' ? 'active' : ''}`}
            onClick={() => setActiveTab('info')}
          >
            ℹ️ Thông tin
          </button>
          <button
            className={`tab-button ${activeTab === 'payments' ? 'active' : ''}`}
            onClick={() => setActiveTab('payments')}
          >
            💰 Thanh toán ({payments.length})
          </button>
          <button
            className={`tab-button ${activeTab === 'refunds' ? 'active' : ''}`}
            onClick={() => setActiveTab('refunds')}
          >
            ↩️ Hoàn tiền ({refunds.length})
          </button>
        </div>

        <div className="modal-body">
          {/* INFO TAB */}
          {activeTab === 'info' && (
            <>
              {/* Booking Info */}
              <section className="info-section">
            <h3>Thông tin Booking</h3>
            <div className="info-grid">
              <div className="info-item">
                <label>Booking ID:</label>
                <span>{booking.bookingId}</span>
              </div>
              <div className="info-item">
                <label>Trạng thái:</label>
                <span className="status-badge" style={{ background: getStatusColor(booking.paymentStatus), color: 'white', padding: '4px 8px', borderRadius: '4px', fontSize: '12px', fontWeight: '600' }}>
                  {getStatusLabel(booking.paymentStatus)}
                </span>
              </div>
              <div className="info-item">
                <label>Ngày đặt:</label>
                <span>{booking.createdAt ? new Date(booking.createdAt).toLocaleDateString('vi-VN') : 'N/A'}</span>
              </div>
              <div className="info-item">
                <label>Ngày khởi hành:</label>
                <span>{booking.departureDate ? new Date(booking.departureDate).toLocaleDateString('vi-VN') : 'N/A'}</span>
              </div>
            </div>
          </section>

          {/* Customer Info */}
          <section className="info-section">
            <h3>Thông tin Khách hàng</h3>
            <div className="info-grid">
              <div className="info-item">
                <label>Tên khách:</label>
                <span>{booking.customerName || booking.userName || 'N/A'}</span>
              </div>
              <div className="info-item">
                <label>Email:</label>
                <span>{booking.customerEmail || booking.userEmail || 'N/A'}</span>
              </div>
              <div className="info-item">
                <label>Số điện thoại:</label>
                <span>{booking.customerPhone || booking.userPhone || 'N/A'}</span>
              </div>
              <div className="info-item">
                <label>Số lượng khách:</label>
                <span>{(booking.numAdults || 0) + (booking.numChildren || 0)} người</span>
              </div>
            </div>
          </section>

          {/* Tour Info */}
          <section className="info-section">
            <h3>Thông tin Tour</h3>
            <div className="info-grid">
              <div className="info-item">
                <label>Tên Tour:</label>
                <span>{tourDetail?.title || booking.tourTitle || 'N/A'}</span>
              </div>
              <div className="info-item">
                <label>Tour ID:</label>
                <span>{booking.tourId || 'N/A'}</span>
              </div>
              <div className="info-item">
                <label>📍 Địa điểm:</label>
                <span>{tourDetail?.destination || 'N/A'}</span>
              </div>
              <div className="info-item">
                <label>⏱️ Số ngày:</label>
                <span>{tourDetail?.durationDays || 'N/A'}</span>
              </div>
              <div className="info-item">
                <label>🌙 Số đêm:</label>
                <span>{tourDetail?.durationNights || 'N/A'}</span>
              </div>
              <div className="info-item">
                <label>👨‍💼 Hướng dẫn viên:</label>
                <span>{scheduleDetail?.guideName || 'Chưa phân công'}</span>
              </div>
              <div className="info-item">
                <label>🗓️ Lịch biểu:</label>
                <span>{booking.scheduleId || 'N/A'}</span>
              </div>
            </div>
          </section>

          {/* Booking Details */}
          <section className="info-section">
            <h3>Chi tiết Đặt Tour</h3>
            <div className="info-grid">
              <div className="info-item">
                <label>� Người lớn:</label>
                <span>{booking.numAdults || 0}</span>
              </div>
              <div className="info-item">
                <label>👧 Trẻ em:</label>
                <span>{booking.numChildren || 0}</span>
              </div>
            </div>
          </section>

          {/* Hotel Info */}
          {hotelDetail && (
            <section className="info-section">
              <h3>🏨 Thông tin Khách sạn</h3>
              <div className="info-grid">
                <div className="info-item">
                  <label>Tên khách sạn:</label>
                  <span>{hotelDetail.hotelName || hotelDetail.name || 'N/A'}</span>
                </div>
                <div className="info-item">
                  <label>⭐ Xếp hạng:</label>
                  <span>{hotelDetail.starRating || 'N/A'} sao</span>
                </div>
                <div className="info-item">
                  <label>📍 Thành phố:</label>
                  <span>{hotelDetail.city || 'N/A'}</span>
                </div>
                <div className="info-item">
                  <label>📮 Địa chỉ:</label>
                  <span>{hotelDetail.address || 'N/A'}</span>
                </div>
                <div className="info-item" style={{ gridColumn: '1 / -1' }}>
                  <label>ℹ️ Mô tả:</label>
                  <span>{hotelDetail.description || 'Chưa có mô tả'}</span>
                </div>
              </div>

              {/* Hotel Rooms */}
              {hotelRooms.length > 0 && (
                <div style={{ marginTop: '20px' }}>
                  <h4>🛏️ Danh sách Phòng</h4>
                  <div className="rooms-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '15px', marginTop: '10px' }}>
                    {hotelRooms.map((room) => (
                      <div key={room.roomId} className="room-card" style={{ border: '1px solid #ddd', padding: '15px', borderRadius: '8px' }}>
                        <h5 style={{ margin: '0 0 10px 0' }}>{room.roomName || room.name || 'Phòng'}</h5>
                        <div style={{ fontSize: '14px', color: '#666' }}>
                          <p><strong>Loại phòng:</strong> {room.roomType || 'N/A'}</p>
                          <p><strong>Sức chứa:</strong> {room.capacity || 'N/A'} người</p>
                          <p><strong>Giá:</strong> {room.price?.toLocaleString('vi-VN') || 'N/A'}đ</p>
                          <p><strong>Tổng phòng:</strong> {room.totalRooms || 'N/A'}</p>
                          <p><strong>Phòng trống:</strong> {room.availableRooms || 'N/A'}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </section>
          )}

          {/* Payment Info */}
          <section className="info-section">
            <h3>💰 Thông tin Thanh toán</h3>
            <div className="info-grid">
              <div className="info-item">
                <label>Tổng tiền:</label>
                <span className="amount">{booking.totalAmount?.toLocaleString('vi-VN')}đ</span>
              </div>
              <div className="info-item">
                <label>Đã thanh toán:</label>
                <span className="amount paid">
                  {paymentSummary?.paidAmount ? paymentSummary.paidAmount.toLocaleString('vi-VN') : '0'}đ
                </span>
              </div>
              <div className="info-item">
                <label>Còn lại:</label>
                <span className="amount remaining">
                  {paymentSummary?.remainingAmount
                    ? paymentSummary.remainingAmount.toLocaleString('vi-VN')
                    : booking.totalAmount?.toLocaleString('vi-VN')}đ
                </span>
              </div>
              <div className="info-item">
                <label>Phương thức thanh toán:</label>
                <span>{payments.length > 0 ? payments[0].paymentMethod || payments[0].method || 'Chưa xác định' : 'Chưa xác định'}</span>
              </div>
            </div>
          </section>

          {/* Notes */}
          {booking.notes && (
            <section className="info-section">
              <h3>Ghi chú</h3>
              <p>{booking.notes}</p>
            </section>
          )}

          {/* Cancel Form */}
          <section className="info-section">
            <h3>🗑️ Hủy Booking</h3>
            {!showCancelForm ? (
              <button
                className="btn-cancel"
                onClick={() => setShowCancelForm(true)}
                disabled={booking.paymentStatus === BOOKING_STATUS.CANCELLED}
              >
                Hủy Booking
              </button>
            ) : (
              <div className="cancel-form">
                <textarea
                  placeholder="Lý do hủy (tùy chọn)..."
                  value={cancelReason}
                  onChange={(e) => setCancelReason(e.target.value)}
                  className="cancel-reason"
                  rows="3"
                />
                <div className="cancel-actions">
                  <button
                    className="btn-confirm-cancel"
                    onClick={handleSubmitCancel}
                  >
                    ✓ Xác nhận hủy
                  </button>
                  <button
                    className="btn-cancel-action"
                    onClick={() => {
                      setShowCancelForm(false);
                      setCancelReason('');
                    }}
                  >
                    ✕ Hủy
                  </button>
                </div>
              </div>
            )}
          </section>
            </>
          )}

          {/* PAYMENTS TAB */}
          {activeTab === 'payments' && (
            <>
              <section className="info-section">
                <h3>💰 Danh sách Thanh toán</h3>
                {loadingPayments ? (
                  <p>⏳ Đang tải...</p>
                ) : payments.length === 0 ? (
                  <p>Chưa có thanh toán nào</p>
                ) : (
                  <div className="payments-list">
                    {payments.map((payment) => (
                      <div key={payment.paymentId} className="payment-item">
                        <div className="payment-info">
                          <div className="payment-header">
                            <span className="payment-id">ID: {payment.paymentId}</span>
                            <span className={`payment-status ${payment.paymentStatus?.toLowerCase()}`}>
                              {payment.paymentStatus}
                            </span>
                          </div>
                          <div className="payment-details">
                            <div>Loại: {payment.paymentType} | Phương thức: {payment.paymentMethod}</div>
                            <div>Số tiền: <strong>{payment.amount?.toLocaleString('vi-VN')}đ</strong></div>
                            <div>Ngày: {new Date(payment.createdDate).toLocaleDateString('vi-VN')}</div>
                            {payment.transactionId && <div>Giao dịch: {payment.transactionId}</div>}
                          </div>
                        </div>
                        {payment.paymentStatus === 'PENDING' && (
                          <div className="payment-actions">
                            <button
                              className="btn-confirm-payment"
                              onClick={() => handleConfirmPayment(payment.paymentId)}
                            >
                              ✓ Xác nhận
                            </button>
                            <button
                              className="btn-reject-payment"
                              onClick={() => handleCancelPayment(payment.paymentId)}
                            >
                              ✕ Hủy
                            </button>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </>
          )}

          {/* REFUNDS TAB */}
          {activeTab === 'refunds' && (
            <>
              <section className="info-section">
                <h3>↩️ Danh sách Hoàn tiền</h3>
                {loadingPayments ? (
                  <p>⏳ Đang tải...</p>
                ) : refunds.length === 0 ? (
                  <p>Chưa có yêu cầu hoàn tiền nào</p>
                ) : (
                  <div className="refunds-list">
                    {refunds.map((refund) => (
                      <div key={refund.refundId} className="refund-item">
                        <div className="refund-info">
                          <div className="refund-header">
                            <span className="refund-id">ID: {refund.refundId}</span>
                            <span className={`refund-status ${refund.refundStatus?.toLowerCase()}`}>
                              {refund.refundStatus}
                            </span>
                          </div>
                          <div className="refund-details">
                            <div>Lý do: {refund.refundReason}</div>
                            <div>Số tiền: <strong>{refund.refundAmount?.toLocaleString('vi-VN')}đ</strong></div>
                            <div>Tỷ lệ: {refund.refundPercentage}%</div>
                            <div>Ngày: {new Date(refund.createdDate).toLocaleDateString('vi-VN')}</div>
                          </div>
                        </div>
                        {refund.refundStatus === 'PENDING' && (
                          <div className="refund-actions">
                            <button
                              className="btn-approve-refund"
                              onClick={() => handleProcessRefund(refund.refundId, true)}
                            >
                              ✓ Duyệt
                            </button>
                            <button
                              className="btn-reject-refund"
                              onClick={() => handleProcessRefund(refund.refundId, false)}
                            >
                              ✕ Từ chối
                            </button>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </section>

              {/* Create Refund Form */}
              <section className="info-section">
                <h3>➕ Tạo Yêu cầu Hoàn tiền</h3>
                {!showRefundForm ? (
                  <button
                    className="btn-create-refund"
                    onClick={() => setShowRefundForm(true)}
                    disabled={booking.paymentStatus === BOOKING_STATUS.CANCELLED}
                  >
                    Tạo Hoàn tiền
                  </button>
                ) : (
                  <div className="refund-form">
                    <textarea
                      placeholder="Lý do hoàn tiền (bắt buộc)..."
                      value={refundReason}
                      onChange={(e) => setRefundReason(e.target.value)}
                      className="refund-reason-input"
                      rows="3"
                    />
                    <div className="form-actions">
                      <button
                        className="btn-submit-refund"
                        onClick={handleCreateRefund}
                      >
                        ✓ Tạo
                      </button>
                      <button
                        className="btn-cancel-form"
                        onClick={() => {
                          setShowRefundForm(false);
                          setRefundReason('');
                        }}
                      >
                        ✕ Hủy
                      </button>
                    </div>
                  </div>
                )}
              </section>
            </>
          )}
        </div>

        <div className="modal-footer">
          <button className="btn-close" onClick={onClose}>
            Đóng
          </button>
        </div>
      </div>
    </div>
  );
}
