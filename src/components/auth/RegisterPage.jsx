import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import * as authService from '@/services/authService';

export default function RegisterPage({ setUser, showToast }) {
  const navigate = useNavigate();
  const [form, setForm] = useState({ fullName: '', email: '', username: '', password: '', confirmPassword: '', phone: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const set = (key) => (e) => setForm(f => ({ ...f, [key]: e.target.value }));

  const handleRegister = async () => {
    if (!form.fullName || !form.email || !form.username || !form.password) {
      setError('Vui lòng điền tất cả các trường bắt buộc');
      return;
    }

    if (form.password !== form.confirmPassword) {
      setError('Mật khẩu xác nhận không khớp');
      return;
    }

    if (form.password.length < 6) {
      setError('Mật khẩu phải có ít nhất 6 ký tự');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await authService.register({
        fullName: form.fullName,
        email: form.email,
        username: form.username,
        password: form.password,
        phone: form.phone || '',
      });

      if (response) {
        if (showToast) showToast('Đăng ký thành công! Vui lòng đăng nhập');
        navigate('/auth/login');
      }
    } catch (err) {
      setError(err.message || 'Đăng ký thất bại');
      if (showToast) showToast('❌ ' + (err.message || 'Đăng ký thất bại'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page" style={{ paddingTop: 68 }}>
      <div className="auth-left">
        <div className="auth-brand">Viet<span>Travel</span></div>
        <h2 className="auth-quote">
          Bắt đầu<br />hành trình <em>mới</em>
        </h2>
        <p className="auth-quote-sub">Tạo tài khoản để nhận ưu đãi thành viên và đặt tour nhanh chóng.</p>
      </div>
      <div className="auth-right">
        <div className="auth-box">
          <h1 className="auth-title">Tạo tài khoản</h1>
          <p className="auth-sub">Hoàn toàn miễn phí</p>

          {error && <div style={{ color: 'red', marginBottom: 16, fontSize: 13 }}>⚠️ {error}</div>}

          <div className="form-group">
            <label>Họ và tên *</label>
            <input 
              className="form-input" 
              placeholder="Nguyễn Văn A" 
              value={form.fullName} 
              onChange={set('fullName')} 
              disabled={loading}
            />
          </div>

          <div className="form-group">
            <label>Email *</label>
            <input 
              className="form-input" 
              type="email"
              placeholder="your@email.com" 
              value={form.email} 
              onChange={set('email')} 
              disabled={loading}
            />
          </div>

          <div className="form-group">
            <label>Tên đăng nhập *</label>
            <input 
              className="form-input" 
              placeholder="user_name" 
              value={form.username} 
              onChange={set('username')} 
              disabled={loading}
            />
          </div>

          <div className="form-group">
            <label>Số điện thoại</label>
            <input 
              className="form-input" 
              placeholder="0901234567" 
              value={form.phone} 
              onChange={set('phone')} 
              disabled={loading}
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Mật khẩu *</label>
              <input 
                className="form-input" 
                type="password" 
                placeholder="Tối thiểu 6 ký tự" 
                value={form.password} 
                onChange={set('password')} 
                disabled={loading}
              />
            </div>
            <div className="form-group">
              <label>Xác nhận *</label>
              <input 
                className="form-input" 
                type="password" 
                placeholder="Nhập lại" 
                value={form.confirmPassword} 
                onChange={set('confirmPassword')} 
                disabled={loading}
              />
            </div>
          </div>

          <button className="btn-auth" onClick={handleRegister} disabled={loading}>
            {loading ? 'Đang xử lý...' : 'Tạo tài khoản'}
          </button>

          <div className="auth-switch">
            Đã có tài khoản? <a onClick={() => navigate('/auth/login')}>Đăng nhập</a>
          </div>
        </div>
      </div>
    </div>
  );
}
