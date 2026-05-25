import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { Footer } from '@/components/common/Navbar';
import * as userService from '@/services/userService';

// ── Shared page header (same pattern as FavoritesPage) ────────
function PageHeader({ title, subtitle, onBack, action }) {
  return (
    <div style={{
      background: 'white',
      borderBottom: '1px solid var(--border)',
      paddingTop: 28,
      paddingBottom: 20,
    }}>
      <div className="container">
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
          <button
            onClick={onBack}
            title="Quay lại"
            style={{
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              width: 36, height: 36, borderRadius: '50%',
              background: 'var(--cream)', border: '1.5px solid var(--border)',
              cursor: 'pointer', fontSize: 16, color: 'var(--text-mid)',
              flexShrink: 0, transition: 'var(--transition)',
            }}
            onMouseEnter={e => {
              e.currentTarget.style.borderColor = 'var(--teal)';
              e.currentTarget.style.color = 'var(--teal)';
              e.currentTarget.style.background = 'rgba(14,124,110,0.06)';
            }}
            onMouseLeave={e => {
              e.currentTarget.style.borderColor = 'var(--border)';
              e.currentTarget.style.color = 'var(--text-mid)';
              e.currentTarget.style.background = 'var(--cream)';
            }}
          >
            ←
          </button>
          <div style={{ flex: 1 }}>
            <h1 style={{
              fontFamily: 'var(--font-display)', fontSize: 26, fontWeight: 700,
              color: 'var(--text-dark)', margin: 0, lineHeight: 1.2,
            }}>
              {title}
            </h1>
            {subtitle && (
              <p style={{ fontSize: 13, color: 'var(--text-light)', marginTop: 3 }}>{subtitle}</p>
            )}
          </div>
          {action}
        </div>
      </div>
    </div>
  );
}

