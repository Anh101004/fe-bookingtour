import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Footer } from '@/components/common/Navbar';
import * as bookingApi from '@/services/api/bookingApi';
import * as paymentApi from '@/services/api/paymentApi';
import * as scheduleApi from '@/services/api/scheduleApi';
import { fmt } from '@/utils/formatting';

// ── Design tokens ─────────────────────────────────────────────
const STATUS = {
  PENDING:   { label:'Chờ xác nhận', bg:'#FFF7ED', text:'#C2410C', border:'#FED7AA', dot:'#F97316', accent:'#F97316' },
  CONFIRMED: { label:'Đã xác nhận',  bg:'#F0FDF4', text:'#15803D', border:'#BBF7D0', dot:'#22C55E', accent:'#22C55E' },
  COMPLETED: { label:'Hoàn thành',   bg:'#F0FDFA', text:'#0F766E', border:'#99F6E4', dot:'#14B8A6', accent:'#14B8A6' },
  CANCELLED: { label:'Đã hủy',       bg:'#FFF1F2', text:'#BE123C', border:'#FECDD3', dot:'#F43F5E', accent:'#F43F5E' },
};
const PAYMENT = {
  UNPAID:   { label:'Chưa thanh toán', bg:'#FFF1F2', text:'#BE123C', border:'#FECDD3' },
  PENDING:  { label:'Đang xử lý',      bg:'#FFFBEB', text:'#B45309', border:'#FDE68A' },
  PAID:     { label:'Đã thanh toán',   bg:'#F0FDF4', text:'#15803D', border:'#BBF7D0' },
  FULLY_PAID:{ label:'Đã thanh toán',  bg:'#F0FDF4', text:'#15803D', border:'#BBF7D0' },
  DEPOSITED:{ label:'Đã đặt cọc',      bg:'#EFF6FF', text:'#1D4ED8', border:'#BFDBFE' },
  REFUNDED: { label:'Đã hoàn tiền',    bg:'#F5F3FF', text:'#6D28D9', border:'#DDD6FE' },
};

const STATUS_FILTERS = [
  { value:'ALL',       label:'Tất cả' },
  { value:'PENDING',   label:'Chờ xác nhận' },
  { value:'CONFIRMED', label:'Đã xác nhận' },
  { value:'COMPLETED', label:'Hoàn thành' },
  { value:'CANCELLED', label:'Đã hủy' },
];

function StatusBadge({ status, map }) {
  const cfg = map[status] || { label: status, bg:'#F3F4F6', text:'#6B7280', border:'#E5E7EB' };
  return (
    <span style={{
      display:'inline-flex', alignItems:'center', gap:5,
      background: cfg.bg, color: cfg.text,
      border: `1px solid ${cfg.border}`,
      fontSize:11, fontWeight:700,
      padding:'3px 10px', borderRadius:20,
      letterSpacing:'0.3px',
    }}>
      {cfg.dot && <span style={{ width:6, height:6, borderRadius:'50%', background:cfg.dot, flexShrink:0 }} />}
      {cfg.label}
    </span>
  );
}

