import { useState, useEffect } from 'react';
import AdminLayout from '../layout/AdminLayout';
import TourFormModal from './TourFormModal';
import * as tourApi from '@/services/api/tourApi';
import * as scheduleApi from '@/services/api/scheduleApi';
import useToast from '@/hooks/useToast';
import './AdminTours.css';

export default function AdminToursPage() {
  const toast = useToast();
  const [tours, setTours] = useState([]);
  const [filteredTours, setFilteredTours] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('ALL'); // ALL, ACTIVE, INACTIVE
  const [filterFeatured, setFilterFeatured] = useState('ALL'); // ALL, FEATURED, NOT_FEATURED
  const [showFormModal, setShowFormModal] = useState(false);
  const [selectedTour, setSelectedTour] = useState(null);

  useEffect(() => {
    loadTours();
  }, []);

  useEffect(() => {
    filterTours();
  }, [filterStatus, filterFeatured, searchTerm, tours]);

  const loadTours = async () => {
    try {
      setLoading(true);
      console.log('📚 Loading all tours...');
      const data = await tourApi.getAllTours();
      console.log('✅ Tours loaded:', data);
      setTours(data || []);
    } catch (err) {
      console.error('❌ Failed to load tours:', err);
      toast.error('Lỗi khi tải danh sách tours');
    } finally {
      setLoading(false);
    }
  };

  const filterTours = () => {
    let filtered = [...tours];

    // Filter by status
    if (filterStatus === 'ACTIVE') {
      filtered = filtered.filter(t => t.isActive === true);
    } else if (filterStatus === 'INACTIVE') {
      filtered = filtered.filter(t => t.isActive === false);
    }

    // Filter by featured
    if (filterFeatured === 'FEATURED') {
      filtered = filtered.filter(t => t.isFeatured === true);
    } else if (filterFeatured === 'NOT_FEATURED') {
      filtered = filtered.filter(t => t.isFeatured === false);
    }

    // Filter by search term
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(t => {
        const tourId = t.tourId || t.id || '';
        const title = t.title || t.tourName || t.tourTitle || t.name || '';
        const destination = t.destination || '';
        const slug = t.slug || '';
        return (
          tourId?.toLowerCase().includes(term) ||
          title?.toLowerCase().includes(term) ||
          destination?.toLowerCase().includes(term) ||
          slug?.toLowerCase().includes(term)
        );
      });
    }

    setFilteredTours(filtered);
  };

  const handleToggleActive = async (tourId, currentStatus) => {
    const newStatus = !currentStatus;
    const msg = newStatus ? 'Kích hoạt tour này?' : 'Vô hiệu hóa tour này?';
    
    try {
      toast.info(msg);
      console.log(`🔄 Toggling tour ${tourId} to ${newStatus}...`);
      await tourApi.toggleTourActive(tourId, newStatus);
      console.log('✅ Tour status updated successfully');
      toast.success('✅ Cập nhật trạng thái tour thành công');
      loadTours();
    } catch (err) {
      console.error('❌ Failed to toggle tour status:', err);
      toast.error('Lỗi khi cập nhật trạng thái tour');
    }
  };

  const handleToggleFeatured = async (tourId, currentStatus) => {
    const newStatus = !currentStatus;
    const msg = newStatus ? 'Đánh dấu tour nổi bật?' : 'Bỏ tour nổi bật?';
    
    try {
      toast.info(msg);
      console.log(`⭐ Toggling featured status for tour ${tourId}...`);
      await tourApi.toggleTourFeatured(tourId, newStatus);
      console.log('✅ Featured status updated successfully');
      toast.success('✅ Cập nhật trạng thái nổi bật thành công');
      loadTours();
    } catch (err) {
      console.error('❌ Failed to toggle featured status:', err);
      toast.error('Lỗi khi cập nhật trạng thái nổi bật');
    }
  };

  const handleDeleteTour = async (tourId, tourTitle) => {
    try {
      toast.info(`🗑️ Đang xóa tour "${tourTitle}"...`);
      console.log(`🗑️ Checking schedules for tour ${tourId}...`);
      
      // Get all schedules for this tour
      const schedules = await scheduleApi.getByTourId(tourId);
      
      // Check if any schedule has bookings
      const schedulesWithBookings = schedules.filter(s => s.bookedSeats > 0 || (s.bookings && s.bookings.length > 0));

      if (schedulesWithBookings.length > 0) {
        const totalBookings = schedulesWithBookings.reduce((sum, s) => sum + (s.bookedSeats || s.bookings?.length || 0), 0);
        toast.error(`Tour "${tourTitle}" đã được đặt (${totalBookings} booking). Vui lòng xóa các booking trước khi xóa tour.`);
        return;
      }

      console.log(`🗑️ Deleting tour ${tourId}...`);
      await tourApi.deleteTour(tourId);
      console.log('✅ Tour deleted successfully');
      toast.success('Xóa tour thành công');
      loadTours();
    } catch (err) {
      console.error('❌ Failed to delete tour:', err);
      // Check if error is due to foreign key constraint
      const errorMessage = err.response?.data?.message || err.message || '';
      if (errorMessage.includes('foreign key') || errorMessage.includes('constraint')) {
        toast.error(`Tour "${tourTitle}" đã được đặt hoặc có dữ liệu liên kết. Vui lòng xóa các booking trước khi xóa tour.`);
      } else {
        toast.error('Lỗi khi xóa tour');
      }
    }
  };

  const handleOpenCreateForm = () => {
    setSelectedTour(null);
    setShowFormModal(true);
  };

  const handleOpenEditForm = (tour) => {
    setSelectedTour(tour);
    setShowFormModal(true);
  };

  const handleCloseForm = () => {
    setShowFormModal(false);
    setSelectedTour(null);
  };

  const handleSaveForm = (message) => {
    toast.success(message);
    loadTours();
  };

  const stats = {
    total: tours.length,
    active: tours.filter(t => t.isActive).length,
    inactive: tours.filter(t => !t.isActive).length,
    featured: tours.filter(t => t.isFeatured).length,
  };

  return (
    <div className="admin-content">
        <div className="page-header">
          <h1>🎫 Quản lý Tours</h1>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button className="refresh-btn" onClick={loadTours} disabled={loading}>
              {loading ? '⏳ Đang tải...' : '🔄 Làm mới'}
            </button>
            <button className="refresh-btn" style={{ background: '#667eea' }} onClick={handleOpenCreateForm}>
              ➕ Tạo Tour
            </button>
          </div>
        </div>

        {/* Stats */}
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-number">{stats.total}</div>
            <div className="stat-label">Tổng Tours</div>
          </div>
          <div className="stat-card active">
            <div className="stat-number">{stats.active}</div>
            <div className="stat-label">Đang hoạt động</div>
          </div>
          <div className="stat-card inactive">
            <div className="stat-number">{stats.inactive}</div>
            <div className="stat-label">Vô hiệu hóa</div>
          </div>
          <div className="stat-card featured">
            <div className="stat-number">{stats.featured}</div>
            <div className="stat-label">Nổi bật</div>
          </div>
        </div>

        {/* Filters */}
        <div className="filter-section">
          <div className="filter-group">
            <label>Trạng thái:</label>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="filter-select"
            >
              <option value="ALL">Tất cả</option>
              <option value="ACTIVE">Đang hoạt động</option>
              <option value="INACTIVE">Vô hiệu hóa</option>
            </select>
          </div>

          <div className="filter-group">
            <label>Nổi bật:</label>
            <select
              value={filterFeatured}
              onChange={(e) => setFilterFeatured(e.target.value)}
              className="filter-select"
            >
              <option value="ALL">Tất cả</option>
              <option value="FEATURED">Nổi bật ⭐</option>
              <option value="NOT_FEATURED">Không nổi bật</option>
            </select>
          </div>

          <div className="filter-group">
            <label>Tìm kiếm:</label>
            <input
              type="text"
              placeholder="Tour ID, Tên, Địa điểm, Slug..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="search-input"
            />
          </div>
        </div>

        {/* Tours Grid */}
        <div className="tours-section">
          <h2>📋 Danh sách Tours</h2>
          {loading ? (
            <p className="loading-text">⏳ Đang tải...</p>
          ) : filteredTours.length === 0 ? (
            <p className="empty-text">Không có tour nào</p>
          ) : (
            <div className="tours-grid">
              {filteredTours.map((tour) => (
                <div key={tour.tourId || tour.id} className={`tour-card ${tour.isActive ? 'active' : 'inactive'}`}>
                  {/* Image */}
                  <div className="tour-card-image">
                    {tour.featuredImage || tour.imageUrl ? (
                      <img src={tour.featuredImage || tour.imageUrl} alt={tour.title || tour.tourName || tour.tourTitle || tour.name} />
                    ) : (
                      <div className="image-placeholder">🏖️</div>
                    )}
                    {tour.isFeatured && (
                      <div className="featured-badge">⭐ Nổi bật</div>
                    )}
                    {!tour.isActive && (
                      <div className="inactive-badge">🔒 Vô hiệu</div>
                    )}
                  </div>

                  {/* Content */}
                  <div className="tour-card-content">
                    <div className="tour-card-header">
                      <div>
                        <h3 className="tour-title">{tour.title || tour.tourName || tour.tourTitle || tour.name}</h3>
                        <p className="tour-destination">📍 {tour.destination || 'N/A'}</p>
                      </div>
                    </div>

                    <div className="tour-card-meta">
                      <span className="meta-item">
                        📅 {tour.durationDays} ngày {tour.durationNights || tour.durationDays - 1} đêm
                      </span>
                      <span className="meta-item">
                        💰 {tour.priceAdult?.toLocaleString('vi-VN')}đ/người
                      </span>
                    </div>

                    <div className="tour-card-info">
                      <span className="info-label">ID:</span>
                      <span className="info-value">{tour.tourId || tour.id}</span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="tour-card-actions">
                    <button
                      className={`btn-action ${tour.isActive ? 'btn-deactivate' : 'btn-activate'}`}
                      onClick={() => handleToggleActive(tour.tourId || tour.id, tour.isActive)}
                      title={tour.isActive ? 'Vô hiệu hóa' : 'Kích hoạt'}
                    >
                      {tour.isActive ? '🔒 Vô hiệu' : '✓ Kích hoạt'}
                    </button>
                    <button
                      className={`btn-action ${tour.isFeatured ? 'btn-unfeatured' : 'btn-featured'}`}
                      onClick={() => handleToggleFeatured(tour.tourId || tour.id, tour.isFeatured)}
                      title={tour.isFeatured ? 'Bỏ nổi bật' : 'Đánh dấu nổi bật'}
                    >
                      {tour.isFeatured ? '⭐ Bỏ nổi' : '☆ Nổi bật'}
                    </button>
                    <button
                      className="btn-action btn-delete"
                      onClick={() => handleDeleteTour(tour.tourId || tour.id, tour.title || tour.tourName || tour.tourTitle || tour.name)}
                      title="Xóa tour"
                    >
                      🗑️ Xóa
                    </button>
                    <button
                      className="btn-action btn-edit"
                      onClick={() => handleOpenEditForm(tour)}
                      title="Chỉnh sửa tour"
                    >
                      ✏️ Sửa
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {showFormModal && (
          <TourFormModal
            tour={selectedTour}
            onClose={handleCloseForm}
            onSave={handleSaveForm}
          />
        )}
      </div>
    );
  }
