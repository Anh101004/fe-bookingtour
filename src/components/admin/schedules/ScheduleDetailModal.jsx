import { useState } from 'react';
import './ScheduleDetailModal.css';

export default function ScheduleDetailModal({ schedule, tourName, onClose }) {
  const [activeTab, setActiveTab] = useState('info');

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    try {
      return new Date(dateString).toLocaleDateString('vi-VN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return dateString;
    }
  };

  const formatCurrency = (value) => {
    if (!value && value !== 0) return '0 ₫';
    return Number(value).toLocaleString('vi-VN', {
      style: 'currency',
      currency: 'VND',
      minimumFractionDigits: 0,
    });
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content schedule-detail" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>📋 Chi Tiết Lịch Khởi Hành</h2>
          <button className="close-btn" onClick={onClose}>✕</button>
        </div>

        <div className="tabs">
          <button
            className={`tab-btn ${activeTab === 'info' ? 'active' : ''}`}
            onClick={() => setActiveTab('info')}
          >
            ℹ️ Thông Tin
          </button>
          <button
            className={`tab-btn ${activeTab === 'vehicles' ? 'active' : ''}`}
            onClick={() => setActiveTab('vehicles')}
          >
            🚗 Phương Tiện
          </button>
          <button
            className={`tab-btn ${activeTab === 'hotels' ? 'active' : ''}`}
            onClick={() => setActiveTab('hotels')}
          >
            🏨 Khách Sạn
          </button>
        </div>

        <div className="tab-content">
          {/* Info Tab */}
          {activeTab === 'info' && (
            <div className="info-grid">
              <div className="info-item">
                <label>Mã Lịch</label>
                <p className="mono">{schedule.scheduleId}</p>
              </div>
              
              <div className="info-item">
                <label>Tour</label>
                <p>{tourName || 'N/A'}</p>
              </div>

              <div className="info-item">
                <label>Trạng Thái</label>
                <p>
                  <span
                    className="status-badge"
                    style={{
                      backgroundColor:
                        schedule.status === 'ACTIVE' ? '#4CAF50' :
                        schedule.status === 'COMPLETED' ? '#2196F3' :
                        schedule.status === 'CANCELLED' ? '#f44336' : '#FFA500',
                    }}
                  >
                    {schedule.status || 'PENDING'}
                  </span>
                </p>
              </div>

              <div className="info-item">
                <label>Ngày Bắt Đầu</label>
                <p>{formatDate(schedule.startDate)}</p>
              </div>

              <div className="info-item">
                <label>Ngày Kết Thúc</label>
                <p>{formatDate(schedule.endDate)}</p>
              </div>

              <div className="info-item">
                <label>Hướng Dẫn Viên</label>
                <p>{schedule.guideName || schedule.guideId || 'N/A'}</p>
              </div>

              <div className="info-item">
                <label>Số Khách Tối Đa</label>
                <p>{schedule.maxParticipants || 'N/A'}</p>
              </div>

              <div className="info-item">
                <label>Khách Còn Lại</label>
                <p className="text-success">
                  {schedule.remainingSeats || schedule.availableSeats || 0}
                </p>
              </div>

              <div className="info-item">
                <label>Giá Tour</label>
                <p className="text-primary">
                  {formatCurrency(schedule.price || schedule.tourPrice || 0)}
                </p>
              </div>

              <div className="info-item">
                <label>Tổng Khách Đã Đặt</label>
                <p>{schedule.bookedSeats || schedule.totalBookings || 0}</p>
              </div>

              <div className="info-item">
                <label>Ngày Tạo</label>
                <p>{formatDate(schedule.createdAt)}</p>
              </div>

              <div className="info-item">
                <label>Cập Nhật Lần Cuối</label>
                <p>{formatDate(schedule.updatedAt)}</p>
              </div>
            </div>
          )}

          {/* Vehicles Tab */}
          {activeTab === 'vehicles' && (
            <div className="detail-section">
              <h3>Danh Sách Phương Tiện</h3>
              {schedule.vehicles && schedule.vehicles.length > 0 ? (
                <table className="detail-table">
                  <thead>
                    <tr>
                      <th>Mã Phương Tiện</th>
                      <th>Loại</th>
                      <th>Số Lượng</th>
                      <th>Giá/Chiếc</th>
                      <th>Tổng Cộng</th>
                    </tr>
                  </thead>
                  <tbody>
                    {schedule.vehicles.map((vehicle, idx) => (
                      <tr key={idx}>
                        <td className="mono">{vehicle.vehicleId || 'N/A'}</td>
                        <td>{vehicle.vehicleType || 'N/A'}</td>
                        <td className="text-center">{vehicle.quantity || 0}</td>
                        <td className="text-right">
                          {formatCurrency(vehicle.costPerUnit || 0)}
                        </td>
                        <td className="text-right">
                          {formatCurrency(
                            (vehicle.quantity || 0) * (vehicle.costPerUnit || 0)
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <p className="empty">Chưa có phương tiện nào</p>
              )}
            </div>
          )}

          {/* Hotels Tab */}
          {activeTab === 'hotels' && (
            <div className="detail-section">
              <h3>Danh Sách Khách Sạn</h3>
              {schedule.hotels && schedule.hotels.length > 0 ? (
                <table className="detail-table">
                  <thead>
                    <tr>
                      <th>Mã Khách Sạn</th>
                      <th>Tên Khách Sạn</th>
                      <th>Loại Phòng</th>
                      <th>Số Đêm</th>
                      <th>Giá/Đêm</th>
                      <th>Tổng Cộng</th>
                    </tr>
                  </thead>
                  <tbody>
                    {schedule.hotels.map((hotel, idx) => (
                      <tr key={idx}>
                        <td className="mono">{hotel.hotelId || 'N/A'}</td>
                        <td>{hotel.hotelName || 'N/A'}</td>
                        <td>{hotel.roomType || 'N/A'}</td>
                        <td className="text-center">{hotel.nightCount || 0}</td>
                        <td className="text-right">
                          {formatCurrency(hotel.costPerNight || 0)}
                        </td>
                        <td className="text-right">
                          {formatCurrency(
                            (hotel.nightCount || 0) * (hotel.costPerNight || 0)
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <p className="empty">Chưa có khách sạn nào</p>
              )}
            </div>
          )}
        </div>

        <div className="modal-footer">
          <button className="btn-secondary" onClick={onClose}>
            Đóng
          </button>
        </div>
      </div>
    </div>
  );
}