export default function ProfileInfoPage({ user, setUser, showToast }) {
  const navigate = useNavigate();
  const isAdmin = useSelector(state => state.auth?.user?.role === 'ADMIN');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [editMode, setEditMode] = useState(false);
  const [formData, setFormData] = useState({
    fullName: user?.fullName || '',
    email: user?.email || '',
    phone: user?.phone || '',
  });

  useEffect(() => {
    if (!user) { navigate('/auth/login'); return; }
    setFormData({ fullName: user?.fullName || '', email: user?.email || '', phone: user?.phone || '' });
  }, [user]);

  const handleUploadAvatar = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setLoading(true);
    try {
      const updatedUser = await userService.uploadAvatar(file);
      setUser(updatedUser);
      if (showToast) showToast('✓ Cập nhật ảnh đại diện thành công');
    } catch (err) {
      if (showToast) showToast('❌ ' + err.message);
    } finally { setLoading(false); }
  };

  const handleUpdateProfile = async () => {
    if (!formData.fullName || !formData.phone) { setError('Vui lòng điền tất cả các trường'); return; }
    setLoading(true); setError('');
    try {
      const updatedUser = await userService.updateMyProfile({ fullName: formData.fullName, phone: formData.phone });
      setUser(updatedUser);
      setEditMode(false);
      if (showToast) showToast('✓ Cập nhật thông tin thành công');
    } catch (err) {
      setError(err.message);
      if (showToast) showToast('❌ ' + err.message);
    } finally { setLoading(false); }
  };

  if (!user) return null;

  return (
    <div style={{ background: 'var(--cream)', minHeight: '100vh' }}>
      <PageHeader
        title="Thông tin cá nhân"
        subtitle="Quản lý thông tin hồ sơ của bạn"
        onBack={() => navigate('/home')}
      />

      <div className="container" style={{ paddingTop: 40, paddingBottom: 80 }}>
        <div style={{ maxWidth: 680, margin: '0 auto' }}>

          {/* Avatar card */}
          <div style={{
            background: 'white', borderRadius: 'var(--radius)',
            boxShadow: 'var(--shadow-sm)', padding: '32px',
            marginBottom: 24, display: 'flex', alignItems: 'center', gap: 28,
          }}>
            <div style={{ position: 'relative', flexShrink: 0 }}>
              <div style={{
                width: 100, height: 100, borderRadius: '50%',
                background: 'linear-gradient(135deg, var(--teal) 0%, var(--teal-light) 100%)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 42, color: 'white', overflow: 'hidden',
                border: '3px solid white', boxShadow: '0 4px 16px rgba(14,124,110,0.25)',
              }}>
                {user?.avatarUrl
                  ? <img src={user.avatarUrl} alt="avatar" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  : '👤'}
              </div>
              <label style={{ position: 'absolute', bottom: 0, right: 0, cursor: 'pointer' }}>
                <input type="file" accept="image/*" onChange={handleUploadAvatar} style={{ display: 'none' }} disabled={loading} />
                <div style={{
                  width: 32, height: 32, borderRadius: '50%',
                  background: 'var(--navy)', display: 'flex',
                  alignItems: 'center', justifyContent: 'center',
                  color: 'white', fontSize: 15, border: '2px solid white',
                  transition: 'var(--transition)',
                }}>
                  📷
                </div>
              </label>
            </div>
            <div>
              <h2 style={{ fontSize: 20, fontWeight: 700, color: 'var(--navy)', marginBottom: 4 }}>
                {user?.fullName || 'Người dùng'}
              </h2>
              <p style={{ fontSize: 14, color: 'var(--text-light)', marginBottom: 6 }}>{user?.email}</p>
              <p style={{ fontSize: 12, color: 'var(--text-light)' }}>
                Tham gia: {user?.createdAt ? new Date(user.createdAt).toLocaleDateString('vi-VN') : 'N/A'}
              </p>
              {isAdmin && (
                <button
                  onClick={() => navigate('/admin/dashboard')}
                  style={{
                    marginTop: 10, padding: '7px 14px',
                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    color: 'white', border: 'none', borderRadius: 7,
                    cursor: 'pointer', fontSize: 12, fontWeight: 600,
                    fontFamily: 'var(--font-body)',
                  }}
                >
                  🏢 Trang quản trị
                </button>
              )}
            </div>
          </div>

          {/* Info card */}
          <div style={{
            background: 'white', borderRadius: 'var(--radius)',
            boxShadow: 'var(--shadow-sm)', padding: '32px',
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
              <h3 style={{ fontSize: 16, fontWeight: 700, color: 'var(--navy)' }}>Thông tin chi tiết</h3>
              {!editMode && (
                <button
                  onClick={() => setEditMode(true)}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 6,
                    background: 'rgba(14,124,110,0.08)', color: 'var(--teal)',
                    border: '1px solid rgba(14,124,110,0.2)', borderRadius: 8,
                    padding: '7px 16px', fontSize: 13, fontWeight: 600,
                    cursor: 'pointer', fontFamily: 'var(--font-body)',
                    transition: 'var(--transition)',
                  }}
                  onMouseEnter={e => e.currentTarget.style.background = 'rgba(14,124,110,0.14)'}
                  onMouseLeave={e => e.currentTarget.style.background = 'rgba(14,124,110,0.08)'}
                >
                  ✏️ Chỉnh sửa
                </button>
              )}
            </div>

            {error && (
              <div style={{
                background: '#fff0f0', border: '1px solid #ffd0d0',
                borderRadius: 8, padding: '10px 14px',
                fontSize: 13, color: '#c0392b', marginBottom: 20,
              }}>
                ⚠️ {error}
              </div>
            )}

            {editMode ? (
              <>
                <div className="form-group">
                  <label>Họ và tên</label>
                  <input className="form-input" value={formData.fullName}
                    onChange={e => setFormData({ ...formData, fullName: e.target.value })} disabled={loading} />
                </div>
                <div className="form-group">
                  <label>Email <span style={{ color: 'var(--text-light)', fontWeight: 400 }}>(không thể thay đổi)</span></label>
                  <input className="form-input" value={formData.email} disabled
                    style={{ background: '#f5f5f5', cursor: 'not-allowed', color: 'var(--text-light)' }} />
                </div>
                <div className="form-group">
                  <label>Số điện thoại</label>
                  <input className="form-input" value={formData.phone}
                    onChange={e => setFormData({ ...formData, phone: e.target.value })} disabled={loading} />
                </div>
                <div style={{ display: 'flex', gap: 12, marginTop: 8 }}>
                  <button className="btn-auth" onClick={handleUpdateProfile} disabled={loading} style={{ flex: 1 }}>
                    {loading ? '⏳ Đang lưu...' : '✓ Lưu thay đổi'}
                  </button>
                  <button className="btn-auth" onClick={() => { setEditMode(false); setError(''); }}
                    disabled={loading}
                    style={{ flex: 1, background: 'white', color: 'var(--text-mid)', border: '1.5px solid var(--border)' }}>
                    Hủy
                  </button>
                </div>
              </>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
                {[
                  { label: 'Họ và tên', value: user?.fullName, icon: '👤' },
                  { label: 'Email', value: user?.email, icon: '✉️' },
                  { label: 'Số điện thoại', value: user?.phone || 'Chưa cập nhật', icon: '📱' },
                ].map((item, i, arr) => (
                  <div key={item.label} style={{
                    display: 'flex', alignItems: 'center', gap: 16,
                    padding: '16px 0',
                    borderBottom: i < arr.length - 1 ? '1px solid var(--border)' : 'none',
                  }}>
                    <div style={{
                      width: 40, height: 40, borderRadius: 10,
                      background: 'rgba(14,124,110,0.08)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: 18, flexShrink: 0,
                    }}>
                      {item.icon}
                    </div>
                    <div>
                      <p style={{ fontSize: 11, color: 'var(--text-light)', fontWeight: 600,
                        textTransform: 'uppercase', letterSpacing: '0.8px', marginBottom: 3 }}>
                        {item.label}
                      </p>
                      <p style={{ fontSize: 15, fontWeight: 500, color: 'var(--text-dark)' }}>
                        {item.value}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}
