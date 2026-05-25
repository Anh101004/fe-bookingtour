import { useState, useEffect } from 'react';
import useBooking from '@/hooks/useBooking';
import '@/styles/global.css';

/**
 * Example: ProfilePage with Bookings & Payments
 * Shows how to integrate useBooking hook
 */
export default function BookingsTabExample() {
  const { bookings, loading, loadBookings, getPaymentSummary } = useBooking();
  const [paymentSummaries, setPaymentSummaries] = useState({});
  const [expandedBooking, setExpandedBooking] = useState(null);

  // Load bookings on mount
  useEffect(() => {
    loadBookings();
  }, []);

  // Load payment summary when booking expanded
  useEffect(() => {
    const loadPaymentSummaries = async () => {
      const summaries = {};
      for (const booking of bookings) {
        try {
          const summary = await getPaymentSummary(booking.bookingId);
          summaries[booking.bookingId] = summary;
        } catch (err) {
          console.error('Failed to load payment summary:', err);
        }
      }
      setPaymentSummaries(summaries);
    };

    if (bookings.length > 0) {
      loadPaymentSummaries();
    }
  }, [bookings]);

  if (loading) {
    return <div style={{ padding: '40px', textAlign: 'center' }}>Đang tải...</div>;
  }

  return (
    <div>
      <h2 style={{ fontSize: '24px', marginBottom: '24px' }}>Đơn đặt tour</h2>

      {bookings.length === 0 ? (
        <div style={{
          background: 'white',
          padding: '40px',
          borderRadius: '8px',
          textAlign: 'center',
          color: '#999'
        }}>
          <p>Bạn chưa có đơn đặt tour nào</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {bookings.map(booking => (
            <div key={booking.bookingId} style={{
              background: 'white',
              border: '1px solid #e0e0e0',
              borderRadius: '8px',
              overflow: 'hidden'
            }}>
              {/* HEADER */}
              <div style={{
                padding: '16px',
                background: '#f5f5f5',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                cursor: 'pointer'
              }} onClick={() => setExpandedBooking(expandedBooking === booking.bookingId ? null : booking.bookingId)}>
                <div>
                  <div style={{ fontFamily: 'monospace', fontSize: '14px', fontWeight: '700', color: '#0E7C6E' }}>
                    {booking.bookingCode}
                  </div>
                  <div style={{ fontSize: '13px', color: '#999', marginTop: '4px' }}>
                    📅 Khởi hành: {new Date(booking.schedule?.departureDate).toLocaleDateString('vi-VN')}
                  </div>
                </div>
                <div style={{
                  display: 'flex',
                  gap: '12px',
                  alignItems: 'center'
                }}>
                  <div style={{
                    fontSize: '12px',
                    fontWeight: '600',
                    padding: '4px 12px',
                    borderRadius: '20px',
                    background: booking.status === 'CONFIRMED' ? 'rgba(14,124,110,0.12)' : 'rgba(201,150,58,0.12)',
                    color: booking.status === 'CONFIRMED' ? '#0E7C6E' : '#9A6F1A'
                  }}>
                    {booking.status === 'CONFIRMED' ? '✓ Đã xác nhận' : booking.status === 'PENDING' ? '⏳ Chờ xử lý' : booking.status}
                  </div>
                  <span>{expandedBooking === booking.bookingId ? '▲' : '▼'}</span>
                </div>
              </div>

              {/* BODY */}
              <div style={{ padding: '16px' }}>
                <div style={{ marginBottom: '12px' }}>
                  <div style={{ fontSize: '16px', fontWeight: '600', marginBottom: '4px', color: '#0B1C3D' }}>
                    {booking.schedule?.tour?.title}
                  </div>
                  <div style={{ display: 'flex', gap: '20px', fontSize: '13px', color: '#666' }}>
                    <span>👥 {booking.numAdults} người lớn {booking.numChildren > 0 ? `+ ${booking.numChildren} trẻ em` : ''}</span>
                    <span>📍 {booking.schedule?.tour?.destination}</span>
                  </div>
                </div>

                {/* PAYMENT INFO */}
                {paymentSummaries[booking.bookingId] && (
                  <div style={{
                    background: '#f9f9f9',
                    padding: '12px',
                    borderRadius: '6px',
                    marginBottom: '12px',
                    fontSize: '13px'
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px', color: '#666' }}>
                      <span>Tổng tiền:</span>
                      <span style={{ fontWeight: '600', color: '#0B1C3D' }}>{(paymentSummaries[booking.bookingId].totalAmount / 1000000).toFixed(1)}M đ</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px', color: '#666' }}>
                      <span>Đã thanh toán:</span>
                      <span style={{ fontWeight: '600', color: '#0E7C6E' }}>{(paymentSummaries[booking.bookingId].paidAmount / 1000000).toFixed(1)}M đ</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', color: '#666' }}>
                      <span>Còn lại:</span>
                      <span style={{ fontWeight: '600', color: '#e74c3c' }}>{(paymentSummaries[booking.bookingId].remainingAmount / 1000000).toFixed(1)}M đ</span>
                    </div>
                  </div>
                )}

                {/* EXPAND DETAILS */}
                {expandedBooking === booking.bookingId && (
                  <div style={{
                    marginTop: '16px',
                    paddingTop: '16px',
                    borderTop: '1px solid #e0e0e0'
                  }}>
                    <div style={{ fontSize: '12px', color: '#999', marginBottom: '8px' }}>CHI TIẾT ĐƠN HÀNG</div>
                    
                    {/* CUSTOMER INFO */}
                    <div style={{ marginBottom: '16px' }}>
                      <div style={{ fontWeight: '600', marginBottom: '6px', color: '#0B1C3D' }}>Thông tin hành khách</div>
                      <div style={{ fontSize: '13px', color: '#666' }}>
                        <div>👤 {booking.customerName}</div>
                        <div>📧 {booking.customerEmail}</div>
                        <div>📱 {booking.customerPhone}</div>
                      </div>
                    </div>

                    {/* PAYMENT HISTORY */}
                    {paymentSummaries[booking.bookingId]?.payments && (
                      <div>
                        <div style={{ fontWeight: '600', marginBottom: '6px', color: '#0B1C3D' }}>Lịch sử thanh toán</div>
                        <div style={{ fontSize: '12px', color: '#666' }}>
                          {paymentSummaries[booking.bookingId].payments.length > 0 ? (
                            paymentSummaries[booking.bookingId].payments.map((p, i) => (
                              <div key={i} style={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                padding: '6px 0',
                                borderBottom: '1px dashed #e0e0e0'
                              }}>
                                <span>
                                  {p.paymentType} ({p.paymentStatus})
                                </span>
                                <span style={{ fontWeight: '600' }}>
                                  {(p.amount / 1000000).toFixed(1)}M đ
                                </span>
                              </div>
                            ))
                          ) : (
                            <span style={{ color: '#999' }}>Chưa có thanh toán</span>
                          )}
                        </div>
                      </div>
                    )}

                    {/* ACTION BUTTONS */}
                    <div style={{ display: 'flex', gap: '8px', marginTop: '16px' }}>
                      {paymentSummaries[booking.bookingId]?.remainingAmount > 0 && (
                        <button style={{
                          flex: 1,
                          padding: '8px 12px',
                          background: '#0E7C6E',
                          color: 'white',
                          border: 'none',
                          borderRadius: '6px',
                          cursor: 'pointer',
                          fontSize: '13px',
                          fontWeight: '600'
                        }} onClick={() => {
                          // Navigate to payment page
                          console.log('Pay remaining:', paymentSummaries[booking.bookingId].remainingAmount);
                        }}>
                          💳 Thanh toán còn lại
                        </button>
                      )}
                      <button style={{
                        flex: 1,
                        padding: '8px 12px',
                        background: 'white',
                        color: '#0E7C6E',
                        border: '1px solid #0E7C6E',
                        borderRadius: '6px',
                        cursor: 'pointer',
                        fontSize: '13px',
                        fontWeight: '600'
                      }} onClick={() => {
                        console.log('Download invoice for booking:', booking.bookingCode);
                      }}>
                        📄 Tải hóa đơn
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/**
 * USAGE IN ProfilePage:
 * 
 * import BookingsTab from './BookingsTab';
 * 
 * <ProfilePage>
 *   {tab === 'bookings' && <BookingsTab />}
 * </ProfilePage>
 */
