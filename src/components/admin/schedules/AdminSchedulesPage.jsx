import { useState, useEffect } from 'react';
import AdminLayout from '../layout/AdminLayout';
import ScheduleFormModal from './ScheduleFormModal';
import ScheduleDetailModal from './ScheduleDetailModal';
import * as scheduleApi from '@/services/api/scheduleApi';
import * as tourApi from '@/services/api/tourApi';
import useToast from '@/hooks/useToast';
import '../styles/AdminSchedules.css';

const SCHEDULE_STATUS = {
  PENDING: 'PENDING',
  ACTIVE: 'ACTIVE',
  COMPLETED: 'COMPLETED',
  CANCELLED: 'CANCELLED',
};

const STATUS_COLORS = {
  PENDING: '#FFA500',
  ACTIVE: '#4CAF50',
  COMPLETED: '#2196F3',
  CANCELLED: '#f44336',
};

export default function AdminSchedulesPage() {
  const toast = useToast();
  const [schedules, setSchedules] = useState([]);
  const [filteredSchedules, setFilteredSchedules] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedSchedule, setSelectedSchedule] = useState(null);
  const [showFormModal, setShowFormModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [searchTerm, setSearchTerm] = useState('');
  const [tourNames, setTourNames] = useState({});
  const [editingSchedule, setEditingSchedule] = useState(null);

  // Load all schedules
  useEffect(() => {
    loadSchedules();
  }, []);

  // Filter schedules when status or search changes
  useEffect(() => {
    filterSchedules();
  }, [filterStatus, searchTerm, schedules]);

  const loadSchedules = async () => {
    try {
      setLoading(true);
      console.log('📅 Loading all schedules...');
      const data = await scheduleApi.getAllSchedules();
      console.log('✅ Schedules loaded:', data);
      
      // Log structure
      if (data && data.length > 0) {
        console.log('📋 First schedule structure:', data[0]);
        console.log('📋 Schedule keys:', Object.keys(data[0]));
      }
      
      setSchedules(data || []);
      
      // Load tour names for all unique tourIds
      const tourIds = new Set();
      (data || []).forEach(s => {
        if (s.tourId) tourIds.add(s.tourId);
      });
      
      const tourNameMap = {};
      await Promise.all(
        Array.from(tourIds).map(async (tourId) => {
          try {
            const tour = await tourApi.getTourById(tourId);
            tourNameMap[tourId] = tour?.tourName || tour?.name || 'N/A';
          } catch (err) {
            console.warn('⚠️ Failed to get tour name for', tourId);
            tourNameMap[tourId] = 'N/A';
          }
        })
      );
      setTourNames(tourNameMap);
    } catch (err) {
      console.error('❌ Failed to load schedules:', err);
      toast?.error?.(err.response?.data?.message || 'Lỗi tải lịch khởi hành');
    } finally {
      setLoading(false);
    }
  };

  const filterSchedules = () => {
    let result = schedules;

    // Filter by status
    if (filterStatus !== 'ALL') {
      result = result.filter(s => s.status === filterStatus);
    }

    // Filter by search term (tour name or schedule ID)
    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase();
      result = result.filter(s => {
        const tourName = tourNames[s.tourId] || '';
        const scheduleId = s.scheduleId || '';
        return (
          tourName.toLowerCase().includes(term) ||
          scheduleId.toLowerCase().includes(term)
        );
      });
    }

    setFilteredSchedules(result);
  };

  const handleCreateNew = () => {
    setEditingSchedule(null);
    setShowFormModal(true);
  };

  const handleEdit = (schedule) => {
    setEditingSchedule(schedule);
    setShowFormModal(true);
  };

  const handleViewDetails = (schedule) => {
    setSelectedSchedule(schedule);
    setShowDetailModal(true);
  };

  const handleSaveSchedule = async (formData) => {
    try {
      console.log('💾 Saving schedule:', formData);
      
      let scheduleId;
      const { vehicles = [], hotels = [], itineraries = [], ...scheduleData } = formData;

      if (editingSchedule) {
        // Update existing schedule
        await scheduleApi.updateSchedule(editingSchedule.scheduleId, scheduleData);
        scheduleId = editingSchedule.scheduleId;
        console.log('✅ Schedule updated');
      } else {
        // Create new schedule
        const newSchedule = await scheduleApi.createSchedule(scheduleData);
        scheduleId = newSchedule.scheduleId;
        console.log('✅ Schedule created:', scheduleId);
      }

      // Add vehicles
      if (vehicles && vehicles.length > 0) {
        console.log('🚗 Adding vehicles:', vehicles.length);
        for (const vehicle of vehicles) {
          try {
            await scheduleApi.addVehicleToSchedule(scheduleId, {
              vehicleId: vehicle.vehicleId,
              vehicleType: vehicle.vehicleType,
              quantity: vehicle.quantity,
              costPerUnit: vehicle.costPerUnit,
            });
            console.log('✅ Vehicle added:', vehicle.vehicleId);
          } catch (err) {
            console.warn('⚠️ Error adding vehicle:', err);
          }
        }
      }

      // Add hotels
      if (hotels && hotels.length > 0) {
        console.log('🏨 Adding hotels:', hotels.length);
        for (const hotel of hotels) {
          try {
            await scheduleApi.addHotelToSchedule(scheduleId, {
              hotelId: hotel.hotelId,
              hotelName: hotel.hotelName,
              roomType: hotel.roomType,
              nightCount: hotel.nightCount,
              costPerNight: hotel.costPerNight,
            });
            console.log('✅ Hotel added:', hotel.hotelId);
          } catch (err) {
            console.warn('⚠️ Error adding hotel:', err);
          }
        }
      }

      // Note: Itineraries are optional and would need a separate API endpoint
      // For now, they're stored in the client form but not persisted to backend
      if (itineraries && itineraries.length > 0) {
        console.log('📍 Itineraries:', itineraries.length, '(stored locally)');
      }

      setShowFormModal(false);
      toast?.success?.(editingSchedule ? 'Cập nhật lịch thành công' : 'Tạo lịch chi tiết thành công');
      loadSchedules();
    } catch (err) {
      console.error('❌ Error saving schedule:', err);
      toast?.error?.(err.response?.data?.message || 'Lỗi lưu lịch');
    }
  };

  const handleDeleteSchedule = async (scheduleId) => {
    if (!window.confirm('Bạn chắc chắn muốn xóa lịch này?')) return;

    try {
      await scheduleApi.deleteSchedule(scheduleId);
      toast?.success?.('Xóa lịch thành công');
      loadSchedules();
    } catch (err) {
      console.error('❌ Error deleting schedule:', err);
      toast?.error?.(err.response?.data?.message || 'Lỗi xóa lịch');
    }
  };

  const handleUpdateStatus = async (scheduleId, newStatus) => {
    try {
      await scheduleApi.updateScheduleStatus(scheduleId, newStatus);
      toast?.success?.('Cập nhật trạng thái thành công');
      loadSchedules();
    } catch (err) {
      console.error('❌ Error updating status:', err);
      toast?.error?.(err.response?.data?.message || 'Lỗi cập nhật trạng thái');
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    try {
      return new Date(dateString).toLocaleDateString('vi-VN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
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
    <div className="admin-content">
        <div className="admin-header">
          <h1>📅 Quản lý Lịch Khởi Hành</h1>
          <button
            className="btn-primary"
            onClick={handleCreateNew}
            disabled={loading}
          >
            + Tạo Lịch Mới
          </button>
        </div>

        {/* Filters */}
        <div className="admin-filters">
          <div className="filter-group">
            <label>Trạng thái:</label>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="filter-select"
            >
              <option value="ALL">Tất cả</option>
              {Object.entries(SCHEDULE_STATUS).map(([key, value]) => (
                <option key={key} value={value}>
                  {value}
                </option>
              ))}
            </select>
          </div>

          <div className="filter-group">
            <input
              type="text"
              placeholder="Tìm kiếm tour hoặc mã lịch..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="filter-input"
            />
          </div>
        </div>

        {/* Schedules Table */}
        {loading ? (
          <div className="loading">Đang tải lịch...</div>
        ) : filteredSchedules.length === 0 ? (
          <div className="empty-state">
            <p>Không có lịch khởi hành nào</p>
          </div>
        ) : (
          <div className="admin-table-wrapper">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Mã Lịch</th>
                  <th>Tour</th>
                  <th>Ngày Bắt Đầu</th>
                  <th>Ngày Kết Thúc</th>
                  <th>Hướng Dẫn Viên</th>
                  <th>Khách Còn Lại</th>
                  <th>Giá</th>
                  <th>Trạng Thái</th>
                  <th>Hành Động</th>
                </tr>
              </thead>
              <tbody>
                {filteredSchedules.map((schedule) => (
                  <tr key={schedule.scheduleId}>
                    <td className="mono">{schedule.scheduleId}</td>
                    <td>{tourNames[schedule.tourId] || 'Loading...'}</td>
                    <td>{formatDate(schedule.startDate)}</td>
                    <td>{formatDate(schedule.endDate)}</td>
                    <td>{schedule.guideName || schedule.guideId || 'N/A'}</td>
                    <td className="text-center">
                      {schedule.remainingSeats || schedule.availableSeats || 0}
                    </td>
                    <td className="text-right">
                      {formatCurrency(schedule.price || schedule.tourPrice || 0)}
                    </td>
                    <td>
                      <select
                        value={schedule.status || 'PENDING'}
                        onChange={(e) =>
                          handleUpdateStatus(schedule.scheduleId, e.target.value)
                        }
                        style={{
                          padding: '6px 10px',
                          borderRadius: '4px',
                          border: 'none',
                          backgroundColor: STATUS_COLORS[schedule.status] || '#999',
                          color: 'white',
                          fontWeight: 'bold',
                          cursor: 'pointer',
                        }}
                      >
                        {Object.entries(SCHEDULE_STATUS).map(([key, value]) => (
                          <option key={key} value={value}>
                            {value}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="actions">
                      <button
                        className="btn-small btn-info"
                        onClick={() => handleViewDetails(schedule)}
                        title="Xem chi tiết"
                      >
                        👁️
                      </button>
                      <button
                        className="btn-small btn-edit"
                        onClick={() => handleEdit(schedule)}
                        title="Chỉnh sửa"
                      >
                        ✏️
                      </button>
                      <button
                        className="btn-small btn-delete"
                        onClick={() => handleDeleteSchedule(schedule.scheduleId)}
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

        {/* Modals */}
        {showFormModal && (
          <ScheduleFormModal
            schedule={editingSchedule}
            onClose={() => setShowFormModal(false)}
            onSave={handleSaveSchedule}
          />
        )}

        {showDetailModal && selectedSchedule && (
          <ScheduleDetailModal
            schedule={selectedSchedule}
            tourName={tourNames[selectedSchedule.tourId]}
            onClose={() => setShowDetailModal(false)}
          />
        )}
      </div>
    );
  }
