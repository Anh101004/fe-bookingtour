import { useState, useEffect } from 'react';
import * as guideApi from '@/services/api/guideApi';
import * as tourApi from '@/services/api/tourApi';
import './GuideScheduleModal.css';

export default function GuideScheduleModal({ guide, onClose, onUpdated, showToast }) {
  const [schedules, setSchedules] = useState([]);
  const [tours, setTours] = useState([]);
  const [loading, setLoading] = useState(false);

  // Load schedules and tours
  useEffect(() => {
    loadTours();
    loadSchedules();
  }, [guide.guideId]);

  const loadSchedules = async () => {
    try {
      setLoading(true);
      const data = await guideApi.getSchedules(guide.guideId);
      console.log('📅 Schedules loaded:', data);
      setSchedules(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('❌ Failed to load schedules:', err);
      showToast('❌ Lỗi khi tải lịch làm việc');
    } finally {
      setLoading(false);
    }
  };

  const loadTours = async () => {
    try {
      const data = await tourApi.getAllTours();
      console.log('🎫 Tours loaded:', data);
      setTours(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('❌ Failed to load tours:', err);
    }
  };

  const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleDateString('vi-VN');
  };

  const handleDeleteSchedule = async (scheduleId) => {
    if (!scheduleId) {
      showToast('❌ Không thể xóa lịch này');
      return;
    }

    try {
      setLoading(true);
      await guideApi.deleteSchedule(guide.guideId, scheduleId);
      showToast('✅ Xóa lịch làm việc thành công');
      loadSchedules();
      // Trigger parent to refresh schedule count
      if (onUpdated) {
        onUpdated();
      }
    } catch (err) {
      console.error('❌ Delete schedule error:', err);
      showToast('❌ ' + (err.response?.data?.message || 'Lỗi khi xóa'));
    } finally {
      setLoading(false);
    }
  };

  const getScheduleStatus = (schedule) => {
    const now = new Date();
    const startDate = new Date(schedule.startDate);
    const endDate = new Date(schedule.endDate);

    if (now < startDate) return { label: '🔜 Sắp tới', color: '#ffc107' };
    if (now > endDate) return { label: '✅ Đã qua', color: '#28a745' };
    return { label: '⏰ Đang diễn ra', color: '#dc3545' };
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="guide-schedule-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>📅 Lịch Làm Việc - {guide.fullName}</h2>
          <button className="close-btn" onClick={onClose}>✕</button>
        </div>

        <div className="modal-content">
          {/* Schedules List */}
          <div className="schedules-list">
            {loading ? (
              <div className="loading-state">⏳ Đang tải...</div>
            ) : schedules.length === 0 ? (
              <div className="empty-state">
                📭 Chưa có lịch làm việc nào
              </div>
            ) : (
              schedules.map((schedule) => {
                const status = getScheduleStatus(schedule);
                // Try to get tour from tours array, or from schedule nested data, or from schedule direct fields
                let tour = tours.find(t => t.tourId === schedule.tourId || t.id === schedule.tourId);
                
                // If not found, check if schedule has embedded tour data
                if (!tour && schedule.tour) {
                  tour = schedule.tour;
                }
                
                // Get tour title from multiple possible sources
                const tourTitle = tour?.title || tour?.tourName || tour?.tourTitle || tour?.name || schedule.tourName || schedule.tourTitle || 'Tour';
                const tourCode = schedule.tourId || schedule.tourCode || tour?.tourId || tour?.id || 'N/A';
                
                console.log('🔍 Schedule:', schedule, 'Found tour:', tour, 'Final: title=', tourTitle, 'code=', tourCode);
                
                return (
                  <div key={schedule.id} className="schedule-card">
                    <div className="schedule-header">
                      <div className="tour-info">
                        <div className="tour-title">🎫 {tourTitle}</div>
                        <div className="tour-id">Mã: {tourCode}</div>
                      </div>
                      <span className="status-badge" style={{ backgroundColor: status.color }}>
                        {status.label}
                      </span>
                    </div>

                    <div className="schedule-details">
                      <div className="date-range">
                        📅 {formatDate(schedule.startDate)} → {formatDate(schedule.endDate)}
                      </div>
                      <div className="schedule-days">
                        ⏱️ {Math.ceil((new Date(schedule.endDate) - new Date(schedule.startDate)) / (1000 * 60 * 60 * 24)) + 1} ngày
                      </div>
                    </div>

                    {schedule.notes && (
                      <div className="schedule-notes">
                        💬 {schedule.notes}
                      </div>
                    )}

                    {schedule.id && (
                      <button
                        className="btn-delete-schedule"
                        onClick={() => handleDeleteSchedule(schedule.id)}
                        disabled={loading}
                      >
                        🗑️ Xóa
                      </button>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>

        <div className="modal-footer">
          <button className="btn-close" onClick={onClose}>
            ✕ Đóng
          </button>
        </div>
      </div>
    </div>
  );
}
