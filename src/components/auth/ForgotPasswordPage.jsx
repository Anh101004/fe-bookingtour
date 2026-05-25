import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import * as authService from '@/services/authService';

export default function ForgotPasswordPage({ showToast }) {
  const navigate = useNavigate();
  const [step, setStep] = useState(1); // 1: email, 2: OTP, 3: new password
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleRequestOtp = async () => {
    if (!email) {
      setError('Vui lòng nhập email');
      return;
    }

    setLoading(true);
    setError('');

    try {
      await authService.forgotPassword(email);
      setStep(2);
      if (showToast) showToast('✓ Mã OTP đã gửi tới email của bạn');
    } catch (err) {
      setError(err.message);
      if (showToast) showToast('❌ ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = () => {
    if (!otp) {
      setError('Vui lòng nhập mã OTP');
      return;
    }

    if (otp.length < 6) {
      setError('Mã OTP phải có ít nhất 6 ký tự');
      return;
    }

    setError('');
    setStep(3);
    if (showToast) showToast('✓ Xác minh OTP thành công');
  };

  const handleResetPassword = async () => {
    if (!newPassword || !confirmPassword) {
      setError('Vui lòng điền tất cả các trường');
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('Mật khẩu xác nhận không khớp');
      return;
    }

    if (newPassword.length < 6) {
      setError('Mật khẩu phải có ít nhất 6 ký tự');
      return;
    }

    setLoading(true);
    setError('');

    try {
      await authService.resetPassword({
        email,
        otp,
        newPassword,
        confirmPassword,
      });
      if (showToast) showToast('✓ Đặt lại mật khẩu thành công! Vui lòng đăng nhập');
      navigate('/auth/login');
    } catch (err) {
      setError(err.message);
      if (showToast) showToast('❌ ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page" style={{ paddingTop: 68 }}>
      <div className="auth-left">
        <div className="auth-brand">Viet<span>Travel</span></div>
        <h2 className="auth-quote">
          Quên mật khẩu?<br />Không vấn đề gì<br /><em>Chúng tôi sẽ giúp</em>
        </h2>
        <p className="auth-quote-sub">Chúng tôi sẽ gửi mã OTP tới email của bạn để xác minh danh tính.</p>
      </div>
      <div className="auth-right">
        <div className="auth-box">
          <h1 className="auth-title">Đặt lại mật khẩu</h1>
          {step === 1 && <p className="auth-sub">Bước 1: Nhập email của bạn</p>}
          {step === 2 && <p className="auth-sub">Bước 2: Nhập mã OTP</p>}
          {step === 3 && <p className="auth-sub">Bước 3: Đặt mật khẩu mới</p>}

          {error && <div style={{ color: 'red', marginBottom: 16, fontSize: 13 }}>⚠️ {error}</div>}

          {step === 1 && (
            <>
              <div className="form-group">
                <label>Email *</label>
                <input
                  className="form-input"
                  type="email"
                  placeholder="your@email.com"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  disabled={loading}
                />
              </div>
              <button className="btn-auth" onClick={handleRequestOtp} disabled={loading}>
                {loading ? 'Đang xử lý...' : 'Gửi mã OTP'}
              </button>
            </>
          )}

          {step === 2 && (
            <>
              <div className="form-group">
                <label>Email</label>
                <input
                  className="form-input"
                  type="email"
                  value={email}
                  disabled
                  style={{ background: '#f0f0f0', cursor: 'not-allowed' }}
                />
              </div>

              <div className="form-group">
                <label>Mã OTP *</label>
                <input
                  className="form-input"
                  placeholder="000000"
                  value={otp}
                  onChange={e => setOtp(e.target.value)}
                  disabled={loading}
                  autoFocus
                />
              </div>

              <button className="btn-auth" onClick={handleVerifyOtp} disabled={loading}>
                {loading ? 'Đang xử lý...' : 'Xác nhận OTP'}
              </button>

              <div style={{ marginTop: 12, textAlign: 'center' }}>
                <button 
                  onClick={() => { setStep(1); setError(''); }} 
                  style={{ background: 'none', border: 'none', color: 'var(--teal)', cursor: 'pointer', fontSize: 13, fontWeight: 500 }}
                >
                  ← Quay lại
                </button>
              </div>
            </>
          )}

          {step === 3 && (
            <>
              <div className="form-group">
                <label>Email</label>
                <input
                  className="form-input"
                  type="email"
                  value={email}
                  disabled
                  style={{ background: '#f0f0f0', cursor: 'not-allowed' }}
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Mật khẩu mới *</label>
                  <input
                    className="form-input"
                    type="password"
                    placeholder="••••••"
                    value={newPassword}
                    onChange={e => setNewPassword(e.target.value)}
                    disabled={loading}
                    autoFocus
                  />
                </div>
                <div className="form-group">
                  <label>Xác nhận *</label>
                  <input
                    className="form-input"
                    type="password"
                    placeholder="••••••"
                    value={confirmPassword}
                    onChange={e => setConfirmPassword(e.target.value)}
                    disabled={loading}
                  />
                </div>
              </div>

              <button className="btn-auth" onClick={handleResetPassword} disabled={loading}>
                {loading ? 'Đang xử lý...' : 'Đặt lại mật khẩu'}
              </button>

              <div style={{ marginTop: 12, textAlign: 'center' }}>
                <button 
                  onClick={() => { setStep(2); setError(''); }} 
                  style={{ background: 'none', border: 'none', color: 'var(--teal)', cursor: 'pointer', fontSize: 13, fontWeight: 500 }}
                >
                  ← Quay lại
                </button>
              </div>
            </>
          )}

          <div className="auth-switch">
            <a onClick={() => navigate('/auth/login')}>← Quay lại đăng nhập</a>
          </div>
        </div>
      </div>
    </div>
  );
}
