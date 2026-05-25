import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import * as favApi from '@/services/api/favoriteTourApi';
import * as tourTypeApi from '@/services/api/tourTypeApi';
import { fmt, renderStars } from '@/utils/formatting';
import { Footer } from '@/components/common/Navbar';

// ── Tour Card – giống hệt trang chủ ──────────────────────────
function TourCard({ tour, onRemove, isRemoving, onClick }) {
  const tourId = tour.tourId || tour.id;

  return (
    <div className="tour-card" onClick={() => onClick(tourId)}>
      {/* Image */}
      <div
        className="tour-img"
        style={{
          backgroundImage: tour.featuredImage ? `url(${tour.featuredImage})` : 'none',
          backgroundColor: '#e0e0e0',
        }}
      >
        {!tour.featuredImage && (
          <div className="tour-img-placeholder">
            {getDestinationEmoji(tour.destination)}
          </div>
        )}

        {/* Type badge */}
        {tour.tourType?.name && (
          <div className="tour-badge">{tour.tourType.name}</div>
        )}

        {/* Featured badge */}
        {tour.isFeatured && (
          <div
            className="tour-badge tour-badge-feat"
            style={{ top: 14, left: 'auto', right: 56 }}
          >
            Nổi bật
          </div>
        )}

        {/* Remove / heart button */}
        <button
          className="tour-fav"
          title="Xóa khỏi yêu thích"
          disabled={isRemoving}
          onClick={e => {
            e.stopPropagation();
            onRemove(tourId);
          }}
          style={{ opacity: isRemoving ? 0.5 : 1 }}
        >
          {isRemoving ? '⏳' : '❤️'}
        </button>
      </div>

      {/* Body */}
      <div className="tour-body">
        <div className="tour-type">{tour.tourType?.name || 'Tour'}</div>
        <div className="tour-title">{tour.title}</div>
        <div className="tour-meta">
          {(tour.durationDays || tour.duration) && (
            <div className="tour-meta-item">
              📅 {tour.durationDays || tour.duration} ngày{' '}
              {tour.durationNights ? `${tour.durationNights} đêm` : ''}
            </div>
          )}
          {tour.destination && (
            <div className="tour-meta-item">📍 {tour.destination}</div>
          )}
        </div>
        <div className="tour-footer">
          <div className="tour-price">
            <div className="tour-price-from">Từ</div>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 4 }}>
              <span className="tour-price-num">
                {fmt((tour.priceAdult || tour.price)?.toString() || '0')}
              </span>
              <span className="tour-price-unit">/người</span>
            </div>
          </div>
          <div className="tour-rating">
            <span className="stars">
              {renderStars ? renderStars(tour.rating || 5) : '⭐⭐⭐⭐⭐'}
            </span>
            <span className="rating-num">{tour.rating || 5.0}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Helpers ───────────────────────────────────────────────────
function getDestinationEmoji(dest = '') {
  const d = dest.toLowerCase();
  if (d.includes('hà nội')) return '🏛️';
  if (d.includes('hồ chí minh') || d.includes('sài gòn')) return '🏙️';
  if (d.includes('đà nẵng')) return '🌊';
  if (d.includes('phú quốc')) return '🏝️';
  if (d.includes('sapa') || d.includes('sa pa')) return '⛰️';
  if (d.includes('hạ long') || d.includes('ha long')) return '⛵';
  if (d.includes('hội an') || d.includes('hoi an')) return '🏮';
  if (d.includes('nha trang')) return '🐚';
  if (d.includes('đà lạt') || d.includes('da lat')) return '🌸';
  if (d.includes('côn đảo') || d.includes('con dao')) return '🐢';
  return '🏖️';
}

const SORT_OPTIONS = [
  { value: 'default', label: 'Mặc định' },
  { value: 'price_asc', label: 'Giá tăng dần' },
  { value: 'price_desc', label: 'Giá giảm dần' },
  { value: 'name_asc', label: 'Tên A → Z' },
];

