import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Footer } from '@/components/common/Navbar';
import { fmt, renderStars } from '@/utils/formatting';
import * as tourApi from '@/services/api/tourApi';
import * as tourTypeApi from '@/services/api/tourTypeApi';
import * as favApi from '@/services/api/favoriteTourApi';
import { TOKEN_KEY } from '@/constants/appConstants';
import { TOURS } from '@/constants/tours';

function TourCard({ tour, onClick, isFavorited, onToggleFav }) {
  const tourId = tour.tourId || tour.id;
  
  const handleToggleFav = async (e) => {
    e.stopPropagation();
    await onToggleFav(tourId);
  };

  return (
    <div className="tour-card" onClick={() => onClick(tour)}>
      <div className="tour-img" style={{ backgroundImage: tour.featuredImage ? `url(${tour.featuredImage})` : 'none', backgroundColor: '#e0e0e0' }}>
        {!tour.featuredImage && <div className="tour-img-placeholder">🏖️</div>}
        {tour.tourType && <div className="tour-badge">{tour.tourType.name || 'Tour'}</div>}
        {tour.isFeatured && <div className="tour-badge tour-badge-feat" style={{top:14,left:"auto",right:56}}>Nổi bật</div>}
        <button className="tour-fav" onClick={handleToggleFav}>
          {isFavorited ? '❤️' : '🤍'}
        </button>
      </div>
      <div className="tour-body">
        <div className="tour-type">{tour.tourType?.name || 'Tour'}</div>
        <div className="tour-title">{tour.title}</div>
        <div className="tour-meta">
          <div className="tour-meta-item">📅 {tour.durationDays} ngày {tour.durationNights || tour.durationDays - 1} đêm</div>
          <div className="tour-meta-item">📍 {tour.destination}</div>
        </div>
        <div className="tour-footer">
          <div className="tour-price">
            <div className="tour-price-from">Từ</div>
            <div style={{display:"flex",alignItems:"baseline",gap:4}}>
              <span className="tour-price-num">{fmt((tour.priceAdult || tour.price)?.toString() || '0')}</span>
              <span className="tour-price-unit">/người</span>
            </div>
          </div>
          <div className="tour-rating">
            <span className="stars">⭐⭐⭐⭐⭐</span>
            <span className="rating-num">5.0</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function HomePage({ user, setSelectedTour, favs, toggleFav, showToast }) {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [tours, setTours] = useState([]);
  const [tourTypes, setTourTypes] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('Tất cả');
  const [favoritedTourIds, setFavoritedTourIds] = useState(new Set());
  const [searchDestination, setSearchDestination] = useState('');
  const [searchDate, setSearchDate] = useState('');
  const [searchPeople, setSearchPeople] = useState('2');
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [selectedSearchCategory, setSelectedSearchCategory] = useState('Tất cả');

  // Load featured tours and tour types on mount
  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        let toursData = [];
        let typesData = [];

        // Try to fetch from API first
        try {
          // For "Tất cả" category on home, we load all tours
          toursData = await tourApi.getAllActiveTours().catch(() => tourApi.getFeaturedTours());
          console.log('Fetched tours from API:', toursData);
        } catch (err) {
          console.warn('Failed to fetch tours from API, using mock data:', err);
          // Fallback to mock data - include all tours for better category filtering
          toursData = TOURS.map(t => ({
            tourId: t.id,
            title: t.title,
            destination: t.destination,
            durationDays: t.days,
            durationNights: t.nights,
            priceAdult: t.price,
            isFeatured: t.featured,
            tourType: { name: t.type },
            featuredImage: null,
          }));
        }

        // Try to fetch tour types from API
        try {
          typesData = await tourTypeApi.getAllActiveTourTypes();
          console.log('Fetched tour types from API:', typesData);
        } catch (err) {
          console.warn('Failed to fetch tour types from API, using mock data:', err);
          // Extract unique tour types from tours data
          const uniqueTypes = [...new Set(toursData.map(t => t.tourType?.name))].filter(Boolean);
          typesData = uniqueTypes.map((name, idx) => ({
            typeId: `type_${idx}`,
            name,
          }));
        }

        setTours(toursData);
        setTourTypes(typesData);

        // Load favorite status from backend if user is logged in
        const token = localStorage.getItem(TOKEN_KEY);
        if (token && user) {
          try {
            const favData = await Promise.race([
              favApi.getAllFavorites(),
              new Promise((_, reject) => setTimeout(() => reject(new Error('Request timeout')), 5000))
            ]);
            console.log('Loaded favorites from API:', favData);
            const favSet = new Set(favData.map(f => f.tourId || f.id));
            setFavoritedTourIds(favSet);
          } catch (err) {
            console.warn('Failed to load favorites from API:', err);
          }
        } else {
          setFavoritedTourIds(new Set());
        }
      } catch (error) {
        console.error('Failed to load home data:', error);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [user]);

  // Clear favorites when user logs out
  useEffect(() => {
    if (!user) {
      setFavoritedTourIds(new Set());
    }
  }, [user]);

  const handleToggleFavorite = async (tourId) => {
    try {
      const token = localStorage.getItem(TOKEN_KEY);
      if (!token) {
        showToast('❌ Vui lòng đăng nhập để yêu thích tour');
        return;
      }

      // Optimistic update - update UI immediately
      const isCurrentlyFavorited = favoritedTourIds.has(tourId);
      if (isCurrentlyFavorited) {
        const newFavs = new Set(favoritedTourIds);
        newFavs.delete(tourId);
        setFavoritedTourIds(newFavs);
      } else {
        setFavoritedTourIds(new Set([...favoritedTourIds, tourId]));
      }

      // Call API to persist the change
      try {
        const result = await favApi.toggleFavorite(tourId);
        console.log('Toggle favorite result:', result);
        // Update based on API response to ensure consistency
        const newFavs = new Set(favoritedTourIds);
        if (result.isFavorited) {
          newFavs.add(tourId);
        } else {
          newFavs.delete(tourId);
        }
        setFavoritedTourIds(newFavs);
      } catch (apiErr) {
        console.warn('Failed to update favorite on server:', apiErr);
        // Keep the optimistic update locally, but server might not have persisted
      }
    } catch (error) {
      console.error('Failed to toggle favorite:', error);
    }
  };

  // Filter tours by category
  const categories = ['Tất cả', ...tourTypes.map(t => t.name)];
  const filtered = tours.filter(t => t.isFeatured && (selectedCategory === 'Tất cả' || t.tourType?.name === selectedCategory));

  return (
    <div className="page">
      {/* HERO */}
      <section className="hero" style={{padding: '16px 0'}}>
        <div className="hero-deco" /><div className="hero-deco2" />
        <div className="container">
          <div className="hero-content" style={{textAlign: 'center'}}>
            <div className="hero-tag" style={{fontSize: '12px', marginBottom: '8px'}}>✦ Khám phá Việt Nam cùng chúng tôi</div>
            <h1 className="hero-title" style={{fontSize: '56px', marginBottom: '12px', lineHeight: '1.1'}}>Hành trình <em>tuyệt vời</em><br />bắt đầu từ đây</h1>
            <p className="hero-desc" style={{fontSize: '16px', marginBottom: '16px', maxWidth: '600px', margin: '0 auto 16px'}}>Khám phá những điểm đến đẹp nhất Việt Nam và Đông Nam Á với dịch vụ tour cao cấp.</p>
            <div className="hero-cta" style={{marginBottom: '24px', gap: '10px'}}>
              <button className="btn-hero" onClick={() => navigate('/tours')} style={{padding: '10px 20px', fontSize: '14px'}}>Xem tất cả tour</button>
              <button className="btn-hero-outline" style={{padding: '10px 20px', fontSize: '14px'}}>Liên hệ tư vấn</button>
            </div>
            <div className="hero-stats" style={{gap: '30px'}}>
              <div className="stat"><div className="stat-num" style={{fontSize: '24px'}}>500+</div><div className="stat-lbl" style={{fontSize: '12px'}}>Tour đã tổ chức</div></div>
              <div className="stat"><div className="stat-num" style={{fontSize: '24px'}}>12K+</div><div className="stat-lbl" style={{fontSize: '12px'}}>Khách hàng hài lòng</div></div>
              <div className="stat"><div className="stat-num" style={{fontSize: '24px'}}>4.9★</div><div className="stat-lbl" style={{fontSize: '12px'}}>Đánh giá trung bình</div></div>
              <div className="stat"><div className="stat-num" style={{fontSize: '24px'}}>15+</div><div className="stat-lbl" style={{fontSize: '12px'}}>Năm kinh nghiệm</div></div>
            </div>
          </div>
        </div>
      </section>

      {/* SEARCH */}
      <div className="container">
        <div style={{padding: '8px 0'}}>
          <div className="search-bar">
            <div className="search-field">
              <label>Điểm đến</label>
              <input
                placeholder="Hạ Long, Phú Quốc..."
                value={searchDestination}
                onChange={e => setSearchDestination(e.target.value)}
              />
            </div>
            <div className="search-field">
              <label>Ngày khởi hành</label>
              <input
                type="date"
                value={searchDate}
                onChange={e => setSearchDate(e.target.value)}
              />
            </div>
            <div className="search-field">
              <label>Số người</label>
              <select
                value={searchPeople}
                onChange={e => setSearchPeople(e.target.value)}
              >
                <option>1 người</option>
                <option>2 người</option>
                <option>3 người</option>
                <option>4 người</option>
                <option>5+ người</option>
              </select>
            </div>
            <button
              className="search-btn"
              onClick={async () => {
                if (!searchDestination) {
                  showToast('❌ Vui lòng nhập điểm đến');
                  return;
                }
                try {
                  setIsSearching(true);
                  const results = await tourApi.searchTours({ destination: searchDestination });
                  setSearchResults(results);
                  setHasSearched(true);
                  showToast('✅ Tìm kiếm thành công');
                } catch (err) {
                  showToast('❌ Tìm kiếm thất bại');
                  console.error(err);
                } finally {
                  setIsSearching(false);
                }
              }}
              disabled={isSearching}
            >
              {isSearching ? '⏳ Tìm kiếm...' : '🔍 Tìm kiếm'}
            </button>
          </div>
        </div>
      </div>

      {/* SEARCH RESULTS */}
      {hasSearched && (
        <section className="section">
          <div className="container">
            <div className="section-header">
              <div>
                <div className="section-tag">Kết quả tìm kiếm</div>
                <h2 className="section-title">Tour tại <em>{searchDestination}</em></h2>
              </div>
              <button className="view-all" onClick={() => setHasSearched(false)}>Đóng</button>
            </div>
            <div className="categories">
              {['Tất cả', ...tourTypes.map(t => t.name)].map(c => (
                <button
                  key={c}
                  className={`cat-pill${selectedSearchCategory === c ? ' active' : ''}`}
                  onClick={() => setSelectedSearchCategory(c)}
                >
                  {c}
                </button>
              ))}
            </div>
            <div className="tour-grid">
              {searchResults.filter(t => selectedSearchCategory === 'Tất cả' || t.tourType?.name === selectedSearchCategory).length > 0 ? (
                searchResults
                  .filter(t => selectedSearchCategory === 'Tất cả' || t.tourType?.name === selectedSearchCategory)
                  .map(t => {
                    const tourId = t.tourId || t.id;
                    return (
                      <TourCard
                        key={tourId}
                        tour={t}
                        isFavorited={favoritedTourIds.has(tourId)}
                        onToggleFav={handleToggleFavorite}
                        onClick={tour => {
                          setSelectedTour(tour);
                          navigate(`/tours/${tourId}`);
                        }}
                      />
                    );
                  })
              ) : (
                <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '40px' }}>
                  <p>Không tìm thấy tour nào phù hợp</p>
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* FEATURED TOURS */}
      {!hasSearched && (
        <section className="section">
          <div className="container">
            <div className="section-header">
              <div>
              <div className="section-tag">Tour nổi bật</div>
              <h2 className="section-title">Hành trình <em>được yêu thích</em></h2>
            </div>
            <button className="view-all" onClick={() => navigate('/tours/featured')}>Xem tất cả →</button>
          </div>
          <div className="categories">
            {categories.map(c => (
              <button
                key={c}
                className={`cat-pill${selectedCategory === c ? ' active' : ''}`}
                onClick={() => setSelectedCategory(c)}
              >
                {c}
              </button>
            ))}
          </div>
          <div className="tour-grid">
            {loading ? (
              <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '12px' }}>
                <p>Đang tải tour...</p>
              </div>
            ) : filtered.length > 0 ? (
              filtered.slice(0, 6).map(t => {
                const tourId = t.tourId || t.id;
                return (
                  <TourCard
                    key={tourId}
                    tour={t}
                    isFavorited={favoritedTourIds.has(tourId)}
                    onToggleFav={handleToggleFavorite}
                    onClick={tour => {
                      setSelectedTour(tour);
                      navigate(`/tours/${tourId}`);
                    }}
                  />
                );
              })
            ) : (
              <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '12px' }}>
                <p>Không có tour nào</p>
              </div>
            )}
          </div>
        </div>
      </section>
      )}

      {/* WHY US */}
      <section className="section section-alt">
        <div className="container">
          <div className="section-header">
            <div>
              <div className="section-tag">Tại sao chọn chúng tôi</div>
              <h2 className="section-title">Cam kết <em>chất lượng</em></h2>
            </div>
          </div>
          <div className="features-grid">
            {[
              { icon: '🧭', title: 'Hướng dẫn viên chuyên nghiệp', desc: 'Đội ngũ HDV giàu kinh nghiệm, am hiểu địa phương.' },
              { icon: '🏨', title: 'Khách sạn cao cấp', desc: 'Đối tác với các thương hiệu khách sạn hàng đầu.' },
              { icon: '🚌', title: 'Phương tiện hiện đại', desc: 'Xe đời mới, WiFi, tàu du lịch cao cấp.' },
              { icon: '💳', title: 'Thanh toán linh hoạt', desc: 'Đặt cọc 30-50%, thanh toán dần dần.' },
              { icon: '🛡️', title: 'Bảo hiểm du lịch', desc: 'Bảo hiểm toàn trình, hỗ trợ 24/7.' },
              { icon: '🔄', title: 'Hoàn tiền rõ ràng', desc: 'Hoàn tiền 30-70% tùy thời điểm hủy.' },
            ].map((f, i) => (
              <div key={i} className="feature-card">
                <div className="feature-icon">{f.icon}</div>
                <div className="feature-title">{f.title}</div>
                <div className="feature-desc">{f.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