// ── Booking Detail Modal ──────────────────────────────────────
function BookingModal({ booking, summary, onClose }) {
  const navigate = useNavigate();
  const [scheduleDetail, setScheduleDetail] = useState(null);
  const [loadingSched, setLoadingSched] = useState(false);

  useEffect(() => {
    if (!booking?.scheduleId) return;
    setLoadingSched(true);
    scheduleApi.getById(booking.scheduleId)
      .then(s => setScheduleDetail(s))
      .catch(() => setScheduleDetail(null))
      .finally(() => setLoadingSched(false));
  }, [booking?.scheduleId]);

  if (!booking) return null;

  const st = STATUS[booking.status] || STATUS.PENDING;
  const isPaid = booking.paymentStatus === 'PAID' || booking.paymentStatus === 'FULLY_PAID'
    || (summary && summary.paidAmount > 0 && summary.remainingAmount <= 0);

  const infoRows = [
    { icon:'🎫', label:'Mã đơn',     value: booking.bookingCode, mono:true },
    { icon:'🗺️', label:'Tour',       value: scheduleDetail?.tourTitle || booking.tourTitle || '—' },
    { icon:'📅', label:'Khởi hành',  value: scheduleDetail?.departureDate ? new Date(scheduleDetail.departureDate).toLocaleDateString('vi-VN') : '—' },
    { icon:'🏁', label:'Kết thúc',   value: scheduleDetail?.returnDate ? new Date(scheduleDetail.returnDate).toLocaleDateString('vi-VN') : '—' },
    { icon:'👥', label:'Hành khách', value: `${booking.numAdults} người lớn${booking.numChildren>0?` + ${booking.numChildren} trẻ em`:''}` },
    { icon:'👤', label:'Liên hệ',    value: `${booking.customerName} · ${booking.customerPhone}` },
    { icon:'✉️', label:'Email',      value: booking.customerEmail },
  ];

  return (
    <div style={{ position:'fixed',inset:0,background:'rgba(11,28,61,0.55)',backdropFilter:'blur(4px)',display:'flex',alignItems:'center',justifyContent:'center',zIndex:2000,padding:20 }}
      onClick={onClose}>
      <div style={{ background:'white',borderRadius:20,maxWidth:500,width:'100%',maxHeight:'92vh',overflow:'auto',boxShadow:'0 24px 80px rgba(11,28,61,0.25)',animation:'modalIn 0.2s ease' }}
        onClick={e=>e.stopPropagation()}>

        {/* Modal header — gradient */}
        <div style={{ background:`linear-gradient(135deg, ${st.accent}18 0%, ${st.accent}08 100%)`, borderBottom:`1px solid ${st.border}`, padding:'24px 28px 20px', borderRadius:'20px 20px 0 0' }}>
          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start' }}>
            <div>
              <div style={{ fontSize:11,fontWeight:700,color:st.text,textTransform:'uppercase',letterSpacing:1.5,marginBottom:6 }}>Chi tiết đơn đặt</div>
              <div style={{ fontFamily:'monospace',fontSize:20,fontWeight:800,color:'var(--navy)',letterSpacing:1 }}>{booking.bookingCode}</div>
            </div>
            <button onClick={onClose} style={{ width:32,height:32,borderRadius:'50%',background:'rgba(11,28,61,0.08)',border:'none',cursor:'pointer',fontSize:16,color:'var(--text-mid)',display:'flex',alignItems:'center',justifyContent:'center',transition:'var(--transition)' }}
              onMouseEnter={e=>e.currentTarget.style.background='rgba(11,28,61,0.14)'}
              onMouseLeave={e=>e.currentTarget.style.background='rgba(11,28,61,0.08)'}
            >✕</button>
          </div>
          {/* Status badges */}
          <div style={{ display:'flex', gap:8, marginTop:14, flexWrap:'wrap' }}>
            <StatusBadge status={booking.status} map={STATUS} />
            <StatusBadge status={booking.paymentStatus} map={PAYMENT} />
          </div>
        </div>

        {/* Payment summary bar */}
        {summary && (
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr 1fr', gap:0, borderBottom:'1px solid var(--border)' }}>
            {[
              { label:'Tổng tiền', value: fmt(summary.totalAmount?.toString()||'0'), color:'var(--navy)' },
              { label:'Đã thanh toán', value: fmt(summary.paidAmount?.toString()||'0'), color:'#15803D' },
              { label:'Còn lại', value: fmt((summary.remainingAmount||0).toString()), color: summary.remainingAmount>0?'#C2410C':'#15803D' },
            ].map((item,i) => (
              <div key={item.label} style={{ padding:'14px 20px', textAlign:'center', borderRight: i<2?'1px solid var(--border)':'none', background: i===2&&summary.remainingAmount>0?'#FFF7ED':'white' }}>
                <div style={{ fontSize:10,color:'var(--text-light)',fontWeight:600,textTransform:'uppercase',letterSpacing:0.8,marginBottom:4 }}>{item.label}</div>
                <div style={{ fontSize:15,fontWeight:800,color:item.color }}>{item.value}</div>
              </div>
            ))}
          </div>
        )}

        {/* Info rows */}
        <div style={{ padding:'8px 28px 4px' }}>
          {loadingSched ? (
            <div style={{ padding:'24px 0',textAlign:'center',color:'var(--text-light)',fontSize:13 }}>⏳ Đang tải...</div>
          ) : infoRows.map((r,i) => (
            <div key={r.label} style={{ display:'flex',alignItems:'center',gap:12,padding:'12px 0',borderBottom:i<infoRows.length-1?'1px solid rgba(11,28,61,0.05)':'none' }}>
              <div style={{ width:32,height:32,borderRadius:8,background:'rgba(14,124,110,0.07)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:15,flexShrink:0 }}>{r.icon}</div>
              <div style={{ flex:1, minWidth:0 }}>
                <div style={{ fontSize:10,color:'var(--text-light)',fontWeight:600,textTransform:'uppercase',letterSpacing:0.8,marginBottom:2 }}>{r.label}</div>
                <div style={{ fontSize:13,fontWeight:600,color:'var(--text-dark)',fontFamily:r.mono?'monospace':'inherit',wordBreak:'break-all' }}>{r.value}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Actions */}
        <div style={{ padding:'16px 28px 24px', display:'flex', gap:10 }}>
          <button onClick={onClose}
            style={{ flex:1,padding:'12px',background:'white',color:'var(--text-mid)',border:'1.5px solid var(--border)',borderRadius:10,cursor:'pointer',fontSize:13,fontWeight:600,fontFamily:'var(--font-body)',transition:'var(--transition)' }}
            onMouseEnter={e=>e.currentTarget.style.borderColor='var(--teal)'}
            onMouseLeave={e=>e.currentTarget.style.borderColor='var(--border)'}
          >Đóng</button>
          {!isPaid && booking.status !== 'CANCELLED' && (
            <button onClick={()=>{ onClose(); navigate(`/payment/${booking.bookingId}`); }}
              style={{ flex:1,padding:'12px',background:'linear-gradient(135deg,var(--teal) 0%,var(--teal-light) 100%)',color:'white',border:'none',borderRadius:10,cursor:'pointer',fontSize:13,fontWeight:700,fontFamily:'var(--font-body)',boxShadow:'0 4px 14px rgba(14,124,110,0.35)' }}>
              💳 Thanh toán ngay
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

// ── Main Page ─────────────────────────────────────────────────
export default function BookingsPage({ user, showToast }) {
  const navigate = useNavigate();
  const [bookings, setBookings] = useState([]);
  const [paymentSummaries, setPaymentSummaries] = useState({});
  const [loading, setLoading] = useState(true);
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [filterStatus, setFilterStatus] = useState('ALL');

  useEffect(() => {
    if (!user) { navigate('/auth/login'); return; }
    loadBookings();
  }, [user]);

  const loadBookings = async () => {
    try {
      setLoading(true);
      const myBookings = await bookingApi.getMyBookings();
      setBookings(myBookings || []);
      const summaries = {};
      await Promise.all((myBookings || []).map(async b => {
        try { summaries[b.bookingId] = await paymentApi.getPaymentSummary(b.bookingId); }
        catch { summaries[b.bookingId] = null; }
      }));
      setPaymentSummaries(summaries);
    } catch (err) {
      console.error(err);
      setBookings([]);
    } finally { setLoading(false); }
  };

  if (!user) return null;

  const filtered = filterStatus === 'ALL' ? bookings : bookings.filter(b => b.status === filterStatus);

  return (
    <div style={{ background:'var(--cream)', minHeight:'100vh' }}>

      {/* ── Header ── */}
      <div style={{ background:'white', borderBottom:'1px solid var(--border)', paddingTop:28, paddingBottom:0 }}>
        <div className="container">
          <div style={{ display:'flex', alignItems:'center', gap:16, marginBottom:20, flexWrap:'wrap' }}>
            {/* Back */}
            <button onClick={() => navigate('/home')} title="Quay lại"
              style={{ display:'flex',alignItems:'center',justifyContent:'center',width:36,height:36,borderRadius:'50%',background:'var(--cream)',border:'1.5px solid var(--border)',cursor:'pointer',fontSize:16,color:'var(--text-mid)',flexShrink:0,transition:'var(--transition)' }}
              onMouseEnter={e=>{ e.currentTarget.style.borderColor='var(--teal)';e.currentTarget.style.color='var(--teal)';e.currentTarget.style.background='rgba(14,124,110,0.06)'; }}
              onMouseLeave={e=>{ e.currentTarget.style.borderColor='var(--border)';e.currentTarget.style.color='var(--text-mid)';e.currentTarget.style.background='var(--cream)'; }}
            >←</button>
            <div style={{ flex:1 }}>
              <div style={{ display:'flex', alignItems:'baseline', gap:10 }}>
                <h1 style={{ fontFamily:'var(--font-display)', fontSize:24, fontWeight:700, color:'var(--text-dark)', margin:0 }}>Đặt tour của tôi</h1>
                {!loading && (
                  <span style={{ fontSize:13, color:'var(--text-light)' }}>{bookings.length} đơn</span>
                )}
              </div>
            </div>
            <button onClick={() => navigate('/tours')}
              style={{ display:'flex',alignItems:'center',gap:7,background:'linear-gradient(135deg,var(--teal) 0%,var(--teal-light) 100%)',color:'white',border:'none',borderRadius:9,padding:'9px 20px',fontSize:13,fontWeight:600,cursor:'pointer',boxShadow:'0 3px 12px rgba(14,124,110,0.28)',transition:'var(--transition)',fontFamily:'var(--font-body)',whiteSpace:'nowrap' }}
              onMouseEnter={e=>{ e.currentTarget.style.transform='translateY(-1px)';e.currentTarget.style.boxShadow='0 5px 18px rgba(14,124,110,0.38)'; }}
              onMouseLeave={e=>{ e.currentTarget.style.transform='translateY(0)';e.currentTarget.style.boxShadow='0 3px 12px rgba(14,124,110,0.28)'; }}
            >🗺️ Đặt tour mới</button>
          </div>

          {/* Filter pills */}
          <div className="categories" style={{ marginBottom:0 }}>
            {STATUS_FILTERS.map(f => {
              const count = f.value === 'ALL' ? bookings.length : bookings.filter(b=>b.status===f.value).length;
              return (
                <button key={f.value}
                  className={`cat-pill${filterStatus===f.value?' active':''}`}
                  onClick={() => setFilterStatus(f.value)}
                >
                  {f.label}
                  {count > 0 && (
                    <span style={{ marginLeft:5, background: filterStatus===f.value?'rgba(255,255,255,0.25)':'rgba(11,28,61,0.08)', borderRadius:10, padding:'1px 6px', fontSize:10, fontWeight:700 }}>
                      {count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
          <div style={{ height:3, marginTop:12, background:'var(--border)', borderRadius:2 }} />
        </div>
      </div>

      {/* ── Content ── */}
      <div className="container" style={{ paddingTop:32, paddingBottom:80 }}>

        {/* Skeleton */}
        {loading && (
          <div style={{ display:'flex', flexDirection:'column', gap:16 }}>
            {[1,2,3].map(i => (
              <div key={i} style={{ background:'white', borderRadius:'var(--radius)', overflow:'hidden', boxShadow:'var(--shadow-sm)' }}>
                <div style={{ height:8, background:'#e5e7eb' }} />
                <div style={{ padding:20 }}>
                  {[60,90,50].map((w,j) => (
                    <div key={j} style={{ height:12,borderRadius:6,marginBottom:10,width:`${w}%`,background:'linear-gradient(90deg,#ececec 25%,#f8f8f8 50%,#ececec 75%)',backgroundSize:'200% 100%',animation:'bkShimmer 1.4s infinite' }} />
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Empty */}
        {!loading && filtered.length === 0 && (
          <div style={{ display:'flex',flexDirection:'column',alignItems:'center',padding:'80px 24px',textAlign:'center' }}>
            <div style={{ width:96,height:96,borderRadius:'50%',background:'white',boxShadow:'var(--shadow-md)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:44,marginBottom:24 }}>🎫</div>
            <h2 style={{ fontSize:20,fontWeight:700,color:'var(--navy)',marginBottom:8 }}>
              {filterStatus==='ALL' ? 'Chưa có đơn đặt tour nào' : `Không có đơn "${STATUS_FILTERS.find(f=>f.value===filterStatus)?.label}"`}
            </h2>
            <p style={{ color:'var(--text-light)',fontSize:14,maxWidth:320,lineHeight:1.6,marginBottom:28 }}>
              {filterStatus==='ALL' ? 'Hãy khám phá và đặt tour ngay hôm nay' : 'Thử chọn trạng thái khác'}
            </p>
            <button onClick={() => filterStatus==='ALL' ? navigate('/tours') : setFilterStatus('ALL')}
              className="btn-primary" style={{ padding:'11px 28px',fontSize:14 }}>
              {filterStatus==='ALL' ? 'Khám phá tour →' : 'Xem tất cả →'}
            </button>
          </div>
        )}

        {/* Cards */}
        {!loading && filtered.length > 0 && (
          <div style={{ display:'flex', flexDirection:'column', gap:16 }}>
            {filtered.map(booking => {
              const summary = paymentSummaries[booking.bookingId];
              const st = STATUS[booking.status] || STATUS.PENDING;
              const isPaid = booking.paymentStatus==='PAID' || booking.paymentStatus==='FULLY_PAID'
                || (summary && summary.paidAmount>0 && summary.remainingAmount<=0);
              const isDeposited = booking.paymentStatus==='DEPOSITED'
                || (summary && summary.paidAmount>0 && summary.remainingAmount>0);

              return (
                <div key={booking.bookingId}
                  style={{ background:'white', borderRadius:'var(--radius)', overflow:'hidden', boxShadow:'var(--shadow-sm)', transition:'transform 0.2s ease, box-shadow 0.2s ease', border:'1px solid var(--border)' }}
                  onMouseEnter={e=>{ e.currentTarget.style.transform='translateY(-2px)';e.currentTarget.style.boxShadow='var(--shadow-md)'; }}
                  onMouseLeave={e=>{ e.currentTarget.style.transform='translateY(0)';e.currentTarget.style.boxShadow='var(--shadow-sm)'; }}
                >
                  {/* Accent bar */}
                  <div style={{ height:4, background:`linear-gradient(90deg, ${st.accent} 0%, ${st.accent}88 100%)` }} />

                  <div style={{ padding:'18px 20px' }}>
                    {/* Top row */}
                    <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', gap:12, marginBottom:12 }}>
                      <div style={{ flex:1, minWidth:0 }}>
                        {/* Badges */}
                        <div style={{ display:'flex', gap:6, alignItems:'center', marginBottom:8, flexWrap:'wrap' }}>
                          <span style={{ fontFamily:'monospace',fontSize:11,background:'var(--cream)',padding:'3px 8px',borderRadius:5,color:'var(--text-mid)',fontWeight:700,letterSpacing:0.5 }}>
                            {booking.bookingCode}
                          </span>
                          <StatusBadge status={booking.status} map={STATUS} />
                          <StatusBadge status={booking.paymentStatus} map={PAYMENT} />
                        </div>
                        {/* Title */}
                        <h3 style={{ fontSize:15,fontWeight:700,color:'var(--navy)',marginBottom:6,lineHeight:1.4 }}>
                          {booking.tourTitle || 'Tour'}
                        </h3>
                        {/* Meta */}
                        <div style={{ display:'flex', gap:14, fontSize:12, color:'var(--text-light)', flexWrap:'wrap' }}>
                          <span style={{ display:'flex',alignItems:'center',gap:4 }}>
                            <span style={{ fontSize:13 }}>🗓</span>
                            {new Date(booking.scheduleDate||booking.createdAt).toLocaleDateString('vi-VN')}
                          </span>
                          <span style={{ display:'flex',alignItems:'center',gap:4 }}>
                            <span style={{ fontSize:13 }}>👥</span>
                            {booking.numAdults} người lớn{booking.numChildren>0?` + ${booking.numChildren} trẻ em`:''}
                          </span>
                        </div>
                      </div>

                      {/* Price block */}
                      {summary && (
                        <div style={{ textAlign:'right', flexShrink:0, background:'var(--cream)', borderRadius:10, padding:'10px 14px', minWidth:130 }}>
                          <div style={{ fontSize:10,color:'var(--text-light)',fontWeight:600,textTransform:'uppercase',letterSpacing:0.8,marginBottom:3 }}>Tổng tiền</div>
                          <div style={{ fontSize:17,fontWeight:800,color:'var(--navy)',letterSpacing:'-0.3px' }}>
                            {fmt(summary.totalAmount?.toString()||'0')}
                          </div>
                          {summary.remainingAmount > 0 && (
                            <div style={{ fontSize:11,color:'#C2410C',fontWeight:600,marginTop:3 }}>
                              Còn lại: {fmt(summary.remainingAmount.toString())}
                            </div>
                          )}
                          {isPaid && (
                            <div style={{ fontSize:11,color:'#15803D',fontWeight:600,marginTop:3 }}>✓ Đã thanh toán đủ</div>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Action buttons */}
                    <div style={{ display:'flex', gap:8, paddingTop:12, borderTop:'1px solid var(--border)' }}>
                      <button onClick={() => setSelectedBooking(booking)}
                        style={{ flex:1,padding:'9px 0',background:'white',color:'var(--text-mid)',border:'1.5px solid var(--border)',borderRadius:8,cursor:'pointer',fontSize:13,fontWeight:600,fontFamily:'var(--font-body)',transition:'var(--transition)',display:'flex',alignItems:'center',justifyContent:'center',gap:5 }}
                        onMouseEnter={e=>{ e.currentTarget.style.borderColor='var(--teal)';e.currentTarget.style.color='var(--teal)';e.currentTarget.style.background='rgba(14,124,110,0.04)'; }}
                        onMouseLeave={e=>{ e.currentTarget.style.borderColor='var(--border)';e.currentTarget.style.color='var(--text-mid)';e.currentTarget.style.background='white'; }}
                      >
                        <span>📄</span> Chi tiết
                      </button>

                      {isPaid ? (
                        <button disabled style={{ flex:1,padding:'9px 0',background:'#F0FDF4',color:'#15803D',border:'1.5px solid #BBF7D0',borderRadius:8,fontSize:13,fontWeight:700,cursor:'not-allowed',fontFamily:'var(--font-body)',display:'flex',alignItems:'center',justifyContent:'center',gap:5 }}>
                          <span>✓</span> Đã thanh toán
                        </button>
                      ) : isDeposited ? (
                        <button onClick={() => navigate(`/payment/${booking.bookingId}`)}
                          style={{ flex:1,padding:'9px 0',background:'linear-gradient(135deg,#F59E0B 0%,#FBBF24 100%)',color:'white',border:'none',borderRadius:8,cursor:'pointer',fontSize:13,fontWeight:700,fontFamily:'var(--font-body)',boxShadow:'0 3px 10px rgba(245,158,11,0.35)',transition:'var(--transition)',display:'flex',alignItems:'center',justifyContent:'center',gap:5 }}
                          onMouseEnter={e=>e.currentTarget.style.transform='translateY(-1px)'}
                          onMouseLeave={e=>e.currentTarget.style.transform='translateY(0)'}
                        >
                          <span>💳</span> Thanh toán còn lại
                        </button>
                      ) : booking.status === 'CANCELLED' ? (
                        <button disabled style={{ flex:1,padding:'9px 0',background:'#FFF1F2',color:'#BE123C',border:'1.5px solid #FECDD3',borderRadius:8,fontSize:13,fontWeight:600,cursor:'not-allowed',fontFamily:'var(--font-body)',display:'flex',alignItems:'center',justifyContent:'center',gap:5 }}>
                          <span>✕</span> Đã hủy
                        </button>
                      ) : (
                        <button disabled style={{ flex:1,padding:'9px 0',background:'#F9FAFB',color:'#9CA3AF',border:'1.5px solid #E5E7EB',borderRadius:8,fontSize:13,fontWeight:600,cursor:'not-allowed',fontFamily:'var(--font-body)',display:'flex',alignItems:'center',justifyContent:'center',gap:5 }}>
                          <span>⏳</span> Đang chờ
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <BookingModal
        booking={selectedBooking}
        summary={selectedBooking ? paymentSummaries[selectedBooking.bookingId] : null}
        onClose={() => setSelectedBooking(null)}
      />
      <Footer />

      <style>{`
        @keyframes bkShimmer { 0%{background-position:200% 0} 100%{background-position:-200% 0} }
        @keyframes modalIn { from{opacity:0;transform:scale(0.96) translateY(8px)} to{opacity:1;transform:scale(1) translateY(0)} }
      `}</style>
    </div>
  );
}
