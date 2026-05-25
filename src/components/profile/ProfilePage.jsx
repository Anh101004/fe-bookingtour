import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { Footer } from '@/components/common/Navbar';
import * as userService from '@/services/userService';
import * as authService from '@/services/authService';
import * as bookingApi from '@/services/api/bookingApi';
import * as paymentApi from '@/services/api/paymentApi';
import * as scheduleApi from '@/services/api/scheduleApi';
import { fmt } from '@/utils/formatting';

export default function ProfilePage({ user, setUser, showToast }) {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = searchParams.get('tab') || 'info'; // info, bookings, password
  const isAdmin = useSelector(state => state.auth?.user?.role === 'ADMIN');
  console.log('User from Redux:', useSelector(state => state.auth?.user));
  console.log('Is Admin:', isAdmin);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [bookings, setBookings] = useState([]);
  const [loadingBookings, setLoadingBookings] = useState(false);
  const [paymentSummaries, setPaymentSummaries] = useState({});
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [scheduleDetail, setScheduleDetail] = useState(null);
  const [loadingSchedule, setLoadingSchedule] = useState(false);

  // Profile edit state
  const [editMode, setEditMode] = useState(false);
  const [formData, setFormData] = useState({
    fullName: user?.fullName || '',
    email: user?.email || '',
    phone: user?.phone || '',
  });

  // Password change state
  const [passwordForm, setPasswordForm] = useState({
    oldPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  // Avatar upload
  const [selectedFile, setSelectedFile] = useState(null);

  // Update form data when user changes
  useEffect(() => {
    setFormData({
      fullName: user?.fullName || '',
      email: user?.email || '',
      phone: user?.phone || '',
    });
  }, [user]);

  // Load schedule detail when booking details modal opens
  useEffect(() => {
    if (!selectedBooking || !selectedBooking.scheduleId) {
      setScheduleDetail(null);
      return;
    }

    const loadSchedule = async () => {
      try {
        setLoadingSchedule(true);
        const schedule = await scheduleApi.getById(selectedBooking.scheduleId);
        console.log('📅 Schedule detail:', schedule);
        setScheduleDetail(schedule);
      } catch (err) {
        console.error('Failed to load schedule detail:', err);
        setScheduleDetail(null);
      } finally {
        setLoadingSchedule(false);
      }
    };

    loadSchedule();
  }, [selectedBooking]);

  // Load bookings when tab changes
  useEffect(() => {
    if (activeTab === 'bookings') {
      setBookings([]); // Clear previous data
      loadBookings();
    }
  }, [activeTab]);

  const loadBookings = async () => {
    if (loadingBookings) return;
    try {
      setLoadingBookings(true);
      setError('');
      const myBookings = await bookingApi.getMyBookings();
      console.log('📚 Loaded bookings:', myBookings);
      setBookings(myBookings || []);

      // Load payment summaries for each booking
      const summaries = {};
      for (const booking of (myBookings || [])) {
        try {
          const summary = await paymentApi.getPaymentSummary(booking.bookingId);
          console.log(`💰 Payment summary for ${booking.bookingId}:`, summary);
          console.log(`   - Paid: ${summary?.paidAmount}, Remaining: ${summary?.remainingAmount}, Total: ${summary?.totalAmount}`);
          summaries[booking.bookingId] = summary;
        } catch (err) {
          console.warn('⚠️ Failed to load payment summary for', booking.bookingId, err);
          summaries[booking.bookingId] = null;
        }
      }
      console.log('📋 All payment summaries:', summaries);
      setPaymentSummaries(summaries);
      
      // Refetch payment summaries after 2 seconds to ensure backend data is updated
      setTimeout(async () => {
        console.log('🔄 Refetching payment summaries after delay...');
        const updatedSummaries = { ...summaries };
        for (const booking of (myBookings || [])) {
          try {
            const summary = await paymentApi.getPaymentSummary(booking.bookingId);
            console.log(`🔄 Updated payment summary for ${booking.bookingId}: Paid = ${summary?.paidAmount}`);
            updatedSummaries[booking.bookingId] = summary;
          } catch (err) {
            console.warn('⚠️ Failed to refetch payment summary for', booking.bookingId);
          }
        }
        setPaymentSummaries(updatedSummaries);
      }, 2000);
      
    } catch (err) {
      console.error('❌ Failed to load bookings:', err);
      setBookings([]);
    } finally {
      setLoadingBookings(false);
    }
  };

  const handleUpdateProfile = async () => {
    if (!formData.fullName || !formData.phone) {
      setError('Vui lòng điền tất cả các trường');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const updatedUser = await userService.updateMyProfile({
        fullName: formData.fullName,
        phone: formData.phone,
      });
      setUser(updatedUser);
      setEditMode(false);
      if (showToast) showToast('✓ Cập nhật thông tin thành công');
    } catch (err) {
      setError(err.message);
      if (showToast) showToast('❌ ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleUploadAvatar = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setLoading(true);
    setError('');

    try {
      const updatedUser = await userService.uploadAvatar(file);
      setUser(updatedUser);
      if (showToast) showToast('✓ Cập nhật ảnh đại diện thành công');
    } catch (err) {
      setError(err.message);
      if (showToast) showToast('❌ ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleChangePassword = async () => {
    if (!passwordForm.oldPassword || !passwordForm.newPassword || !passwordForm.confirmPassword) {
      setError('Vui lòng điền tất cả các trường');
      return;
    }

    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setError('Mật khẩu xác nhận không khớp');
      return;
    }

    if (passwordForm.newPassword.length < 6) {
      setError('Mật khẩu mới phải có ít nhất 6 ký tự');
      return;
    }

    setLoading(true);
    setError('');

    try {
      await authService.changePassword({
        oldPassword: passwordForm.oldPassword,
        newPassword: passwordForm.newPassword,
        confirmPassword: passwordForm.confirmPassword,
      });
      setPasswordForm({ oldPassword: '', newPassword: '', confirmPassword: '' });
      if (showToast) showToast('✓ Đổi mật khẩu thành công. Vui lòng đăng nhập lại');
      setUser(null);
      navigate('/auth/login');
    } catch (err) {
      setError(err.message);
      if (showToast) showToast('❌ ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return (
      <div style={{ paddingTop: 100, textAlign: 'center', minHeight: '100vh' }}>
        <h2>Vui lòng đăng nhập</h2>
        <button className="btn-auth" onClick={() => navigate('/auth/login')} style={{ marginTop: 20 }}>
          Đăng nhập
        </button>
      </div>
    );
  }

  return (
    <div className="page">
      <div className="container">
        {/* Header */}
        <div style={{ paddingTop: 40, paddingBottom: 40, borderBottom: '1px solid var(--border)' }}>
          <div style={{ display: 'flex', gap: 24, alignItems: 'center' }}>
            <div
              style={{
                width: 120,
                height: 120,
                borderRadius: '50%',
                background: 'linear-gradient(135deg, var(--teal) 0%, var(--teal-light) 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 50,
                color: 'white',
                position: 'relative',
              }}
            >
              {user?.avatarUrl ? (
                <img src={user.avatarUrl} alt="avatar" style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }} />
              ) : (
                '👤'
              )}
              <label style={{ position: 'absolute', bottom: 0, right: 0, cursor: 'pointer' }}>
                <input type="file" accept="image/*" onChange={handleUploadAvatar} style={{ display: 'none' }} disabled={loading} />
                <div style={{
                  width: 36,
                  height: 36,
                  borderRadius: '50%',
                  background: 'var(--navy)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'white',
                  fontSize: 18,
                  border: '2px solid white',
                }}>
                  📷
                </div>
              </label>
            </div>
            <div>
              <h1 style={{ fontSize: 28, marginBottom: 8 }}>{user?.fullName || 'User'}</h1>
              <p style={{ color: 'var(--text-light)' }}>{user?.email}</p>
              <p style={{ color: 'var(--text-light)', fontSize: 13, marginTop: 4 }}>
                Tham gia: {user?.createdAt ? new Date(user.createdAt).toLocaleDateString('vi-VN') : 'N/A'}
              </p>
              {isAdmin && (
                <button
                  onClick={() => navigate('/admin/dashboard')}
                  style={{
                    marginTop: 16,
                    padding: '10px 16px',
                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    color: 'white',
                    border: 'none',
                    borderRadius: '6px',
                    cursor: 'pointer',
                    fontSize: 14,
                    fontWeight: 600,
                    transition: 'all 0.3s',
                  }}
                  onMouseEnter={(e) => e.target.style.transform = 'translateY(-2px)'}
                  onMouseLeave={(e) => e.target.style.transform = 'translateY(0)'}
                >
                  🏢 Sang trang quản trị
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div style={{ display: 'flex', gap: 8, borderBottom: '1px solid var(--border)', marginTop: 30, marginBottom: 30 }}>
          {[
            { id: 'info', label: '📋 Thông tin' },
            { id: 'bookings', label: '🎫 Đặt tour' },
            { id: 'password', label: '🔐 Đổi mật khẩu' },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setSearchParams({ tab: tab.id })}
              style={{
                padding: '12px 20px',
                border: 'none',
                background: 'none',
                cursor: 'pointer',
                fontSize: 14,
                fontWeight: activeTab === tab.id ? 600 : 400,
                color: activeTab === tab.id ? 'var(--teal)' : 'var(--text-light)',
                borderBottom: activeTab === tab.id ? '2px solid var(--teal)' : 'none',
                transition: 'var(--transition)',
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {error && <div style={{ color: 'red', marginBottom: 20, fontSize: 13 }}>⚠️ {error}</div>}

        {/* Content */}
        {activeTab === 'info' && (
          <div style={{ maxWidth: 600 }}>
            <h2 style={{ marginBottom: 20 }}>Thông tin cá nhân</h2>

            {editMode ? (
              <>
                <div className="form-group">
                  <label>Họ và tên</label>
                  <input
                    className="form-input"
                    value={formData.fullName}
                    onChange={e => setFormData({ ...formData, fullName: e.target.value })}
                    disabled={loading}
                  />
                </div>

                <div className="form-group">
                  <label>Email (không thể thay đổi)</label>
                  <input
                    className="form-input"
                    value={formData.email}
                    disabled
                    style={{ background: '#f0f0f0', cursor: 'not-allowed' }}
                  />
                </div>

                <div className="form-group">
                  <label>Số điện thoại</label>
                  <input
                    className="form-input"
                    value={formData.phone}
                    onChange={e => setFormData({ ...formData, phone: e.target.value })}
                    disabled={loading}
                  />
                </div>

                <div style={{ display: 'flex', gap: 12 }}>
                  <button className="btn-auth" onClick={handleUpdateProfile} disabled={loading} style={{ flex: 1 }}>
                    {loading ? 'Đang xử lý...' : 'Lưu'}
                  </button>
                  <button
                    className="btn-auth"
                    onClick={() => setEditMode(false)}
                    disabled={loading}
                    style={{ flex: 1, background: 'var(--text-light)' }}
                  >
                    Hủy
                  </button>
                </div>
              </>
            ) : (
              <>
                <div style={{ background: '#f9f9f9', padding: 20, borderRadius: 'var(--radius)', marginBottom: 20 }}>
                  <div style={{ marginBottom: 16 }}>
                    <p style={{ fontSize: 12, color: 'var(--text-light)', marginBottom: 4 }}>Họ và tên</p>
                    <p style={{ fontSize: 16, fontWeight: 500 }}>{user?.fullName}</p>
                  </div>
                  <div style={{ marginBottom: 16 }}>
                    <p style={{ fontSize: 12, color: 'var(--text-light)', marginBottom: 4 }}>Email</p>
                    <p style={{ fontSize: 16, fontWeight: 500 }}>{user?.email}</p>
                  </div>
                  <div>
                    <p style={{ fontSize: 12, color: 'var(--text-light)', marginBottom: 4 }}>Số điện thoại</p>
                    <p style={{ fontSize: 16, fontWeight: 500 }}>{user?.phone || 'Chưa cập nhật'}</p>
                  </div>
                </div>
                <button className="btn-auth" onClick={() => setEditMode(true)}>
                  ✏️ Chỉnh sửa
                </button>
              </>
            )}
          </div>
        )}

        {activeTab === 'bookings' && (
          <div>
            <h2 style={{ marginBottom: 20 }}>Lịch sử đặt tour</h2>
            {loadingBookings ? (
              <div style={{ background: '#f9f9f9', padding: 40, borderRadius: 'var(--radius)', textAlign: 'center' }}>
                <p style={{ color: 'var(--text-light)' }}>Đang tải...</p>
              </div>
            ) : bookings.length === 0 ? (
              <div style={{ background: '#f9f9f9', padding: 40, borderRadius: 'var(--radius)', textAlign: 'center' }}>
                <p style={{ color: 'var(--text-light)' }}>Bạn chưa có đơn đặt tour nào</p>
                <button className="btn-auth" onClick={() => navigate('/tours')} style={{ marginTop: 20 }}>
                  Khám phá tour →
                </button>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {bookings.map(booking => {
                  const summary = paymentSummaries[booking.bookingId];
                  const statusColor = {
                    'PENDING': '#FFA500',
                    'CONFIRMED': '#10B981',
                    'COMPLETED': '#10B981',
                    'CANCELLED': '#EF4444'
                  };
                  const paymentStatusColor = {
                    'UNPAID': '#EF4444',
                    'PENDING': '#FFA500',
                    'PAID': '#10B981',
                    'REFUNDED': '#6366F1'
                  };

                  return (
                    <div
                      key={booking.bookingId}
                      style={{
                        background: 'white',
                        border: '1px solid var(--border)',
                        borderRadius: 'var(--radius)',
                        padding: 20,
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: 16 }}>
                        <div>
                          <div style={{ display: 'flex', gap: 12, alignItems: 'center', marginBottom: 8 }}>
                            <p style={{ fontFamily: 'monospace', fontSize: 13, background: '#f0f0f0', padding: '4px 8px', borderRadius: 4 }}>
                              {booking.bookingCode}
                            </p>
                            <span style={{
                              background: statusColor[booking.status] || '#999',
                              color: 'white',
                              fontSize: 11,
                              padding: '4px 12px',
                              borderRadius: 20,
                              fontWeight: 600
                            }}>
                              {booking.status}
                            </span>
                            <span style={{
                              background: paymentStatusColor[booking.paymentStatus] || '#999',
                              color: 'white',
                              fontSize: 11,
                              padding: '4px 12px',
                              borderRadius: 20,
                              fontWeight: 600
                            }}>
                              {booking.paymentStatus}
                            </span>
                          </div>
                          <h3 style={{ fontSize: 16, fontWeight: 600 }}>{booking.tourTitle || 'Tour'}</h3>
                          <p style={{ fontSize: 13, color: 'var(--text-light)', marginTop: 4 }}>
                            📅 {new Date(booking.scheduleDate || booking.createdAt).toLocaleDateString('vi-VN')} | 👥 {booking.numAdults} người lớn, {booking.numChildren} trẻ em
                          </p>
                        </div>
                      </div>

                      {summary && (
                        <div style={{ background: '#f9f9f9', padding: 12, borderRadius: 'var(--radius)', marginBottom: 16, fontSize: 13 }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                            <span>Tổng tiền:</span>
                            <strong>{fmt(summary.totalAmount?.toString() || '0')}</strong>
                          </div>
                          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                            <span>Đã thanh toán:</span>
                            <strong style={{ color: '#10B981' }}>{fmt(summary.paidAmount?.toString() || '0')}</strong>
                          </div>
                          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                            <span>Còn lại:</span>
                            <strong style={{ color: '#EF4444' }}>{fmt((summary.remainingAmount || 0)?.toString() || '0')}</strong>
                          </div>
                        </div>
                      )}

                      <div style={{ display: 'flex', gap: 8 }}>
                        {(() => {
                          // Check payment status from summary OR booking status
                          const isPaid = booking.paymentStatus === 'PAID' || 
                                         (summary && summary.paidAmount > 0 && summary.remainingAmount <= 0);
                          const isDeposited = booking.paymentStatus === 'DEPOSITED' || 
                                             (summary && summary.paidAmount > 0 && summary.remainingAmount > 0);
                          
                          if (isPaid) {
                            return (
                              <button
                                className="btn-auth"
                                style={{ flex: 1, background: '#10B981' }}
                                disabled
                              >
                                ✓ Đã thanh toán đầy đủ
                              </button>
                            );
                          } else if (isDeposited) {
                            return (
                              <button
                                className="btn-auth"
                                onClick={() => navigate(`/payment/${booking.bookingId}`)}
                                style={{ flex: 1, background: '#FFA500' }}
                              >
                                💳 Thanh toán phần còn lại
                              </button>
                            );
                          } else {
                            return (
                              <button
                                className="btn-auth"
                                style={{ flex: 1, background: '#999', cursor: 'not-allowed' }}
                                disabled
                              >
                                ⏳ Đang chờ
                              </button>
                            );
                          }
                        })()}
                        <button
                          className="btn-auth"
                          onClick={() => setSelectedBooking(booking)}
                          style={{ flex: 1, background: '#6366F1' }}
                        >
                          📄 Chi tiết
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {activeTab === 'password' && (
          <div style={{ maxWidth: 600 }}>
            <h2 style={{ marginBottom: 20 }}>Đổi mật khẩu</h2>

            <div className="form-group">
              <label>Mật khẩu hiện tại *</label>
              <input
                className="form-input"
                type="password"
                placeholder="••••••"
                value={passwordForm.oldPassword}
                onChange={e => setPasswordForm({ ...passwordForm, oldPassword: e.target.value })}
                disabled={loading}
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Mật khẩu mới *</label>
                <input
                  className="form-input"
                  type="password"
                  placeholder="••••••"
                  value={passwordForm.newPassword}
                  onChange={e => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                  disabled={loading}
                />
              </div>
              <div className="form-group">
                <label>Xác nhận *</label>
                <input
                  className="form-input"
                  type="password"
                  placeholder="••••••"
                  value={passwordForm.confirmPassword}
                  onChange={e => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })}
                  disabled={loading}
                />
              </div>
            </div>

            <button className="btn-auth" onClick={handleChangePassword} disabled={loading}>
              {loading ? 'Đang xử lý...' : 'Đổi mật khẩu'}
            </button>
          </div>
        )}
      </div>

      {/* BOOKING DETAILS MODAL */}
      {selectedBooking && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0,0,0,0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000
        }} onClick={() => setSelectedBooking(null)}>
          <div style={{
            background: 'white',
            borderRadius: '8px',
            maxWidth: '900px',
            width: '90%',
            maxHeight: '90vh',
            overflow: 'auto',
            padding: '40px',
            boxShadow: '0 4px 12px rgba(0,0,0,0.15)'
          }} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h2 style={{ fontSize: '20px', fontWeight: '600', color: '#0B1C3D' }}>Chi tiết đơn đặt</h2>
              <button 
                onClick={() => setSelectedBooking(null)}
                style={{
                  background: 'none',
                  border: 'none',
                  fontSize: '24px',
                  cursor: 'pointer',
                  color: '#999'
                }}
              >
                ✕
              </button>
            </div>

            {/* BOOKING INFO */}
            <div style={{ marginBottom: '20px' }}>
              <div style={{ fontSize: '12px', fontWeight: '600', color: '#999', marginBottom: '8px' }}>MÃ ĐƠN ĐẶT</div>
              <div style={{ fontSize: '16px', fontWeight: '700', color: '#0E7C6E' }}>{selectedBooking.bookingCode}</div>
            </div>

            {/* TOUR INFO */}
            <div style={{ marginBottom: '20px', paddingBottom: '20px', borderBottom: '1px solid #e0e0e0' }}>
              <div style={{ fontSize: '14px', fontWeight: '600', color: '#0B1C3D', marginBottom: '12px' }}>
                {scheduleDetail?.tourTitle || 'N/A'}
              </div>
              <div style={{ fontSize: '13px', color: '#666' }}>
                <div>🏷️ Mã tour: {scheduleDetail?.tourId || selectedBooking.tourId || 'N/A'}</div>
                {scheduleDetail?.tourDestination && (
                  <div>📍 {scheduleDetail.tourDestination}</div>
                )}
                <div>📅 Khởi hành: {scheduleDetail?.departureDate ? new Date(scheduleDetail.departureDate).toLocaleDateString('vi-VN') : 'N/A'}</div>
                <div>📅 Kết thúc: {scheduleDetail?.returnDate ? new Date(scheduleDetail.returnDate).toLocaleDateString('vi-VN') : 'N/A'}</div>
              </div>
            </div>

            {/* PASSENGER INFO */}
            <div style={{ marginBottom: '20px', paddingBottom: '20px', borderBottom: '1px solid #e0e0e0' }}>
              <div style={{ fontSize: '12px', fontWeight: '600', color: '#999', marginBottom: '8px' }}>THÔNG TIN HÀNH KHÁCH</div>
              <div style={{ fontSize: '13px', color: '#666' }}>
                <div>👤 {selectedBooking.customerName}</div>
                <div>📧 {selectedBooking.customerEmail}</div>
                <div>📱 {selectedBooking.customerPhone}</div>
                <div>👥 {selectedBooking.numAdults} người lớn {selectedBooking.numChildren > 0 ? `+ ${selectedBooking.numChildren} trẻ em` : ''}</div>
              </div>
            </div>

            {/* BOOKING STATUS */}
            <div style={{ marginBottom: '20px' }}>
              <div style={{ fontSize: '12px', fontWeight: '600', color: '#999', marginBottom: '8px' }}>TRẠNG THÁI</div>
              <div style={{
                display: 'inline-block',
                fontSize: '12px',
                fontWeight: '600',
                padding: '6px 12px',
                borderRadius: '20px',
                background: selectedBooking.status === 'CONFIRMED' ? 'rgba(14,124,110,0.12)' : 'rgba(201,150,58,0.12)',
                color: selectedBooking.status === 'CONFIRMED' ? '#0E7C6E' : '#9A6F1A'
              }}>
                {selectedBooking.status === 'CONFIRMED' ? '✓ Đã xác nhận' : selectedBooking.status === 'PENDING' ? '⏳ Chờ xử lý' : selectedBooking.status}
              </div>
            </div>

            <button
              onClick={() => setSelectedBooking(null)}
              style={{
                width: '100%',
                padding: '12px',
                background: '#0E7C6E',
                color: 'white',
                border: 'none',
                borderRadius: '6px',
                cursor: 'pointer',
                fontWeight: '600'
              }}
            >
              Đóng
            </button>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}
