import { useNavigate } from 'react-router-dom';
import { Footer } from '@/components/common/Navbar';

export default function AboutPage({ setSelectedTour }) {
  const navigate = useNavigate();
  return (
    <div className="page">
      {/* HERO */}
      <section className="hero" style={{padding: '20px 0'}}>
        <div className="hero-deco" /><div className="hero-deco2" />
        <div className="container">
          <div className="hero-content" style={{textAlign: 'center'}}>
            <div className="hero-tag" style={{fontSize: '12px', marginBottom: '6px'}}>✦ Câu chuyện của chúng tôi</div>
            <h1 className="hero-title" style={{fontSize: '40px', marginBottom: '8px', lineHeight: '1.2'}}>Hơn 15 năm <em>tạo nên</em><br />những kỷ niệm đẹp</h1>
            <p className="hero-desc" style={{fontSize: '14px', maxWidth: '600px', margin: '0 auto'}}>VietTravel là niềm tin của hơn 12,000 khách hàng. Chúng tôi cam kết mang lại những trải nghiệm du lịch tuyệt vời và không quên.</p>
          </div>
        </div>
      </section>

      {/* ABOUT CONTENT */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <div>
              <div className="section-tag">Về chúng tôi</div>
              <h2 className="section-title">Tầm nhìn <em>và sứ mệnh</em></h2>
            </div>
          </div>

          <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 32, alignItems: 'center', marginBottom: 40}}>
            <div>
              <div style={{fontSize: 18, fontWeight: 700, color: 'var(--text-dark)', marginBottom: 12}}>
                🎯 Tầm nhìn
              </div>
              <p style={{fontSize: 14, lineHeight: 1.6, color: 'var(--text-mid)', marginBottom: 12}}>
                Trở thành công ty du lịch hàng đầu trong khu vực Đông Nam Á, cung cấp những dịch vụ du lịch chất lượng cao với giá cả cạnh tranh và có trách nhiệm với môi trường.
              </p>
              <p style={{fontSize: 14, lineHeight: 1.6, color: 'var(--text-mid)'}}>
                Chúng tôi tin rằng mỗi chuyến du lịch là một cơ hội để tìm hiểu văn hóa, giao lưu con người và tạo dựng những kỷ niệm vĩnh viễn.
              </p>
            </div>
            <div style={{background: 'linear-gradient(135deg, var(--teal) 0%, #0E7C6E 100%)', borderRadius: 16, padding: 24, color: 'white'}}>
              <div style={{fontSize: 40, marginBottom: 12}}>✈️</div>
              <div style={{fontSize: 13, lineHeight: 1.6, opacity: 0.95}}>
                "Hành trình tuyệt vời bắt đầu từ việc lựa chọn đúng đồng hành. Hãy để chúng tôi làm điều đó cho bạn."
              </div>
            </div>
          </div>

          <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 32, alignItems: 'center', marginBottom: 40}}>
            <div style={{background: 'linear-gradient(135deg, #0B1C3D 0%, var(--teal) 100%)', borderRadius: 16, padding: 24, color: 'white', order: 2}}>
              <div style={{fontSize: 40, marginBottom: 12}}>🌍</div>
              <div style={{fontSize: 14, lineHeight: 1.8, opacity: 0.95}}>
                "Chúng tôi phục vụ không chỉ vì công việc, mà vì đam mê với du lịch và những nụ cười của khách hàng."
              </div>
            </div>
            <div style={{order: 1}}>
              <div style={{fontSize: 18, fontWeight: 700, color: 'var(--text-dark)', marginBottom: 12}}>
                🎪 Sứ mệnh
              </div>
              <p style={{fontSize: 14, lineHeight: 1.6, color: 'var(--text-mid)', marginBottom: 12}}>
                Cung cấp những gói tour đa dạng, chất lượng cao với giá tốt nhất cho khách hàng. Đội ngũ hướng dẫn viên chuyên nghiệp, am hiểu địa phương sẽ mang lại trải nghiệm tốt nhất.
              </p>
              <p style={{fontSize: 14, lineHeight: 1.6, color: 'var(--text-mid)'}}>
                Chúng tôi cam kết bảo vệ môi trường, hỗ trợ cộng đồng địa phương và phát triển du lịch bền vững.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* STATS */}
      <section className="section section-alt">
        <div className="container">
          <div style={{display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 24, marginBottom: 32}}>
            {[
              { num: '15+', label: 'Năm kinh nghiệm', icon: '📅' },
              { num: '12K+', label: 'Khách hàng hài lòng', icon: '😊' },
              { num: '500+', label: 'Tour đã tổ chức', icon: '🎫' },
              { num: '4.9★', label: 'Đánh giá trung bình', icon: '⭐' }
            ].map((item, i) => (
              <div key={i} style={{textAlign: 'center'}}>
                <div style={{fontSize: 40, marginBottom: 8}}>{item.icon}</div>
                <div style={{fontSize: 22, fontWeight: 700, color: 'var(--teal)', marginBottom: 4}}>{item.num}</div>
                <div style={{fontSize: 12, color: 'var(--text-mid)'}}>{item.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* VALUES */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <div>
              <div className="section-tag">Giá trị cốt lõi</div>
              <h2 className="section-title">Những điều chúng tôi <em>cam kết</em></h2>
            </div>
          </div>

          <div style={{display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 20}}>
            {[
              {
                icon: '💎',
                title: 'Chất lượng vàng',
                desc: 'Chúng tôi đối tác với các khách sạn 3-5 sao, nhà hàng chất lượng cao và các điểm tham quan nổi tiếng nhất.'
              },
              {
                icon: '🤝',
                title: 'Lòng trung thực',
                desc: 'Giá cả rõ ràng, không phí ẩn, chính sách hoàn tiền minh bạch. Khách hàng luôn được ưu tiên hàng đầu.'
              },
              {
                icon: '🌱',
                title: 'Bền vững',
                desc: 'Du lịch trách nhiệm, bảo vệ môi trường, hỗ trợ cộng đồng địa phương phát triển bền vững.'
              },
              {
                icon: '👨‍💼',
                title: 'Chuyên nghiệp',
                desc: 'Đội ngũ HDV được đào tạo bài bản, am hiểu về lịch sử, văn hóa, địa lý và ngoại ngữ.'
              },
              {
                icon: '🎯',
                title: 'Tận tâm',
                desc: 'Chúng tôi lắng nghe ý kiến, tùy chỉnh tour theo nhu cầu của bạn, đảm bảo trải nghiệm tốt nhất.'
              },
              {
                icon: '🛡️',
                title: 'An toàn',
                desc: 'Bảo hiểm du lịch toàn trình, hỗ trợ 24/7, xử lý sự cố nhanh chóng và chuyên nghiệp.'
              }
            ].map((v, i) => (
              <div key={i} className="feature-card">
                <div className="feature-icon">{v.icon}</div>
                <div className="feature-title">{v.title}</div>
                <div className="feature-desc">{v.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* TEAM */}
      <section className="section section-alt">
        <div className="container">
          <div className="section-header">
            <div>
              <div className="section-tag">Đội ngũ của chúng tôi</div>
              <h2 className="section-title">Những người <em>tâm huyết</em></h2>
            </div>
          </div>

          <div style={{display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 20}}>
            {[
              { name: 'Nguyễn Văn A', role: 'CEO & Founder', emoji: '👔' },
              { name: 'Trần Thị B', role: 'Director Operations', emoji: '💼' },
              { name: 'Phạm Minh C', role: 'Head of Guides', emoji: '🧭' },
              { name: 'Hoàng Thu D', role: 'Customer Care Manager', emoji: '💬' }
            ].map((member, i) => (
              <div key={i} style={{textAlign: 'center', padding: '16px', background: 'white', borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.08)'}}>
                <div style={{fontSize: 48, marginBottom: 8}}>{member.emoji}</div>
                <div style={{fontSize: 14, fontWeight: 700, color: 'var(--text-dark)', marginBottom: 4}}>{member.name}</div>
                <div style={{fontSize: 12, color: 'var(--teal)', fontWeight: 600}}>{member.role}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="section">
        <div className="container">
          <div style={{background: 'linear-gradient(135deg, var(--teal) 0%, #0B1C3D 100%)', borderRadius: 16, padding: 40, textAlign: 'center', color: 'white'}}>
            <h2 style={{fontSize: 28, fontWeight: 700, marginBottom: 12}}>Sẵn sàng bắt đầu hành trình?</h2>
            <p style={{fontSize: 14, marginBottom: 20, opacity: 0.9, maxWidth: 500, margin: '0 auto 20px'}}>
              Chúng tôi đang chờ để giúp bạn tạo ra những kỷ niệm tuyệt vời cùng gia đình và bạn bè.
            </p>
            <div style={{display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap'}}>
              <button className="btn-hero" onClick={() => navigate('/tours')} style={{background: 'white', color: 'var(--teal)', padding: '10px 20px', fontSize: '14px'}}>
                Khám phá tour
              </button>
              <button className="btn-hero-outline" onClick={() => navigate('/contact')} style={{padding: '10px 20px', fontSize: '14px'}}>
                Liên hệ với chúng tôi
              </button>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
