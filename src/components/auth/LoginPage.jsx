import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { setUser as setUserAction } from '@/store/slices/authSlice';
import * as authService from '@/services/authService';

export default function LoginPage({ setUser, showToast }) {
  const navigate = useNavigate();
  const reduxDispatch = useDispatch();
  const [username, setUsername] = useState('');
  const [pw, setPw] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async () => {
    if (!username || !pw) {
      setError('Vui lòng nhập tên đăng nhập và mật khẩu');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await authService.login({ username, password: pw });
      if (response.user) {
        setUser(response.user);
        reduxDispatch(setUserAction(response.user));
        if (showToast) showToast('Đăng nhập thành công!');
        navigate('/home');
      }
    } catch (err) {
      setError(err.message || 'Đăng nhập thất bại');
      if (showToast) showToast('❌ ' + (err.message || 'Đăng nhập thất bại'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page" style={{ paddingTop: 68 }}>
      <div className="auth-left">
        <div className="auth-brand">Viet<span>Travel</span></div>
        <h2 className="auth-quote">
          Mỗi chuyến đi<br />là một <em>kỷ niệm</em><br />đáng nhớ
        </h2>
        <p className="auth-quote-sub">Đăng nhập để quản lý booking và khám phá ưu đãi độc quyền.</p>
      </div>
      <div className="auth-right">
        <div className="auth-box">
          <h1 className="auth-title">Chào mừng trở lại</h1>
          <p className="auth-sub">Đăng nhập để tiếp tục hành trình</p>

          {error && <div style={{ color: 'red', marginBottom: 16, fontSize: 13 }}>⚠️ {error}</div>}

          <div className="form-group">
            <label>Tên đăng nhập</label>
            <input 
              className="form-input" 
              type="text" 
              placeholder="Nhập tên đăng nhập" 
              value={username} 
              onChange={e => setUsername(e.target.value)} 
              disabled={loading}
            />
          </div>

          <div className="form-group">
            <label>Mật khẩu</label>
            <input 
              className="form-input" 
              type="password" 
              placeholder="••••••••" 
              value={pw} 
              onChange={e => setPw(e.target.value)} 
              onKeyDown={e => e.key === 'Enter' && !loading && handleLogin()} 
              disabled={loading}
            />
          </div>

          <div className="forgot" onClick={() => navigate('/auth/forgot')}>Quên mật khẩu?</div>

          <button className="btn-auth" onClick={handleLogin} disabled={loading}>
            {loading ? 'Đang xử lý...' : 'Đăng nhập'}
          </button>

          <div className="auth-divider">hoặc</div>
          <div style={{ display: 'flex', gap: 12 }}>
            <button className="social-btn" style={{ flex: 1 }} disabled={loading}>Google</button>
            <button className="social-btn" style={{ flex: 1 }} disabled={loading}>Facebook</button>
          </div>

          <div className="auth-switch">
            Chưa có tài khoản? <a onClick={() => navigate('/auth/register')}>Đăng ký ngay</a>
          </div>
        </div>
      </div>
    </div>
  );
}
