import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Footer } from '@/components/common/Navbar';

export default function ContactPage() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: ''
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    // TODO: Integrate with API
    console.log('Form submitted:', formData);
    // Contact submitted successfully - toast will be handled by parent component
    setFormData({ name: '', email: '', phone: '', subject: '', message: '' });
  };

  return (
    <div className="page">
      {/* HERO */}
      <section className="hero" style={{padding: '48px 0'}}>
        <div className="hero-deco" /><div className="hero-deco2" />
        <div className="container">
          <div className="hero-content" style={{textAlign: 'center'}}>
            <div className="hero-tag" style={{fontSize: '12px', marginBottom: '8px'}}>✦ Hãy liên lạc với chúng tôi</div>
            <h1 className="hero-title" style={{fontSize: '40px', marginBottom: '12px', lineHeight: '1.2'}}>Chúng tôi luôn <em>sẵn sàng</em><br />giúp bạn</h1>
            <p className="hero-desc" style={{fontSize: '14px', maxWidth: '600px', margin: '0 auto'}}>Có câu hỏi hoặc cần tư vấn? Đội ngũ của chúng tôi ở đây để hỗ trợ bạn 24/7.</p>
          </div>
        </div>
      </section>

      {/* CONTACT INFO */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <div>
              <div className="section-tag">Liên hệ trực tiếp</div>
              <h2 className="section-title">Các cách để <em>kết nối</em></h2>
            </div>
          </div>

          <div style={{display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 32, marginBottom: 64}}>
            {[
              {
                icon: '📞',
                title: 'Gọi cho chúng tôi',
                primary: '+84 (0) 1900 1234',
                secondary: 'Thứ 2 - Thứ 6: 8:00 - 18:00',
                tertiary: 'Thứ 7, CN: 9:00 - 17:00'
              },
              {
                icon: '✉️',
                title: 'Gửi email',
                primary: 'info@viettravel.vn',
                secondary: 'support@viettravel.vn',
                tertiary: 'Phản hồi trong 24 giờ'
              },
              {
                icon: '📍',
                title: 'Thăm showroom',
                primary: '123 Đường Nguyễn Huệ',
                secondary: 'Quận 1, TP.HCM',
                tertiary: 'Hoặc liên hệ để hẹn giờ'
              }
            ].map((contact, i) => (
              <div key={i} style={{padding: '32px', background: 'white', borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.08)'}}>
                <div style={{fontSize: 48, marginBottom: 16}}>{contact.icon}</div>
                <div style={{fontSize: 18, fontWeight: 700, color: 'var(--text-dark)', marginBottom: 16}}>{contact.title}</div>
                <div style={{fontSize: 16, color: 'var(--teal)', fontWeight: 600, marginBottom: 8}}>{contact.primary}</div>
                <div style={{fontSize: 14, color: 'var(--text-mid)', marginBottom: 4}}>{contact.secondary}</div>
                <div style={{fontSize: 13, color: 'var(--text-light)'}}>{contact.tertiary}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CONTACT FORM */}
      <section className="section section-alt">
        <div className="container">
          <div className="section-header">
            <div>
              <div className="section-tag">Gửi tin nhắn</div>
              <h2 className="section-title">Hãy để lại <em>thông tin</em></h2>
            </div>
          </div>

          <div style={{maxWidth: 600, margin: '0 auto', background: 'white', padding: '40px', borderRadius: '12px', boxShadow: '0 2px 12px rgba(0,0,0,0.08)'}}>
            <form onSubmit={handleSubmit}>
              <div style={{marginBottom: 24}}>
                <label style={{display: 'block', fontSize: 14, fontWeight: 600, color: 'var(--text-dark)', marginBottom: 8}}>
                  Họ và tên *
                </label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Nhập tên của bạn"
                  required
                  style={{width: '100%', padding: '12px 16px', border: '1.5px solid var(--border)', borderRadius: 8, fontSize: 14, fontFamily: 'var(--font-body)', boxSizing: 'border-box', transition: 'var(--transition)', outline: 'none'}}
                  onFocus={e => e.target.style.borderColor = 'var(--teal)'}
                  onBlur={e => e.target.style.borderColor = 'var(--border)'}
                />
              </div>

              <div style={{marginBottom: 24}}>
                <label style={{display: 'block', fontSize: 14, fontWeight: 600, color: 'var(--text-dark)', marginBottom: 8}}>
                  Email *
                </label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="Nhập email của bạn"
                  required
                  style={{width: '100%', padding: '12px 16px', border: '1.5px solid var(--border)', borderRadius: 8, fontSize: 14, fontFamily: 'var(--font-body)', boxSizing: 'border-box', transition: 'var(--transition)', outline: 'none'}}
                  onFocus={e => e.target.style.borderColor = 'var(--teal)'}
                  onBlur={e => e.target.style.borderColor = 'var(--border)'}
                />
              </div>

              <div style={{marginBottom: 24}}>
                <label style={{display: 'block', fontSize: 14, fontWeight: 600, color: 'var(--text-dark)', marginBottom: 8}}>
                  Số điện thoại
                </label>
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="Nhập số điện thoại"
                  style={{width: '100%', padding: '12px 16px', border: '1.5px solid var(--border)', borderRadius: 8, fontSize: 14, fontFamily: 'var(--font-body)', boxSizing: 'border-box', transition: 'var(--transition)', outline: 'none'}}
                  onFocus={e => e.target.style.borderColor = 'var(--teal)'}
                  onBlur={e => e.target.style.borderColor = 'var(--border)'}
                />
              </div>

              <div style={{marginBottom: 24}}>
                <label style={{display: 'block', fontSize: 14, fontWeight: 600, color: 'var(--text-dark)', marginBottom: 8}}>
                  Chủ đề *
                </label>
                <select
                  name="subject"
                  value={formData.subject}
                  onChange={handleChange}
                  required
                  style={{width: '100%', padding: '12px 16px', border: '1.5px solid var(--border)', borderRadius: 8, fontSize: 14, fontFamily: 'var(--font-body)', boxSizing: 'border-box', transition: 'var(--transition)', outline: 'none', background: 'white', cursor: 'pointer'}}
                >
                  <option value="">Chọn chủ đề</option>
                  <option value="booking">Đặt tour</option>
                  <option value="question">Hỏi đáp</option>
                  <option value="complaint">Phàn nàn / Góp ý</option>
                  <option value="partnership">Hợp tác kinh doanh</option>
                  <option value="other">Khác</option>
                </select>
              </div>

              <div style={{marginBottom: 24}}>
                <label style={{display: 'block', fontSize: 14, fontWeight: 600, color: 'var(--text-dark)', marginBottom: 8}}>
                  Nội dung *
                </label>
                <textarea
                  name="message"
                  value={formData.message}
                  onChange={handleChange}
                  placeholder="Nhập nội dung tin nhắn của bạn"
                  required
                  rows={6}
                  style={{width: '100%', padding: '12px 16px', border: '1.5px solid var(--border)', borderRadius: 8, fontSize: 14, fontFamily: 'var(--font-body)', boxSizing: 'border-box', transition: 'var(--transition)', outline: 'none', resize: 'vertical'}}
                  onFocus={e => e.target.style.borderColor = 'var(--teal)'}
                  onBlur={e => e.target.style.borderColor = 'var(--border)'}
                />
              </div>

              <button
                type="submit"
                style={{width: '100%', padding: '14px 24px', background: 'var(--teal)', color: 'white', border: 'none', borderRadius: 8, fontSize: 16, fontWeight: 600, cursor: 'pointer', transition: 'var(--transition)'}}
                onMouseEnter={e => e.target.style.opacity = '0.9'}
                onMouseLeave={e => e.target.style.opacity = '1'}
              >
                Gửi tin nhắn
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <div>
              <div className="section-tag">Câu hỏi thường gặp</div>
              <h2 className="section-title">Những <em>câu hỏi</em> phổ biến</h2>
            </div>
          </div>

          <div style={{maxWidth: 700, margin: '0 auto'}}>
            {[
              {
                q: 'Tôi có thể đặt tour bao lâu trước?',
                a: 'Bạn có thể đặt tour từ 1 tuần đến 3 tháng trước ngày khởi hành. Các tour đặc biệt có thể yêu cầu thời gian dài hơn.'
              },
              {
                q: 'Chính sách hoàn tiền là gì?',
                a: 'Hoàn tiền 100% nếu hủy 30 ngày trước. 70% nếu hủy 15-30 ngày trước. 30% nếu hủy 7-15 ngày trước. Không hoàn tiền nếu hủy dưới 7 ngày.'
              },
              {
                q: 'Tour có bao gồm bảo hiểm du lịch?',
                a: 'Có, tất cả tour đều bao gồm bảo hiểm du lịch toàn trình. Bạn cũng có thể mua bảo hiểm thêm nếu cần.'
              },
              {
                q: 'Tôi có thể tùy chỉnh tour không?',
                a: 'Có, chúng tôi có thể tùy chỉnh hầu hết các tour theo nhu cầu của bạn. Liên hệ đội ngũ của chúng tôi để thảo luận chi tiết.'
              },
              {
                q: 'Thanh toán như thế nào?',
                a: 'Bạn đặt cọc 30-50%, thanh toán còn lại trước 15 ngày khởi hành. Chúng tôi chấp nhận chuyển khoản, thẻ tín dụng, và các phương thức thanh toán khác.'
              }
            ].map((item, i) => (
              <div key={i} style={{marginBottom: 24, padding: '20px', background: 'white', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.06)'}}>
                <div style={{fontSize: 16, fontWeight: 700, color: 'var(--text-dark)', marginBottom: 12}}>❓ {item.q}</div>
                <div style={{fontSize: 14, color: 'var(--text-mid)', lineHeight: '1.6'}}>{item.a}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SOCIAL */}
      <section className="section section-alt">
        <div className="container">
          <div style={{textAlign: 'center', paddingBottom: 40}}>
            <div className="section-tag">Kết nối với chúng tôi</div>
            <h2 className="section-title">Theo dõi trên <em>mạng xã hội</em></h2>
          </div>

          <div style={{display: 'flex', gap: 24, justifyContent: 'center', flexWrap: 'wrap'}}>
            {[
              { icon: 'f', name: 'Facebook', url: '#' },
              { icon: 'in', name: 'Instagram', url: '#' },
              { icon: 'tw', name: 'Twitter', url: '#' },
              { icon: 'yt', name: 'YouTube', url: '#' },
              { icon: 'tik', name: 'TikTok', url: '#' }
            ].map((social, i) => (
              <a
                key={i}
                href={social.url}
                style={{
                  width: 56,
                  height: 56,
                  borderRadius: '50%',
                  background: 'linear-gradient(135deg, var(--teal) 0%, #0E7C6E 100%)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 24,
                  color: 'white',
                  textDecoration: 'none',
                  transition: 'var(--transition)',
                  cursor: 'pointer'
                }}
                onMouseEnter={e => e.target.style.transform = 'translateY(-4px)'}
                onMouseLeave={e => e.target.style.transform = 'translateY(0)'}
                title={social.name}
              >
                {social.icon === 'f' && '📘'}
                {social.icon === 'in' && '📷'}
                {social.icon === 'tw' && '𝕏'}
                {social.icon === 'yt' && '📺'}
                {social.icon === 'tik' && '🎵'}
              </a>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
