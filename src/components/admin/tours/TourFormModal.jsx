import { useState, useEffect } from 'react';
import * as tourApi from '@/services/api/tourApi';
import * as tourTypeApi from '@/services/api/tourTypeApi';
import './TourFormModal.css';

export default function TourFormModal({ tour = null, onClose, onSave }) {
  const [formData, setFormData] = useState({
    title: '',
    slug: '',
    destination: '',
    description: '',
    durationDays: '',
    nightCount: '',
    pricePerAdult: '',
    pricePerChild: '',
    tourTypeId: '',
  });

  const [image, setImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [tourTypes, setTourTypes] = useState([]);

  useEffect(() => {
    // Load tour types on mount
    const loadTourTypes = async () => {
      try {
        const types = await tourTypeApi.getAllTourTypes();
        setTourTypes(types || []);
      } catch (err) {
        console.error('Failed to load tour types:', err);
      }
    };
    loadTourTypes();
  }, []);

  useEffect(() => {
    if (tour) {
      setFormData({
        title: tour.title || tour.tourName || tour.tourTitle || tour.name || '',
        slug: tour.slug || '',
        destination: tour.destination || '',
        description: tour.description || '',
        durationDays: tour.durationDays || '',
        nightCount: tour.nightCount || '',
        pricePerAdult: tour.pricePerAdult || '',
        pricePerChild: tour.pricePerChild || '',
        tourTypeId: tour.tourTypeId || tour.tourType?.typeId || '',
      });
      if (tour.imageUrl || tour.featuredImage) {
        setImagePreview(tour.imageUrl || tour.featuredImage);
      }
    }
  }, [tour]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name.includes('Days') || name.includes('Night') || name.includes('Price')
        ? Number(value) || ''
        : value,
    }));
    setError(null);
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImage(file);
      const reader = new FileReader();
      reader.onload = (event) => {
        setImagePreview(event.target.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const validateForm = () => {
    if (!formData.title.trim()) return 'Tên tour là bắt buộc';
    if (!formData.slug.trim()) return 'Slug là bắt buộc';
    if (!formData.destination.trim()) return 'Địa điểm là bắt buộc';
    if (!formData.description.trim()) return 'Mô tả là bắt buộc';
    if (!formData.tourTypeId) return 'Loại tour là bắt buộc';
    if (!formData.durationDays || formData.durationDays <= 0)
      return 'Ngày du lịch phải > 0';
    if (!formData.nightCount || formData.nightCount < 0)
      return 'Đêm lưu trú không hợp lệ';
    if (!formData.pricePerAdult || formData.pricePerAdult < 0)
      return 'Giá người lớn không hợp lệ';
    if (!formData.pricePerChild || formData.pricePerChild < 0)
      return 'Giá trẻ em không hợp lệ';
    if (!tour && !image) return 'Vui lòng chọn ảnh tour';
    return null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationError = validateForm();
    if (validationError) {
      setError(validationError);
      return;
    }

    setLoading(true);
    try {
      if (tour) {
        // Update
        const tourId = tour.id || tour.tourId;
        await tourApi.updateTour(tourId, formData, image);
        onSave(`Tour "${formData.title}" đã cập nhật!`);
      } else {
        // Create
        await tourApi.createTour(formData, image);
        onSave(`Tour "${formData.title}" đã tạo thành công!`);
      }
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Lỗi khi lưu tour');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{tour ? '✏️ Chỉnh sửa Tour' : '➕ Tạo Tour Mới'}</h2>
          <button className="btn-close" onClick={onClose}>✕</button>
        </div>

        <form onSubmit={handleSubmit} className="tour-form">
          {error && <div className="error-message">{error}</div>}

          <div className="form-grid">
            {/* Title */}
            <div className="form-group full">
              <label>Tên Tour *</label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleInputChange}
                placeholder="VD: Hà Nội - Hạ Long - Ninh Bình 4N3Đ"
              />
            </div>

            {/* Slug */}
            <div className="form-group">
              <label>Slug *</label>
              <input
                type="text"
                name="slug"
                value={formData.slug}
                onChange={handleInputChange}
                placeholder="VD: ha-noi-ha-long-ninh-binh"
              />
            </div>

            {/* Destination */}
            <div className="form-group">
              <label>Địa điểm *</label>
              <input
                type="text"
                name="destination"
                value={formData.destination}
                onChange={handleInputChange}
                placeholder="VD: Hạ Long, Ninh Bình"
              />
            </div>

            {/* Tour Type */}
            <div className="form-group">
              <label>Loại Tour *</label>
              <select
                name="tourTypeId"
                value={formData.tourTypeId}
                onChange={handleInputChange}
              >
                <option value="">-- Chọn loại tour --</option>
                {tourTypes.map(t => (
                  <option key={t.typeId} value={t.typeId}>
                    {t.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Duration Days */}
            <div className="form-group">
              <label>Ngày du lịch *</label>
              <input
                type="number"
                name="durationDays"
                value={formData.durationDays}
                onChange={handleInputChange}
                min="1"
              />
            </div>

            {/* Nights */}
            <div className="form-group">
              <label>Đêm lưu trú *</label>
              <input
                type="number"
                name="nightCount"
                value={formData.nightCount}
                onChange={handleInputChange}
                min="0"
              />
            </div>

            {/* Price Adult */}
            <div className="form-group">
              <label>Giá người lớn (VND) *</label>
              <input
                type="number"
                name="pricePerAdult"
                value={formData.pricePerAdult}
                onChange={handleInputChange}
                min="0"
                placeholder="VD: 4500000"
              />
            </div>

            {/* Price Child */}
            <div className="form-group">
              <label>Giá trẻ em (VND) *</label>
              <input
                type="number"
                name="pricePerChild"
                value={formData.pricePerChild}
                onChange={handleInputChange}
                min="0"
                placeholder="VD: 3200000"
              />
            </div>

            {/* Description */}
            <div className="form-group full">
              <label>Mô tả *</label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                rows="4"
                placeholder="Mô tả chi tiết về tour..."
              />
            </div>

            {/* Image */}
            <div className="form-group full">
              <label>Ảnh Tour {!tour && '*'}</label>
              <div className="image-input-wrapper">
                {imagePreview && (
                  <div className="image-preview">
                    <img src={imagePreview} alt="Preview" />
                  </div>
                )}
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="file-input"
                />
              </div>
            </div>
          </div>

          <div className="modal-footer">
            <button
              type="button"
              className="btn btn-cancel"
              onClick={onClose}
              disabled={loading}
            >
              Hủy
            </button>
            <button
              type="submit"
              className="btn btn-save"
              disabled={loading}
            >
              {loading ? 'Đang lưu...' : tour ? 'Cập nhật' : 'Tạo mới'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
