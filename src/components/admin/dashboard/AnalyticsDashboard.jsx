import { useState, useEffect } from 'react';
import AdminLayout from '../layout/AdminLayout';
import useToast from '@/hooks/useToast';
import * as analyticsApi from '@/services/api/analyticsApi';
import '../styles/AnalyticsDashboard.css';

// Helper function to format currency
const formatCurrency = (value) => {
  if (!value && value !== 0) return '0đ';
  return `${Number(value).toLocaleString('vi-VN')}đ`;
};

const formatNumber = (value) => {
  if (!value && value !== 0) return '0';
  return Number(value).toLocaleString('vi-VN');
};

export default function AnalyticsDashboard() {
  const toast = useToast();
  const [loading, setLoading] = useState(false);
  const [expandedTour, setExpandedTour] = useState(null);
  const [tourDetails, setTourDetails] = useState(null);
  const [dateRange, setDateRange] = useState({
    from: new Date(new Date().getFullYear(), 0, 1).toISOString().split('T')[0],
    to: new Date().toISOString().split('T')[0],
  });

  // Data states
  const [dashboardData, setDashboardData] = useState(null);
  const [bookingStats, setBookingStats] = useState(null);
  const [revenueStats, setRevenueStats] = useState(null);
  const [topTours, setTopTours] = useState([]);
  const [costBreakdown, setCostBreakdown] = useState(null);
  const [expandedCostDetail, setExpandedCostDetail] = useState(null);

  // Load all analytics data
  useEffect(() => {
    loadAnalytics();
  }, [dateRange]);

  const loadAnalytics = async () => {
    try {
      setLoading(true);
      const [dashboard, booking, revenue, topToursData, costs] = await Promise.all([
        analyticsApi.getDashboard(),
        analyticsApi.getBookingStats(dateRange.from, dateRange.to),
        analyticsApi.getRevenueStats(dateRange.from, dateRange.to),
        analyticsApi.getTopTours(5),
        analyticsApi.getCostBreakdown(dateRange.from, dateRange.to),
      ]);

      console.log('✅ Dashboard Data:', dashboard);
      console.log('✅ Booking Stats:', booking);
      console.log('✅ Revenue Stats:', revenue);
      console.log('✅ Top Tours:', topToursData);
      console.log('✅ Cost Breakdown:', costs);
      console.log('📊 Cost Breakdown Detailed:', {
        totalHotelCost: costs?.totalHotelCost,
        totalVehicleCost: costs?.totalVehicleCost,
        totalGuideCost: costs?.totalGuideCost,
        totalOperatingCost: costs?.totalOperatingCost,
        totalRevenue: costs?.totalRevenue,
        estimatedProfit: costs?.estimatedProfit,
        profitMarginPercent: costs?.profitMarginPercent,
        hotelDetailsLength: costs?.hotelDetails?.length,
        hotelDetails: costs?.hotelDetails
      });

      setDashboardData(dashboard || {});
      setBookingStats(booking || {});
      setRevenueStats(revenue || {});
      setTopTours(Array.isArray(topToursData) ? topToursData : []);
      setCostBreakdown(costs || {});

      // Show success notification if there's data
      if (dashboard || booking || revenue) {
        console.log('✅ Analytics data loaded successfully');
      }
    } catch (err) {
      console.error('❌ Error loading analytics:', err);
      console.error('❌ Error details:', err.response?.data);
      toast.error('Lỗi tải dữ liệu thống kê: ' + (err.message || 'Unknown error'));
    } finally {
      setLoading(false);
    }
  };

  const handleDateChange = (e) => {
    const { name, value } = e.target;
    setDateRange(prev => ({ ...prev, [name]: value }));
  };

  const viewTourDetails = async (tourId) => {
    try {
      const details = await analyticsApi.getTourPerformanceById(tourId);
      setTourDetails(details);
      setExpandedTour(tourId);
    } catch (err) {
      console.error('❌ Error loading tour details:', err);
      toast.error('Lỗi tải chi tiết tour');
    }
  };

  if (loading && !dashboardData) {
    return (
      <div className="admin-page">
        <div className="admin-content">
          <div className="loading-container">
            <div className="spinner"></div>
            <p>Đang tải dữ liệu...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-page">
        <div className="analytics-header">
          <h1>📊 Thống Kê & Phân Tích</h1>
          <div className="date-filter">
            <div className="date-input-group">
              <label>Từ ngày:</label>
              <input
                type="date"
                name="from"
                value={dateRange.from}
                onChange={handleDateChange}
              />
            </div>
            <div className="date-input-group">
              <label>Đến ngày:</label>
              <input
                type="date"
                name="to"
                value={dateRange.to}
                onChange={handleDateChange}
              />
            </div>
            <button className="refresh-btn" onClick={loadAnalytics} disabled={loading}>
              🔄 Làm mới
            </button>
          </div>
        </div>

        {/* Overview Cards */}
        {dashboardData && (
          <div className="overview-cards">
            <div className="card stats-card">
              <div className="card-icon">🎫</div>
              <div className="card-content">
                <h3>Tổng Tours</h3>
                <p className="card-value">{formatNumber(dashboardData.totalTours)}</p>
              </div>
            </div>
            <div className="card stats-card">
              <div className="card-icon">📋</div>
              <div className="card-content">
                <h3>Tổng Booking</h3>
                <p className="card-value">{formatNumber(dashboardData.totalBookings)}</p>
              </div>
            </div>
            <div className="card stats-card">
              <div className="card-icon">👥</div>
              <div className="card-content">
                <h3>Tổng Users</h3>
                <p className="card-value">{formatNumber(dashboardData.totalUsers)}</p>
              </div>
            </div>
            <div className="card stats-card">
              <div className="card-icon">💰</div>
              <div className="card-content">
                <h3>Doanh Thu Tổng</h3>
                <p className="card-value">{formatCurrency(dashboardData.totalRevenue)}</p>
              </div>
            </div>
          </div>
        )}

        <div className="analytics-grid">
          {/* Booking Stats */}
          {bookingStats && (
            <div className="card analytics-card">
              <h2>📋 Thống Kê Booking</h2>
              <div className="stats-content">
                <div className="stat-item">
                  <span className="stat-label">Pending:</span>
                  <span className="stat-value pending">{formatNumber(bookingStats.pendingBookings)}</span>
                </div>
                <div className="stat-item">
                  <span className="stat-label">Confirmed:</span>
                  <span className="stat-value confirmed">{formatNumber(bookingStats.confirmedBookings)}</span>
                </div>
                <div className="stat-item">
                  <span className="stat-label">Completed:</span>
                  <span className="stat-value completed">{formatNumber(bookingStats.completedBookings)}</span>
                </div>
                <div className="stat-item">
                  <span className="stat-label">Cancelled:</span>
                  <span className="stat-value cancelled">{formatNumber(bookingStats.cancelledBookings)}</span>
                </div>
              </div>
            </div>
          )}

          {/* Revenue Stats */}
          {revenueStats && (
            <div className="card analytics-card">
              <h2>💵 Doanh Thu</h2>
              <div className="stats-content">
                <div className="stat-item full-width">
                  <span className="stat-label">Tổng Doanh Thu:</span>
                  <span className="stat-value large">
                    {formatCurrency(revenueStats.totalRevenue)}
                  </span>
                </div>
                <div className="stat-item">
                  <span className="stat-label">Doanh Thu Thanh Toán:</span>
                  <span className="stat-value">
                    {formatCurrency(revenueStats.paidRevenue)}
                  </span>
                </div>
                <div className="stat-item">
                  <span className="stat-label">Doanh Thu Chờ Xử Lý:</span>
                  <span className="stat-value">
                    {formatCurrency(revenueStats.pendingRevenue)}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Cost Breakdown */}
          {costBreakdown && (
            <div className="card analytics-card full-width">
              <h2>📊 Chi Phí & Lợi Nhuận</h2>
              <div className="stats-content">
                <div className="stat-item">
                  <span className="stat-label">Khách Sạn:</span>
                  <span className="stat-value">
                    {(() => {
                      console.log('🏨 Rendering Hotel Cost:', {
                        totalHotelCost: costBreakdown.totalHotelCost,
                        type: typeof costBreakdown.totalHotelCost,
                        hotelDetailsLength: costBreakdown.hotelDetails?.length,
                        hotelDetails: costBreakdown.hotelDetails,
                        allCostKeys: Object.keys(costBreakdown)
                      });
                      return formatCurrency(costBreakdown.totalHotelCost);
                    })()}
                  </span>
                </div>
                <div className="stat-item">
                  <span className="stat-label">Phương Tiện:</span>
                  <span className="stat-value">{formatCurrency(costBreakdown.totalVehicleCost)}</span>
                </div>
                <div className="stat-item">
                  <span className="stat-label">Hướng Dẫn Viên:</span>
                  <span className="stat-value">{formatCurrency(costBreakdown.totalGuideCost)}</span>
                </div>
                <div className="stat-item full-width">
                  <span className="stat-label">Tổng Chi Phí Vận Hành:</span>
                  <span className="stat-value profit">{formatCurrency(costBreakdown.totalOperatingCost)}</span>
                </div>
                <div className="stat-item full-width">
                  <span className="stat-label">Tổng Doanh Thu:</span>
                  <span className="stat-value large">{formatCurrency(costBreakdown.totalRevenue)}</span>
                </div>
                <div className="stat-item full-width">
                  <span className="stat-label">Lợi Nhuận Dự Tính:</span>
                  <span className={`stat-value large ${costBreakdown.estimatedProfit >= 0 ? 'profit' : 'loss'}`}>
                    {formatCurrency(costBreakdown.estimatedProfit)} ({costBreakdown.profitMarginPercent?.toFixed(2)}%)
                  </span>
                </div>
              </div>

              {/* Detailed Hotel Costs */}
              {costBreakdown.hotelDetails && costBreakdown.hotelDetails.length > 0 && (
                <div className="detail-section">
                  <button
                    className="detail-toggle"
                    onClick={() => {
                      console.log('🏨 Expanding hotel details:', {
                        length: costBreakdown.hotelDetails.length,
                        data: costBreakdown.hotelDetails,
                        totalCost: costBreakdown.hotelDetails.reduce((sum, h) => sum + (h.totalCost || 0), 0)
                      });
                      setExpandedCostDetail(expandedCostDetail === 'hotels' ? null : 'hotels');
                    }}
                  >
                    {expandedCostDetail === 'hotels' ? '▼' : '▶'} 🏨 Chi Tiết Khách Sạn ({costBreakdown.hotelDetails.length})
                  </button>
                  {expandedCostDetail === 'hotels' && (
                    <div className="detail-table-wrapper">
                      <table className="detail-table">
                        <thead>
                          <tr>
                            <th>Tour</th>
                            <th>Ngày Khởi Hành</th>
                            <th>Khách Sạn</th>
                            <th>Thành Phố</th>
                            <th>Loại Phòng</th>
                            <th>Số Phòng</th>
                            <th>Đêm</th>
                            <th>Tổng Chi Phí</th>
                            <th>Trạng Thái</th>
                          </tr>
                        </thead>
                        <tbody>
                          {costBreakdown.hotelDetails.map((hotel, idx) => (
                            <tr key={idx}>
                              <td>{hotel.tourTitle}</td>
                              <td>{hotel.departureDate}</td>
                              <td>{hotel.hotelName}</td>
                              <td>{hotel.hotelCity}</td>
                              <td>{hotel.roomType}</td>
                              <td>{hotel.numRooms}</td>
                              <td>{hotel.nights}</td>
                              <td className="cost-value">{formatCurrency(hotel.totalCost)}</td>
                              <td>
                                <span className={`badge ${hotel.isConfirmed ? 'confirmed' : 'pending'}`}>
                                  {hotel.isConfirmed ? '✓ Xác nhận' : '⏳ Chờ xác nhận'}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}
              {(!costBreakdown.hotelDetails || costBreakdown.hotelDetails.length === 0) && (
                <div className="detail-section">
                  <div style={{ padding: '20px', color: '#999', textAlign: 'center', fontSize: '14px' }}>
                    ⚠️ Không có chi tiết khách sạn
                    <br/>
                    <span style={{ fontSize: '12px', color: '#bbb', marginTop: '8px', display: 'block' }}>
                      (API returned hotelDetails: {costBreakdown.hotelDetails ? 'array' : 'null/undefined'})
                    </span>
                  </div>
                </div>
              )}

              {/* Detailed Vehicle Costs */}
              {costBreakdown.vehicleDetails && costBreakdown.vehicleDetails.length > 0 && (
                <div className="detail-section">
                  <button
                    className="detail-toggle"
                    onClick={() => setExpandedCostDetail(expandedCostDetail === 'vehicles' ? null : 'vehicles')}
                  >
                    {expandedCostDetail === 'vehicles' ? '▼' : '▶'} 🚌 Chi Tiết Phương Tiện ({costBreakdown.vehicleDetails.length})
                  </button>
                  {expandedCostDetail === 'vehicles' && (
                    <div className="detail-table-wrapper">
                      <table className="detail-table">
                        <thead>
                          <tr>
                            <th>Tour</th>
                            <th>Ngày Khởi Hành</th>
                            <th>Phương Tiện</th>
                            <th>Loại</th>
                            <th>Biển Số</th>
                            <th>Sức Chứa</th>
                            <th>Chặng Đường</th>
                            <th>Hành Khách Thực Tế</th>
                            <th>Giá/Người</th>
                            <th>Chi Phí Chặng</th>
                          </tr>
                        </thead>
                        <tbody>
                          {costBreakdown.vehicleDetails.map((vehicle, idx) => (
                            <tr key={idx}>
                              <td>{vehicle.tourTitle}</td>
                              <td>{vehicle.departureDate}</td>
                              <td>{vehicle.vehicleName}</td>
                              <td>{vehicle.vehicleType}</td>
                              <td>{vehicle.licensePlate}</td>
                              <td>{vehicle.capacity}</td>
                              <td>{vehicle.legDescription}</td>
                              <td>{vehicle.actualPassengers}</td>
                              <td className="cost-value">{formatCurrency(vehicle.pricePerPerson)}</td>
                              <td className="cost-value">{formatCurrency(vehicle.legCost)}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}

              {/* Detailed Guide Costs */}
              {costBreakdown.guideDetails && costBreakdown.guideDetails.length > 0 && (
                <div className="detail-section">
                  <button
                    className="detail-toggle"
                    onClick={() => setExpandedCostDetail(expandedCostDetail === 'guides' ? null : 'guides')}
                  >
                    {expandedCostDetail === 'guides' ? '▼' : '▶'} 👨‍💼 Chi Tiết Lương HDV ({costBreakdown.guideDetails.length})
                  </button>
                  {expandedCostDetail === 'guides' && (
                    <div className="detail-table-wrapper">
                      <table className="detail-table">
                        <thead>
                          <tr>
                            <th>Tên HDV</th>
                            <th>Điện Thoại</th>
                            <th>Kinh Nghiệm (năm)</th>
                            <th>Ngôn Ngữ</th>
                            <th>Lịch Đủ Điều Kiện</th>
                            <th>Lịch Hoàn Thành</th>
                            <th>Lương/Tour</th>
                            <th>Tổng Lương Dự Tính</th>
                          </tr>
                        </thead>
                        <tbody>
                          {costBreakdown.guideDetails.map((guide, idx) => (
                            <tr key={idx}>
                              <td>{guide.guideName}</td>
                              <td>{guide.phone}</td>
                              <td>{guide.experienceYears}</td>
                              <td>{guide.languages}</td>
                              <td className="center">{guide.qualifiedSchedules}</td>
                              <td className="center">{guide.completedSchedules}</td>
                              <td className="cost-value">{formatCurrency(guide.salaryPerTour)}</td>
                              <td className="cost-value">{formatCurrency(guide.estimatedTotal)}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}

              <div className="info-text">
                💡 Chỉ tính chi phí cho các lịch khởi hành có ít nhất 1 booking HOÀN TẤT + THANH TOÁN ĐỦ
              </div>
            </div>
          )}
        </div>

        {/* Top Tours */}
        {topTours.length > 0 && (
          <div className="card analytics-card full-width">
            <h2>🏆 Top Tours (5 Cao Nhất)</h2>
            <div className="table-container">
              <table className="analytics-table">
                <thead>
                  <tr>
                    <th>Tour</th>
                    <th>Bookings</th>
                    <th>Revenue</th>
                    <th>Avg Rating</th>
                    <th>Reviews</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {topTours.map((tour, idx) => {
                    // Log để debug field names
                    if (idx === 0) console.log('🔍 Top tour fields:', Object.keys(tour), tour);
                    const reviewCount = tour.reviewCount ?? tour.totalReviews ?? tour.numReviews ?? tour.reviews ?? tour.ratingCount ?? 0;
                    const avgRating = tour.averageRating ?? tour.avgRating ?? tour.rating ?? 0;
                    const totalBookings = tour.totalBookings ?? tour.bookingCount ?? tour.bookings ?? 0;
                    const totalRevenue = tour.totalRevenue ?? tour.revenue ?? 0;
                    return (
                    <tr key={idx}>
                      <td>{tour.tourTitle || tour.tourName || tour.name || tour.title}</td>
                      <td>{formatNumber(totalBookings)}</td>
                      <td>{formatCurrency(totalRevenue)}</td>
                      <td>⭐ {Number(avgRating).toFixed(1)}</td>
                      <td>{formatNumber(reviewCount)}</td>
                      <td>
                        <button
                          className="detail-btn"
                          onClick={() => viewTourDetails(tour.tourId || tour.id)}
                        >
                          📋 Chi tiết
                        </button>
                      </td>
                    </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tour Details Modal */}
        {expandedTour && tourDetails && (
          <div className="modal-overlay" onClick={() => setExpandedTour(null)}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
              <div className="modal-header">
                <h3>{tourDetails.tourName || tourDetails.name}</h3>
                <button className="close-btn" onClick={() => setExpandedTour(null)}>✕</button>
              </div>
              <div className="modal-body">
                <div className="detail-grid">
              <div className="detail-item">
                <span className="detail-label">Tổng Booking:</span>
                <span className="detail-value">{formatNumber(tourDetails.totalBookings ?? tourDetails.bookingCount ?? 0)}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Doanh Thu:</span>
                <span className="detail-value">{formatCurrency(tourDetails.totalRevenue ?? tourDetails.revenue ?? 0)}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Rating:</span>
                <span className="detail-value">⭐ {Number(tourDetails.averageRating ?? tourDetails.avgRating ?? tourDetails.rating ?? 0).toFixed(1)}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Reviews:</span>
                <span className="detail-value">{formatNumber(tourDetails.reviewCount ?? tourDetails.totalReviews ?? tourDetails.numReviews ?? tourDetails.ratingCount ?? 0)}</span>
              </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    );
}
