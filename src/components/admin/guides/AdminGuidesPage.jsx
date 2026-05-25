import { useState, useEffect } from 'react';
import * as guideApi from '@/services/api/guideApi';
import GuideFormModal from './GuideFormModal';
import GuideScheduleModal from './GuideScheduleModal';
import '@/components/admin/styles/AdminGuides.css';

export default function AdminGuidesPage({ showToast }) {
  const [guides, setGuides] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all'); // all, active, inactive
  
  const [showFormModal, setShowFormModal] = useState(false);
  const [selectedGuide, setSelectedGuide] = useState(null);
  const [formMode, setFormMode] = useState('create'); // create, edit
  
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [scheduleGuide, setScheduleGuide] = useState(null);

  // Load guides
  const loadGuides = async () => {
    try {
      setLoading(true);
      const data = await guideApi.getAll();
      console.log('📝 Guides data from API:', data);
      
      // Calculate schedule count for each guide
      const guidesWithScheduleCounts = await Promise.all(
        (Array.isArray(data) ? data : []).map(async (guide) => {
          const guideId = guide.guideId || guide.id;
          console.log(`👤 Guide: ${guide.fullName}, guideId=${guideId}, guide object:`, guide);
          
          try {
            const schedules = await guideApi.getSchedules(guideId);
            console.log(`✅ Schedules for guide ${guide.fullName} (${guideId}):`, schedules, 'Count:', Array.isArray(schedules) ? schedules.length : 0);
            return {
              ...guide,
              scheduleCount: Array.isArray(schedules) ? schedules.length : 0
            };
          } catch (err) {
            console.warn(`⚠️ Failed to load schedules for ${guide.fullName} (${guideId}):`, err);
            return { ...guide, scheduleCount: 0 };
          }
        })
      );
      
      console.log('🎯 Final guides with schedule counts:', guidesWithScheduleCounts);
      setGuides(guidesWithScheduleCounts);
    } catch (err) {
      console.error('❌ Failed to load guides:', err);
      showToast('❌ Lỗi khi tải hướng dẫn viên');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadGuides();
  }, []);

  // Filter guides
  const filteredGuides = guides.filter(guide => {
    const matchSearch = 
      guide.fullName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      guide.phone?.includes(searchQuery) ||
      guide.email?.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchStatus = 
      statusFilter === 'all' || 
      (statusFilter === 'active' && guide.isActive) ||
      (statusFilter === 'inactive' && !guide.isActive);
    
    return matchSearch && matchStatus;
  });

  // Handle create
  const handleCreate = () => {
    setFormMode('create');
    setSelectedGuide(null);
    setShowFormModal(true);
  };

  // Handle edit
  const handleEdit = (guide) => {
    setFormMode('edit');
    setSelectedGuide(guide);
    setShowFormModal(true);
  };

  // Handle delete
  const handleDelete = async (guide) => {
    if (!confirm(`Xác nhận xóa hướng dẫn viên: ${guide.fullName}?`)) {
      return;
    }
    try {
      // Since no delete endpoint in controller, we'll deactivate instead
      await guideApi.toggleActive(guide.guideId, false);
      showToast('✅ Đã vô hiệu hóa hướng dẫn viên');
      loadGuides();
    } catch (err) {
      console.error('❌ Delete error:', err);
      showToast('❌ Lỗi khi xóa');
    }
  };

  // Handle toggle active
  const handleToggleActive = async (guide) => {
    try {
      await guideApi.toggleActive(guide.guideId, !guide.isActive);
      showToast(guide.isActive ? '✅ Đã vô hiệu hóa' : '✅ Đã kích hoạt');
      loadGuides();
    } catch (err) {
      console.error('❌ Toggle error:', err);
      showToast('❌ Lỗi khi cập nhật');
    }
  };

  // Handle manage schedule
  const handleManageSchedule = (guide) => {
    setScheduleGuide(guide);
    setShowScheduleModal(true);
  };

  // Handle form submit
  const handleFormSubmit = async (formData) => {
    try {
      if (formMode === 'create') {
        await guideApi.createGuide(formData);
        showToast('✅ Tạo hướng dẫn viên thành công');
      } else {
        await guideApi.updateGuide(selectedGuide.guideId, formData);
        showToast('✅ Cập nhật hướng dẫn viên thành công');
      }
      setShowFormModal(false);
      loadGuides();
    } catch (err) {
      console.error('❌ Form submit error:', err);
      showToast('❌ ' + (err.response?.data?.message || 'Lỗi'));
    }
  };

  // Handle schedule updated
  const handleScheduleUpdated = () => {
    setShowScheduleModal(false);
    loadGuides();
  };

  return (
    <div className="admin-guides-container">
      {/* Header */}
      <div className="admin-guides-header">
        <h1>👨‍💼 Quản Lý Hướng Dẫn Viên</h1>
        <button className="btn-create" onClick={handleCreate}>
          ➕ Thêm Hướng Dẫn Viên
        </button>
      </div>

      {/* Filters */}
      <div className="admin-guides-filters">
        <input
          type="text"
          placeholder="🔍 Tìm theo tên, SĐT, email..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="search-input"
        />
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="filter-select"
        >
          <option value="all">Tất cả</option>
          <option value="active">✅ Đang hoạt động</option>
          <option value="inactive">❌ Ngừng hoạt động</option>
        </select>
      </div>

      {/* Table */}
      {loading ? (
        <div className="loading-state">⏳ Đang tải...</div>
      ) : filteredGuides.length === 0 ? (
        <div className="empty-state">
          📭 Không có hướng dẫn viên nào {searchQuery ? 'khớp với tìm kiếm' : ''}
        </div>
      ) : (
        <div className="admin-guides-table-wrapper">
          <table className="admin-guides-table">
            <thead>
              <tr>
                <th>Tên</th>
                <th>Email</th>
                <th>SĐT</th>
                <th>Trạng Thái</th>
                <th>Lịch Làm Việc</th>
                <th>Thao Tác</th>
              </tr>
            </thead>
            <tbody>
              {filteredGuides.map((guide) => (
                <tr key={guide.guideId}>
                  <td className="guide-name">
                    <div className="guide-avatar">
                      {guide.avatarUrl ? (
                        <img src={guide.avatarUrl} alt={guide.fullName} />
                      ) : (
                        <div className="avatar-placeholder">
                          {guide.fullName?.charAt(0).toUpperCase()}
                        </div>
                      )}
                    </div>
                    <div className="guide-info">
                      <div className="name">{guide.fullName}</div>
                      {guide.languages && (
                        <div className="languages">🗣️ {guide.languages}</div>
                      )}
                    </div>
                  </td>
                  <td>{guide.email}</td>
                  <td>{guide.phone}</td>
                  <td>
                    <button
                      className={`status-btn ${guide.isActive ? 'active' : 'inactive'}`}
                      onClick={() => handleToggleActive(guide)}
                      title={guide.isActive ? 'Bấm để vô hiệu hóa' : 'Bấm để kích hoạt'}
                    >
                      {guide.isActive ? '✅ Hoạt động' : '❌ Ngừng'}
                    </button>
                  </td>
                  <td>
                    <span className="schedule-count">📅 {guide.scheduleCount || 0}</span>
                  </td>
                  <td className="actions">
                    <button
                      className="action-btn edit"
                      onClick={() => handleEdit(guide)}
                      title="Sửa"
                    >
                      ✏️
                    </button>
                    <button
                      className="action-btn schedule"
                      onClick={() => handleManageSchedule(guide)}
                      title="Quản lý lịch"
                    >
                      📅
                    </button>
                    <button
                      className="action-btn delete"
                      onClick={() => handleDelete(guide)}
                      title="Xóa"
                    >
                      🗑️
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Form Modal */}
      {showFormModal && (
        <GuideFormModal
          mode={formMode}
          guide={selectedGuide}
          onSubmit={handleFormSubmit}
          onClose={() => setShowFormModal(false)}
        />
      )}

      {/* Schedule Modal */}
      {showScheduleModal && scheduleGuide && (
        <GuideScheduleModal
          guide={scheduleGuide}
          onClose={() => setShowScheduleModal(false)}
          onUpdated={handleScheduleUpdated}
          showToast={showToast}
        />
      )}
    </div>
  );
}
