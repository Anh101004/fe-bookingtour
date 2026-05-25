import { useState } from 'react';
import './GuideFormModal.css';

export default function GuideFormModal({ mode, guide, onSubmit, onClose }) {
  const [formData, setFormData] = useState({
    fullName: guide?.fullName || '',
    email: guide?.email || '',
    phone: guide?.phone || '',
    languages: guide?.languages || '',
    yearsExperience: guide?.yearsExperience || 0,
    specializations: guide?.specializations || '',
    bio: guide?.bio || '',
    avatarFile: null,
  });

  const [previewUrl, setPreviewUrl] = useState(guide?.avatarUrl || null);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.fullName.trim()) newErrors.fullName = 'Tên không được trống';
    if (!formData.email.trim()) newErrors.email = 'Email không được trống';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) newErrors.email = 'Email không hợp lệ';
    if (!formData.phone.trim()) newErrors.phone = 'SĐT không được trống';
    if (formData.yearsExperience < 0) newErrors.yearsExperience = 'Năm kinh nghiệm không hợp lệ';
    
    return newErrors;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: null }));
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setFormData(prev => ({ ...prev, avatarFile: file }));
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviewUrl(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    const newErrors = validateForm();
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    try {
      setLoading(true);
      await onSubmit(formData);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="guide-form-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{mode === 'create' ? '➕ Thêm Hướng Dẫn Viên' : '✏️ Sửa Hướng Dẫn Viên'}</h2>
          <button className="close-btn" onClick={onClose}>✕</button>
        </div>

        <form onSubmit={handleSubmit} className="guide-form">
          {/* Avatar */}
          <div className="form-group avatar-group">
            <label>Avatar</label>
            <div className="avatar-preview">
              {previewUrl ? (
                <img src={previewUrl} alt="Preview" />
              ) : (
                <div className="placeholder">📷</div>
              )}
            </div>
            <input
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="file-input"
            />
          </div>

          {/* Grid 2 columns */}
          <div className="form-grid">
            <div className="form-group">
              <label>Tên *</label>
              <input
                type="text"
                name="fullName"
                value={formData.fullName}
                onChange={handleChange}
                placeholder="Nhập tên hướng dẫn viên"
                className={errors.fullName ? 'error' : ''}
              />
              {errors.fullName && <span className="error-msg">{errors.fullName}</span>}
            </div>

            <div className="form-group">
              <label>Email *</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="Nhập email"
                className={errors.email ? 'error' : ''}
              />
              {errors.email && <span className="error-msg">{errors.email}</span>}
            </div>

            <div className="form-group">
              <label>SĐT *</label>
              <input
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                placeholder="Nhập số điện thoại"
                className={errors.phone ? 'error' : ''}
              />
              {errors.phone && <span className="error-msg">{errors.phone}</span>}
            </div>

            <div className="form-group">
              <label>Năm Kinh Nghiệm</label>
              <input
                type="number"
                name="yearsExperience"
                value={formData.yearsExperience}
                onChange={handleChange}
                min="0"
                className={errors.yearsExperience ? 'error' : ''}
              />
              {errors.yearsExperience && <span className="error-msg">{errors.yearsExperience}</span>}
            </div>

            <div className="form-group">
              <label>Ngôn Ngữ</label>
              <input
                type="text"
                name="languages"
                value={formData.languages}
                onChange={handleChange}
                placeholder="Ví dụ: Tiếng Việt, Tiếng Anh"
              />
            </div>

            <div className="form-group">
              <label>Chuyên Môn</label>
              <input
                type="text"
                name="specializations"
                value={formData.specializations}
                onChange={handleChange}
                placeholder="Ví dụ: Du lịch mạo hiểm, Văn hóa"
              />
            </div>
          </div>

          {/* Full width */}
          <div className="form-group">
            <label>Tiểu Sử</label>
            <textarea
              name="bio"
              value={formData.bio}
              onChange={handleChange}
              placeholder="Nhập tiểu sử hướng dẫn viên"
              rows="4"
            />
          </div>

          {/* Actions */}
          <div className="form-actions">
            <button type="button" className="btn-cancel" onClick={onClose}>
              Hủy
            </button>
            <button type="submit" className="btn-submit" disabled={loading}>
              {loading ? '⏳ Đang lưu...' : '💾 Lưu'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
