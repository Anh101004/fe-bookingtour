import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Footer } from '@/components/common/Navbar';
import * as authService from '@/services/authService';

function PasswordInput({ value, show, onToggle, onChange, placeholder, disabled }) {
  return (
    <div style={{ position:'relative' }}>
      <input className="form-input" type={show?'text':'password'} placeholder={placeholder}
        value={value} onChange={onChange} disabled={disabled} style={{ paddingRight:44 }} />
      <button type="button" onClick={onToggle}
        style={{ position:'absolute',right:12,top:'50%',transform:'translateY(-50%)',background:'none',border:'none',cursor:'pointer',fontSize:16,color:'var(--text-light)',padding:0,lineHeight:1 }}>
        {show ? '🙈' : '👁️'}
      </button>
    </div>
  );
}

function getStrength(p) {
  if (!p) return null;
  let s = 0;
  if (p.length >= 8) s++;
  if (/[A-Z]/.test(p)) s++;
  if (/[0-9]/.test(p)) s++;
  if (/[^A-Za-z0-9]/.test(p)) s++;
  if (s <= 1) return { label:'Yếu', color:'#EF4444', width:'25%' };
  if (s === 2) return { label:'Trung bình', color:'#F59E0B', width:'50%' };
  if (s === 3) return { label:'Khá mạnh', color:'#3B82F6', width:'75%' };
  return { label:'Mạnh', color:'#10B981', width:'100%' };
}

