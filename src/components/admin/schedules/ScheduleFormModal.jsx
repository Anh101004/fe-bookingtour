import { useState, useEffect } from 'react';
import * as tourApi from '@/services/api/tourApi';
import * as userApi from '@/services/api/userApi';
import * as vehicleApi from '@/services/api/vehicleApi';
import * as hotelApi from '@/services/api/hotelApi';
import './ScheduleFormModal.css';

const SCHEDULE_STATUS = {
  PENDING: 'PENDING',
  ACTIVE: 'ACTIVE',
  COMPLETED: 'COMPLETED',
  CANCELLED: 'CANCELLED',
};

export default function ScheduleFormModal({ schedule, onClose, onSave }) {
  const [activeTab, setActiveTab] = useState('info');
  const [formData, setFormData] = useState({
    tourId: '',
    startDate: '',
    endDate: '',
    guideId: '',
    maxParticipants: '',
    price: '',
    status: 'PENDING',
  });

  const [vehicles, setVehicles] = useState([]);
  const [hotels, setHotels] = useState([]);
  const [itineraries, setItineraries] = useState([]);
  const [tours, setTours] = useState([]);
  const [guides, setGuides] = useState([]);
  const [vehiclesList, setVehiclesList] = useState([]);
  const [hotelsList, setHotelsList] = useState([]);
  const [availableRooms, setAvailableRooms] = useState({});
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  // Form for adding vehicle
  const [vehicleForm, setVehicleForm] = useState({
    vehicleId: '',
    vehicleType: '',
    quantity: '',
    costPerUnit: '',
  });

  // Form for adding hotel
  const [hotelForm, setHotelForm] = useState({
    hotelId: '',
    hotelName: '',
    roomType: '',
    nightCount: '',
    costPerNight: '',
  });

  // Form for adding itinerary
  const [itineraryForm, setItineraryForm] = useState({
    day: '',
    title: '',
    description: '',
    location: '',
  });

  const [editingVehicleIdx, setEditingVehicleIdx] = useState(null);
  const [editingHotelIdx, setEditingHotelIdx] = useState(null);
  const [editingItineraryIdx, setEditingItineraryIdx] = useState(null);

  useEffect(() => {
    loadTours();
    loadGuides();
    loadVehicles();
    loadHotels();
    if (schedule) {
      // Populate form with schedule data
      setFormData({
        tourId: schedule.tourId || '',
        startDate: schedule.startDate ? schedule.startDate.split('T')[0] : '',
        endDate: schedule.endDate ? schedule.endDate.split('T')[0] : '',
        guideId: schedule.guideId || '',
        maxParticipants: schedule.maxParticipants || '',
        price: schedule.price || schedule.tourPrice || '',
        status: schedule.status || 'PENDING',
      });
      setVehicles(schedule.vehicles || []);
      setHotels(schedule.hotels || []);
      setItineraries(schedule.itineraries || []);
    }
  }, [schedule]);

  const loadTours = async () => {
    try {
      const data = await tourApi.getAllTours();
      setTours(data || []);
    } catch (err) {
      console.error('❌ Error loading tours:', err);
    }
  };

  const loadGuides = async () => {
    try {
      const data = await userApi.getActiveGuides();
      setGuides(data || []);
    } catch (err) {
      console.error('❌ Error loading guides:', err);
    }
  };

  const loadVehicles = async () => {
    try {
      const data = await vehicleApi.getAllActive();
      setVehiclesList(data || []);
    } catch (err) {
      console.error('❌ Error loading vehicles:', err);
    }
  };

  const loadHotels = async () => {
    try {
      const data = await hotelApi.getAllActive();
      setHotelsList(data || []);
    } catch (err) {
      console.error('❌ Error loading hotels:', err);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  // Vehicle handlers
  const handleVehicleChange = (e) => {
    const { name, value } = e.target;
    if (name === 'vehicleId') {
      // Find selected vehicle and auto-populate type
      const selected = vehiclesList.find(v => v.vehicleId == value);
      setVehicleForm(prev => ({
        ...prev,
        vehicleId: value,
        vehicleType: selected?.vehicleType || '',
      }));
    } else {
      setVehicleForm(prev => ({ ...prev, [name]: value }));
    }
  };

  const addVehicle = () => {
    if (!vehicleForm.vehicleId || !vehicleForm.quantity || !vehicleForm.costPerUnit) {
      alert('Vui lòng điền đầy đủ thông tin phương tiện');
      return;
    }
    if (editingVehicleIdx !== null) {
      const updatedVehicles = [...vehicles];
      updatedVehicles[editingVehicleIdx] = vehicleForm;
      setVehicles(updatedVehicles);
      setEditingVehicleIdx(null);
    } else {
      setVehicles([...vehicles, vehicleForm]);
    }
    setVehicleForm({ vehicleId: '', vehicleType: '', quantity: '', costPerUnit: '' });
  };

  const editVehicle = (idx) => {
    setVehicleForm(vehicles[idx]);
    setEditingVehicleIdx(idx);
  };

  const deleteVehicle = (idx) => {
    setVehicles(vehicles.filter((_, i) => i !== idx));
  };

  // Hotel handlers
  const handleHotelChange = async (e) => {
    const { name, value } = e.target;
    if (name === 'hotelId') {
      // Find selected hotel and auto-populate name
      const selected = hotelsList.find(h => h.hotelId == value);
      setHotelForm(prev => ({
        ...prev,
        hotelId: value,
        hotelName: selected?.hotelName || '',
      }));
      
      // Load available rooms for this hotel
      if (value && formData.startDate && formData.endDate) {
        try {
          const rooms = await hotelApi.getAvailableRooms(value, formData.startDate, formData.endDate);
          setAvailableRooms(prev => ({
            ...prev,
            [value]: rooms || []
          }));
        } catch (err) {
          console.error('❌ Error loading available rooms:', err);
        }
      }
    } else {
      setHotelForm(prev => ({ ...prev, [name]: value }));
    }
  };

  const addHotel = () => {
    if (!hotelForm.hotelId || !hotelForm.hotelName || !hotelForm.nightCount || !hotelForm.costPerNight) {
      alert('Vui lòng điền đầy đủ thông tin khách sạn');
      return;
    }
    if (editingHotelIdx !== null) {
      const updatedHotels = [...hotels];
      updatedHotels[editingHotelIdx] = hotelForm;
      setHotels(updatedHotels);
      setEditingHotelIdx(null);
    } else {
      setHotels([...hotels, hotelForm]);
    }
    setHotelForm({ hotelId: '', hotelName: '', roomType: '', nightCount: '', costPerNight: '' });
  };

  const editHotel = (idx) => {
    setHotelForm(hotels[idx]);
    setEditingHotelIdx(idx);
  };

  const deleteHotel = (idx) => {
    setHotels(hotels.filter((_, i) => i !== idx));
  };

  // Itinerary handlers
  const handleItineraryChange = (e) => {
    const { name, value } = e.target;
    setItineraryForm(prev => ({ ...prev, [name]: value }));
  };

  const addItinerary = () => {
    if (!itineraryForm.day || !itineraryForm.title || !itineraryForm.description) {
      alert('Vui lòng điền đầy đủ thông tin lịch trình');
      return;
    }
    if (editingItineraryIdx !== null) {
      const updatedItineraries = [...itineraries];
      updatedItineraries[editingItineraryIdx] = itineraryForm;
      setItineraries(updatedItineraries);
      setEditingItineraryIdx(null);
    } else {
      setItineraries([...itineraries, itineraryForm]);
    }
    setItineraryForm({ day: '', title: '', description: '', location: '' });
  };

  const editItinerary = (idx) => {
    setItineraryForm(itineraries[idx]);
    setEditingItineraryIdx(idx);
  };

  const deleteItinerary = (idx) => {
    setItineraries(itineraries.filter((_, i) => i !== idx));
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.tourId) newErrors.tourId = 'Tour là bắt buộc';
    if (!formData.startDate) newErrors.startDate = 'Ngày bắt đầu là bắt buộc';
    if (!formData.endDate) newErrors.endDate = 'Ngày kết thúc là bắt buộc';
    if (!formData.guideId) newErrors.guideId = 'Hướng dẫn viên là bắt buộc';
    if (!formData.maxParticipants) newErrors.maxParticipants = 'Số khách là bắt buộc';
    if (!formData.price) newErrors.price = 'Giá là bắt buộc';
    
    if (formData.startDate && formData.endDate) {
      const start = new Date(formData.startDate);
      const end = new Date(formData.endDate);
      if (end <= start) {
        newErrors.endDate = 'Ngày kết thúc phải sau ngày bắt đầu';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    try {
      setLoading(true);
      const submitData = {
        tourId: formData.tourId,
        startDate: formData.startDate,
        endDate: formData.endDate,
        guideId: formData.guideId,
        maxParticipants: parseInt(formData.maxParticipants),
        price: parseFloat(formData.price),
        status: formData.status,
        vehicles: vehicles.map(v => ({
          vehicleId: v.vehicleId,
          vehicleType: v.vehicleType,
          quantity: parseInt(v.quantity),
          costPerUnit: parseFloat(v.costPerUnit),
        })),
        hotels: hotels.map(h => ({
          hotelId: h.hotelId,
          hotelName: h.hotelName,
          roomType: h.roomType,
          nightCount: parseInt(h.nightCount),
          costPerNight: parseFloat(h.costPerNight),
        })),
        itineraries: itineraries.map(it => ({
          day: parseInt(it.day),
          title: it.title,
          description: it.description,
          location: it.location,
        })),
      };

      await onSave(submitData);
      onClose();
    } catch (err) {
      console.error('❌ Error saving schedule:', err);
      setErrors({ submit: err.message || 'Lỗi lưu lịch' });
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (value) => {
    if (!value) return '0';
    return Number(value).toLocaleString('vi-VN');
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content schedule-form-large" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{schedule ? '✏️ Chỉnh Sửa Lịch Chi Tiết' : '➕ Tạo Lịch Chi Tiết'}</h2>
          <button className="close-btn" onClick={onClose}>✕</button>
        </div>

        <div className="form-tabs">
          <button
            className={`form-tab ${activeTab === 'info' ? 'active' : ''}`}
            onClick={() => setActiveTab('info')}
          >
            ℹ️ Thông Tin
          </button>
          <button
            className={`form-tab ${activeTab === 'vehicles' ? 'active' : ''}`}
            onClick={() => setActiveTab('vehicles')}
          >
            🚗 Phương Tiện ({vehicles.length})
          </button>
          <button
            className={`form-tab ${activeTab === 'hotels' ? 'active' : ''}`}
            onClick={() => setActiveTab('hotels')}
          >
            🏨 Khách Sạn ({hotels.length})
          </button>
          <button
            className={`form-tab ${activeTab === 'itinerary' ? 'active' : ''}`}
            onClick={() => setActiveTab('itinerary')}
          >
            📍 Lịch Trình ({itineraries.length})
          </button>
        </div>

        <form onSubmit={handleSubmit} className="schedule-form">
          {/* Info Tab */}
          {activeTab === 'info' && (
            <div className="form-section">
              <h3>Thông Tin Lịch Khởi Hành</h3>
              
              <div className="form-row">
                <div className="form-group">
                  <label>Tour *</label>
                  <select
                    name="tourId"
                    value={formData.tourId}
                    onChange={handleChange}
                    className={errors.tourId ? 'error' : ''}
                  >
                    <option value="">-- Chọn Tour --</option>
                    {tours.map(tour => (
                      <option key={tour.tourId} value={tour.tourId}>
                        {tour.tourName || tour.name}
                      </option>
                    ))}
                  </select>
                  {errors.tourId && <span className="error-text">{errors.tourId}</span>}
                </div>

                <div className="form-group">
                  <label>Trạng Thái *</label>
                  <select
                    name="status"
                    value={formData.status}
                    onChange={handleChange}
                  >
                    {Object.entries(SCHEDULE_STATUS).map(([key, value]) => (
                      <option key={key} value={value}>
                        {value}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Ngày Bắt Đầu *</label>
                  <input
                    type="date"
                    name="startDate"
                    value={formData.startDate}
                    onChange={handleChange}
                    className={errors.startDate ? 'error' : ''}
                  />
                  {errors.startDate && <span className="error-text">{errors.startDate}</span>}
                </div>

                <div className="form-group">
                  <label>Ngày Kết Thúc *</label>
                  <input
                    type="date"
                    name="endDate"
                    value={formData.endDate}
                    onChange={handleChange}
                    className={errors.endDate ? 'error' : ''}
                  />
                  {errors.endDate && <span className="error-text">{errors.endDate}</span>}
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Hướng Dẫn Viên *</label>
                  <select
                    name="guideId"
                    value={formData.guideId}
                    onChange={handleChange}
                    className={errors.guideId ? 'error' : ''}
                  >
                    <option value="">-- Chọn Hướng Dẫn Viên --</option>
                    {guides.map(guide => (
                      <option key={guide.userId} value={guide.userId}>
                        {guide.userName || guide.fullName || guide.name} ({guide.email})
                      </option>
                    ))}
                  </select>
                  {errors.guideId && <span className="error-text">{errors.guideId}</span>}
                </div>

                <div className="form-group">
                  <label>Số Khách *</label>
                  <input
                    type="number"
                    name="maxParticipants"
                    placeholder="0"
                    value={formData.maxParticipants}
                    onChange={handleChange}
                    min="1"
                    className={errors.maxParticipants ? 'error' : ''}
                  />
                  {errors.maxParticipants && <span className="error-text">{errors.maxParticipants}</span>}
                </div>
              </div>

              <div className="form-row">
                <div className="form-group full-width">
                  <label>Giá Tour *</label>
                  <input
                    type="number"
                    name="price"
                    placeholder="0"
                    value={formData.price}
                    onChange={handleChange}
                    min="0"
                    className={errors.price ? 'error' : ''}
                  />
                  {errors.price && <span className="error-text">{errors.price}</span>}
                </div>
              </div>
            </div>
          )}

          {/* Vehicles Tab */}
          {activeTab === 'vehicles' && (
            <div className="form-section">
              <h3>Quản Lý Phương Tiện</h3>
              
              <div className="add-section">
                <div className="form-row">
                  <div className="form-group">
                    <label>Phương Tiện *</label>
                    <select
                      name="vehicleId"
                      value={vehicleForm.vehicleId}
                      onChange={handleVehicleChange}
                    >
                      <option value="">-- Chọn Phương Tiện --</option>
                      {vehiclesList.map(vehicle => (
                        <option key={vehicle.vehicleId} value={vehicle.vehicleId}>
                          {vehicle.vehicleType || vehicle.name} - {vehicle.vehicleId}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Loại Phương Tiện</label>
                    <input
                      type="text"
                      name="vehicleType"
                      placeholder="Loại phương tiện"
                      value={vehicleForm.vehicleType}
                      onChange={handleVehicleChange}
                      readOnly
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Số Lượng *</label>
                    <input
                      type="number"
                      name="quantity"
                      placeholder="1"
                      value={vehicleForm.quantity}
                      onChange={handleVehicleChange}
                      min="1"
                    />
                  </div>
                  <div className="form-group">
                    <label>Giá/Chiếc (₫) *</label>
                    <input
                      type="number"
                      name="costPerUnit"
                      placeholder="0"
                      value={vehicleForm.costPerUnit}
                      onChange={handleVehicleChange}
                      min="0"
                    />
                  </div>
                </div>

                <button
                  type="button"
                  className="btn-add"
                  onClick={addVehicle}
                >
                  {editingVehicleIdx !== null ? '🔄 Cập Nhật' : '➕ Thêm'} Phương Tiện
                </button>
              </div>

              <div className="items-list">
                {vehicles.length === 0 ? (
                  <p className="empty">Chưa có phương tiện nào</p>
                ) : (
                  vehicles.map((vehicle, idx) => (
                    <div key={idx} className="item-card">
                      <div className="item-info">
                        <strong>{vehicle.vehicleType || vehicle.vehicleId}</strong>
                        <p>ID: {vehicle.vehicleId}</p>
                        <p>SL: {vehicle.quantity} | Giá: {formatCurrency(vehicle.costPerUnit)} ₫</p>
                        <p>Tổng: {formatCurrency(vehicle.quantity * vehicle.costPerUnit)} ₫</p>
                      </div>
                      <div className="item-actions">
                        <button
                          type="button"
                          className="btn-icon btn-edit"
                          onClick={() => editVehicle(idx)}
                          title="Chỉnh sửa"
                        >
                          ✏️
                        </button>
                        <button
                          type="button"
                          className="btn-icon btn-delete"
                          onClick={() => deleteVehicle(idx)}
                          title="Xóa"
                        >
                          🗑️
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* Hotels Tab */}
          {activeTab === 'hotels' && (
            <div className="form-section">
              <h3>Quản Lý Khách Sạn</h3>
              
              <div className="add-section">
                <div className="form-row">
                  <div className="form-group">
                    <label>Khách Sạn *</label>
                    <select
                      name="hotelId"
                      value={hotelForm.hotelId}
                      onChange={handleHotelChange}
                    >
                      <option value="">-- Chọn Khách Sạn --</option>
                      {hotelsList.map(hotel => (
                        <option key={hotel.hotelId} value={hotel.hotelId}>
                          {hotel.hotelName || hotel.name} - {hotel.hotelId}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Tên Khách Sạn</label>
                    <input
                      type="text"
                      name="hotelName"
                      placeholder="Tên khách sạn"
                      value={hotelForm.hotelName}
                      onChange={handleHotelChange}
                      readOnly
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Loại Phòng</label>
                    <input
                      type="text"
                      name="roomType"
                      placeholder="Phòng đơn, phòng đôi..."
                      value={hotelForm.roomType}
                      onChange={handleHotelChange}
                    />
                  </div>
                  <div className="form-group">
                    <label>Số Đêm *</label>
                    <input
                      type="number"
                      name="nightCount"
                      placeholder="1"
                      value={hotelForm.nightCount}
                      onChange={handleHotelChange}
                      min="1"
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group full-width">
                    <label>Giá/Đêm (₫) *</label>
                    <input
                      type="number"
                      name="costPerNight"
                      placeholder="0"
                      value={hotelForm.costPerNight}
                      onChange={handleHotelChange}
                      min="0"
                    />
                  </div>
                </div>

                <button
                  type="button"
                  className="btn-add"
                  onClick={addHotel}
                >
                  {editingHotelIdx !== null ? '🔄 Cập Nhật' : '➕ Thêm'} Khách Sạn
                </button>
              </div>

              <div className="items-list">
                {hotels.length === 0 ? (
                  <p className="empty">Chưa có khách sạn nào</p>
                ) : (
                  hotels.map((hotel, idx) => (
                    <div key={idx} className="item-card">
                      <div className="item-info">
                        <strong>{hotel.hotelName}</strong>
                        <p>ID: {hotel.hotelId} | Phòng: {hotel.roomType}</p>
                        <p>Đêm: {hotel.nightCount} | Giá/Đêm: {formatCurrency(hotel.costPerNight)} ₫</p>
                        <p>Tổng: {formatCurrency(hotel.nightCount * hotel.costPerNight)} ₫</p>
                      </div>
                      <div className="item-actions">
                        <button
                          type="button"
                          className="btn-icon btn-edit"
                          onClick={() => editHotel(idx)}
                          title="Chỉnh sửa"
                        >
                          ✏️
                        </button>
                        <button
                          type="button"
                          className="btn-icon btn-delete"
                          onClick={() => deleteHotel(idx)}
                          title="Xóa"
                        >
                          🗑️
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* Itinerary Tab */}
          {activeTab === 'itinerary' && (
            <div className="form-section">
              <h3>Quản Lý Lịch Trình Chi Tiết Từng Ngày</h3>
              
              <div className="add-section">
                <div className="form-row">
                  <div className="form-group">
                    <label>Ngày Thứ *</label>
                    <input
                      type="number"
                      name="day"
                      placeholder="1"
                      value={itineraryForm.day}
                      onChange={handleItineraryChange}
                      min="1"
                    />
                  </div>
                  <div className="form-group">
                    <label>Tiêu Đề *</label>
                    <input
                      type="text"
                      name="title"
                      placeholder="VD: Thăm phố cổ Hà Nội"
                      value={itineraryForm.title}
                      onChange={handleItineraryChange}
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group full-width">
                    <label>Địa Điểm</label>
                    <input
                      type="text"
                      name="location"
                      placeholder="Hà Nội, TP.HCM..."
                      value={itineraryForm.location}
                      onChange={handleItineraryChange}
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group full-width">
                    <label>Mô Tả Chi Tiết *</label>
                    <textarea
                      name="description"
                      placeholder="Mô tả chi tiết hoạt động ngày này..."
                      value={itineraryForm.description}
                      onChange={handleItineraryChange}
                      rows="3"
                    />
                  </div>
                </div>

                <button
                  type="button"
                  className="btn-add"
                  onClick={addItinerary}
                >
                  {editingItineraryIdx !== null ? '🔄 Cập Nhật' : '➕ Thêm'} Lịch Trình
                </button>
              </div>

              <div className="items-list">
                {itineraries.length === 0 ? (
                  <p className="empty">Chưa có lịch trình nào</p>
                ) : (
                  itineraries.map((item, idx) => (
                    <div key={idx} className="item-card">
                      <div className="item-info">
                        <strong>Ngày {item.day}: {item.title}</strong>
                        {item.location && <p>📍 {item.location}</p>}
                        <p>{item.description}</p>
                      </div>
                      <div className="item-actions">
                        <button
                          type="button"
                          className="btn-icon btn-edit"
                          onClick={() => editItinerary(idx)}
                          title="Chỉnh sửa"
                        >
                          ✏️
                        </button>
                        <button
                          type="button"
                          className="btn-icon btn-delete"
                          onClick={() => deleteItinerary(idx)}
                          title="Xóa"
                        >
                          🗑️
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {errors.submit && (
            <div className="error-message">{errors.submit}</div>
          )}

          <div className="form-actions">
            <button
              type="button"
              className="btn-secondary"
              onClick={onClose}
              disabled={loading}
            >
              Hủy
            </button>
            <button
              type="submit"
              className="btn-primary"
              disabled={loading}
            >
              {loading ? 'Đang lưu...' : 'Lưu Lịch Chi Tiết'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