// ── Main Page ─────────────────────────────────────────────────
export default function FavoritesPage({ user, showToast }) {
  const navigate = useNavigate();
  const [favoriteTours, setFavoriteTours] = useState([]);
  const [tourTypes, setTourTypes] = useState([]); // from API, same as HomePage
  const [loading, setLoading] = useState(true);
  const [removingId, setRemovingId] = useState(null);
  const [activeCategory, setActiveCategory] = useState('Tất cả');
  const [sortBy, setSortBy] = useState('default');

  useEffect(() => {
    if (!user) { navigate('/auth/login'); return; }
    loadData();
  }, [user]);

  const loadData = async () => {
    try {
      setLoading(true);
      // Fetch both in parallel — same pattern as HomePage
      const [favs, types] = await Promise.all([
        favApi.getAllFavorites().catch(() => []),
        tourTypeApi.getAllActiveTourTypes().catch(() => []),
      ]);
      setFavoriteTours(favs || []);
      setTourTypes(types || []);
    } catch (err) {
      console.error('Failed to load favorites:', err);
      setFavoriteTours([]);
    } finally {
      setLoading(false);
    }
  };

  const handleRemove = async (tourId) => {
    try {
      setRemovingId(tourId);
      await favApi.removeFavorite(tourId);
      setFavoriteTours(prev =>
        prev.filter(f => {
          const t = f.tour || f;
          return (t.tourId || t.id) !== tourId;
        })
      );
      if (showToast) showToast('✓ Đã xóa khỏi danh sách yêu thích');
    } catch (err) {
      console.error('Failed to remove favorite:', err);
      if (showToast) showToast('❌ Không thể xóa tour yêu thích');
    } finally {
      setRemovingId(null);
    }
  };

  if (!user) return null;

  // Normalise list — resolve tourType name from API tourTypes if missing
  const tours = favoriteTours.map(f => {
    const t = f.tour || f;
    // If tourType object is missing but tourTypeId exists, resolve from API list
    if (!t.tourType?.name && t.tourTypeId) {
      const matched = tourTypes.find(tt => tt.typeId === t.tourTypeId || tt.id === t.tourTypeId);
      if (matched) return { ...t, tourType: matched };
    }
    return t;
  });

  // Build category pills using the API tourTypes list (same as HomePage)
  // Only show types that actually appear in the favorites list
  const usedTypeNames = new Set(tours.map(t => t.tourType?.name).filter(Boolean));

  const categories = [
    'Tất cả',
    ...tourTypes
      .filter(tt => usedTypeNames.has(tt.name))
      .map(tt => tt.name),
  ];

  // Filter + sort
  const filtered = tours
    .filter(t =>
      activeCategory === 'Tất cả' ||
      t.tourType?.name === activeCategory
    )
    .sort((a, b) => {
      const pa = a.priceAdult || a.price || 0;
      const pb = b.priceAdult || b.price || 0;
      if (sortBy === 'price_asc') return pa - pb;
      if (sortBy === 'price_desc') return pb - pa;
      if (sortBy === 'name_asc') return (a.title || '').localeCompare(b.title || '', 'vi');
      return 0;
    });

  return (
    <div className="page" style={{ background: 'var(--cream)', minHeight: '100vh', paddingTop: 0 }}>

      {/* ── Header ─────────────────────────────────────────── */}
      <div style={{
        background: 'white',
        borderBottom: '1px solid var(--border)',
        paddingTop: 28,
        paddingBottom: 0,
      }}>
        <div className="container">

          {/* Row 1: back + title + actions */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: 16,
            marginBottom: 20,
            flexWrap: 'wrap',
          }}>
            {/* Back button */}
            <button
              onClick={() => navigate('/home')}
              title="Quay lại"
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: 36,
                height: 36,
                borderRadius: '50%',
                background: 'var(--cream)',
                border: '1.5px solid var(--border)',
                cursor: 'pointer',
                fontSize: 16,
                color: 'var(--text-mid)',
                flexShrink: 0,
                transition: 'var(--transition)',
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

            {/* Title + subtitle */}
            <div style={{ flex: 1 }}>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 10 }}>
                <h1 style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: 26,
                  fontWeight: 700,
                  color: 'var(--text-dark)',
                  margin: 0,
                  lineHeight: 1.2,
                }}>
                  Tour yêu thích
                </h1>
                {!loading && (
                  <span style={{
                    fontSize: 13,
                    color: 'var(--text-light)',
                    fontWeight: 400,
                  }}>
                    {tours.length} tour đã lưu
                  </span>
                )}
              </div>
            </div>

            {/* CTA */}
            <button
              onClick={() => navigate('/tours')}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 7,
                background: 'linear-gradient(135deg, var(--teal) 0%, var(--teal-light) 100%)',
                color: 'white',
                border: 'none',
                borderRadius: 9,
                padding: '9px 20px',
                fontSize: 13,
                fontWeight: 600,
                cursor: 'pointer',
                boxShadow: '0 3px 12px rgba(14,124,110,0.28)',
                transition: 'var(--transition)',
                fontFamily: 'var(--font-body)',
                whiteSpace: 'nowrap',
              }}
              onMouseEnter={e => {
                e.currentTarget.style.transform = 'translateY(-1px)';
                e.currentTarget.style.boxShadow = '0 5px 18px rgba(14,124,110,0.38)';
              }}
              onMouseLeave={e => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 3px 12px rgba(14,124,110,0.28)';
              }}
            >
              🗺️ Đặt nhiều tour
            </button>
          </div>

          {/* Row 2: categories + sort — flush to bottom of header */}
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 12,
          }}>
            <div className="categories" style={{ marginBottom: 0 }}>
              {categories.map(cat => (
                <button
                  key={cat}
                  className={`cat-pill${activeCategory === cat ? ' active' : ''}`}
                  onClick={() => setActiveCategory(cat)}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 8, paddingBottom: 2 }}>
              <span style={{ fontSize: 12, color: 'var(--text-light)', whiteSpace: 'nowrap' }}>
                Sắp xếp
              </span>
              <select
                value={sortBy}
                onChange={e => setSortBy(e.target.value)}
                style={{
                  border: '1.5px solid var(--border)',
                  borderRadius: 8,
                  padding: '7px 12px',
                  fontSize: 13,
                  fontFamily: 'var(--font-body)',
                  color: 'var(--text-dark)',
                  background: 'white',
                  cursor: 'pointer',
                  outline: 'none',
                }}
              >
                {SORT_OPTIONS.map(o => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
            </div>
          </div>

          {/* bottom border indicator for active tab */}
          <div style={{ height: 3, marginTop: 12, background: 'var(--border)', borderRadius: 2, overflow: 'hidden' }}>
            <div style={{ height: '100%', width: '100%', background: 'transparent' }} />
          </div>

        </div>
      </div>

      {/* ── Tour grid ──────────────────────────────────────────── */}
      <div
        style={{
          background: loading || filtered.length === 0 ? 'transparent' : 'rgba(14,124,110,0.03)',
          paddingTop: 32,
          paddingBottom: 64,
        }}
      >
        <div className="container">

          {/* Loading skeleton */}
          {loading && (
            <div className="tour-grid">
              {[1, 2, 3, 4, 5, 6].map(i => (
                <div
                  key={i}
                  style={{
                    background: 'white',
                    borderRadius: 'var(--radius-lg)',
                    overflow: 'hidden',
                    boxShadow: 'var(--shadow-sm)',
                  }}
                >
                  <div
                    style={{
                      height: 200,
                      background:
                        'linear-gradient(90deg,#ececec 25%,#f8f8f8 50%,#ececec 75%)',
                      backgroundSize: '200% 100%',
                      animation: 'favShimmer 1.4s infinite',
                    }}
                  />
                  <div style={{ padding: 20 }}>
                    {[70, 90, 55].map((w, j) => (
                      <div
                        key={j}
                        style={{
                          height: 12,
                          borderRadius: 6,
                          marginBottom: 12,
                          width: `${w}%`,
                          background:
                            'linear-gradient(90deg,#ececec 25%,#f8f8f8 50%,#ececec 75%)',
                          backgroundSize: '200% 100%',
                          animation: 'favShimmer 1.4s infinite',
                        }}
                      />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Empty state */}
          {!loading && filtered.length === 0 && (
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                padding: '80px 24px',
                textAlign: 'center',
              }}
            >
              <div
                style={{
                  width: 100,
                  height: 100,
                  borderRadius: '50%',
                  background: 'white',
                  boxShadow: 'var(--shadow-md)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 44,
                  marginBottom: 24,
                }}
              >
                {tours.length === 0 ? '💔' : '🔍'}
              </div>
              <h2
                style={{
                  fontSize: 22,
                  fontWeight: 700,
                  color: 'var(--navy)',
                  marginBottom: 8,
                }}
              >
                {tours.length === 0
                  ? 'Chưa có tour yêu thích'
                  : `Không có tour nào trong danh mục "${activeCategory}"`}
              </h2>
              <p
                style={{
                  color: 'var(--text-light)',
                  fontSize: 14,
                  maxWidth: 360,
                  lineHeight: 1.6,
                  marginBottom: 28,
                }}
              >
                {tours.length === 0
                  ? 'Hãy khám phá và nhấn ❤️ để lưu những tour bạn thích'
                  : 'Thử chọn danh mục khác hoặc xem tất cả tour'}
              </p>
              <button
                onClick={() =>
                  tours.length === 0
                    ? navigate('/tours')
                    : setActiveCategory('Tất cả')
                }
                className="btn-primary"
                style={{ padding: '12px 32px', fontSize: 14 }}
              >
                {tours.length === 0 ? 'Khám phá tour →' : 'Xem tất cả →'}
              </button>
            </div>
          )}

          {/* Cards */}
          {!loading && filtered.length > 0 && (
            <div className="tour-grid">
              {filtered.map(tour => {
                const tourId = tour.tourId || tour.id;
                return (
                  <TourCard
                    key={tourId}
                    tour={tour}
                    isRemoving={removingId === tourId}
                    onRemove={handleRemove}
                    onClick={id => navigate(`/tours/${id}`)}
                  />
                );
              })}
            </div>
          )}
        </div>
      </div>

      <Footer />

      <style>{`
        @keyframes favShimmer {
          0%   { background-position: 200% 0; }
          100% { background-position: -200% 0; }
        }
      `}</style>
    </div>
  );
}