export default function ChangePasswordPage({ user, setUser, showToast }) {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [show, setShow] = useState({ old:false, nw:false, cf:false });
  const [form, setForm] = useState({ oldPassword:'', newPassword:'', confirmPassword:'' });

  const set = k => e => setForm(f => ({ ...f, [k]: e.target.value }));
  const tog = k => () => setShow(s => ({ ...s, [k]: !s[k] }));

  const handleSubmit = async () => {
    setError('');
    if (!form.oldPassword || !form.newPassword || !form.confirmPassword) { setError('Vui lòng điền tất cả các trường'); return; }
    if (form.newPassword !== form.confirmPassword) { setError('Mật khẩu xác nhận không khớp'); return; }
    if (form.newPassword.length < 6) { setError('Mật khẩu mới phải có ít nhất 6 ký tự'); return; }
    setLoading(true);
    try {
      await authService.changePassword({ oldPassword:form.oldPassword, newPassword:form.newPassword, confirmPassword:form.confirmPassword });
      setSuccess(true);
      if (showToast) showToast('✓ Đổi mật khẩu thành công');
      setTimeout(() => { setUser(null); navigate('/auth/login'); }, 2000);
    } catch (err) {
      setError(err.message);
      if (showToast) showToast('❌ ' + err.message);
    } finally { setLoading(false); }
  };

  if (!user) { navigate('/auth/login'); return null; }

  const strength = getStrength(form.newPassword);
  const match = form.confirmPassword && form.newPassword === form.confirmPassword;
  const mismatch = form.confirmPassword && form.newPassword !== form.confirmPassword;

  return (
    <div style={{ background:'var(--cream)', minHeight:'100vh' }}>

      {/* Header */}
      <div style={{ background:'white', borderBottom:'1px solid var(--border)', paddingTop:28, paddingBottom:20 }}>
        <div className="container">
          <div style={{ display:'flex', alignItems:'center', gap:16 }}>
            <button onClick={() => navigate('/home')} title="Quay lại"
              style={{ display:'flex',alignItems:'center',justifyContent:'center',width:36,height:36,borderRadius:'50%',background:'var(--cream)',border:'1.5px solid var(--border)',cursor:'pointer',fontSize:16,color:'var(--text-mid)',flexShrink:0,transition:'var(--transition)' }}
              onMouseEnter={e=>{ e.currentTarget.style.borderColor='var(--teal)';e.currentTarget.style.color='var(--teal)';e.currentTarget.style.background='rgba(14,124,110,0.06)'; }}
              onMouseLeave={e=>{ e.currentTarget.style.borderColor='var(--border)';e.currentTarget.style.color='var(--text-mid)';e.currentTarget.style.background='var(--cream)'; }}
            >←</button>
            <h1 style={{ fontFamily:'var(--font-display)', fontSize:24, fontWeight:700, color:'var(--text-dark)', margin:0 }}>Đổi mật khẩu</h1>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="container" style={{ paddingTop:40, paddingBottom:80 }}>
        <div style={{ maxWidth:480, margin:'0 auto' }}>
          {success ? (
            <div style={{ background:'white', borderRadius:'var(--radius)', padding:48, boxShadow:'var(--shadow-sm)', textAlign:'center' }}>
              <div style={{ fontSize:60, marginBottom:16 }}>✅</div>
              <h2 style={{ fontSize:20, fontWeight:700, color:'var(--navy)', marginBottom:8 }}>Đổi mật khẩu thành công</h2>
              <p style={{ color:'var(--text-light)', fontSize:14 }}>Đang chuyển hướng đến trang đăng nhập...</p>
            </div>
          ) : (
            <div style={{ background:'white', borderRadius:'var(--radius)', padding:32, boxShadow:'var(--shadow-sm)' }}>
              <div style={{ display:'flex',alignItems:'center',gap:14,marginBottom:28,paddingBottom:20,borderBottom:'1px solid var(--border)' }}>
                <div style={{ width:48,height:48,borderRadius:14,background:'rgba(14,124,110,0.1)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:24 }}>🔐</div>
                <div>
                  <div style={{ fontSize:16, fontWeight:700, color:'var(--navy)' }}>Thay đổi mật khẩu</div>
                  <div style={{ fontSize:12, color:'var(--text-light)', marginTop:2 }}>Mật khẩu mới phải có ít nhất 6 ký tự</div>
                </div>
              </div>

              {error && <div style={{ color:'#EF4444',marginBottom:20,fontSize:13,padding:'10px 14px',background:'rgba(239,68,68,0.06)',borderRadius:8 }}>⚠️ {error}</div>}

              <div className="form-group">
                <label>Mật khẩu hiện tại *</label>
                <PasswordInput value={form.oldPassword} show={show.old} onToggle={tog('old')} onChange={set('oldPassword')} placeholder="Nhập mật khẩu hiện tại" disabled={loading} />
              </div>

              <div className="form-group">
                <label>Mật khẩu mới *</label>
                <PasswordInput value={form.newPassword} show={show.nw} onToggle={tog('nw')} onChange={set('newPassword')} placeholder="Nhập mật khẩu mới" disabled={loading} />
                {strength && (
                  <div style={{ marginTop:8 }}>
                    <div style={{ height:4, background:'var(--border)', borderRadius:2, overflow:'hidden' }}>
                      <div style={{ height:'100%', width:strength.width, background:strength.color, borderRadius:2, transition:'width 0.3s ease' }} />
                    </div>
                    <div style={{ fontSize:11, color:strength.color, marginTop:4, fontWeight:600 }}>{strength.label}</div>
                  </div>
                )}
              </div>

              <div className="form-group">
                <label>Xác nhận mật khẩu mới *</label>
                <PasswordInput value={form.confirmPassword} show={show.cf} onToggle={tog('cf')} onChange={set('confirmPassword')} placeholder="Nhập lại mật khẩu mới" disabled={loading} />
                {mismatch && <div style={{ fontSize:11, color:'#EF4444', marginTop:4 }}>⚠️ Mật khẩu không khớp</div>}
                {match    && <div style={{ fontSize:11, color:'#10B981', marginTop:4 }}>✓ Mật khẩu khớp</div>}
              </div>

              <div style={{ background:'rgba(14,124,110,0.05)',border:'1px solid rgba(14,124,110,0.15)',borderRadius:8,padding:'12px 14px',marginBottom:20,fontSize:12,color:'var(--text-mid)',lineHeight:1.7 }}>
                💡 <strong>Gợi ý:</strong> Kết hợp chữ hoa, chữ thường, số và ký tự đặc biệt để tăng độ bảo mật
              </div>

              <button className="btn-auth" onClick={handleSubmit} disabled={loading} style={{ marginTop:0 }}>
                {loading ? '⏳ Đang xử lý...' : '🔐 Đổi mật khẩu'}
              </button>
            </div>
          )}
        </div>
      </div>
      <Footer />
    </div>
  );
}
