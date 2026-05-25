import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Footer } from '@/components/common/Navbar';
import { TOURS } from '@/constants/tours';
import { fmt, renderStars } from '@/utils/formatting';
import * as tourApi from '@/services/api/tourApi';
import * as tourTypeApi from '@/services/api/tourTypeApi';
import * as favApi from '@/services/api/favoriteTourApi';
import { TOKEN_KEY } from '@/constants/appConstants';

export default function ToursPage({ user, setSelectedTour, favs, toggleFav, showToast }) {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [tours, setTours] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searching, setSearching] = useState(false);
  const [priceMax, setPriceMax] = useState(15000000);
  const [sortBy, setSortBy] = useState('featured');
  const [favoritedTourIds, setFavoritedTourIds] = useState(new Set());
  const [searchDestination, setSearchDestination] = useState(searchParams.get('destination') || '');
  const [searchDate, setSearchDate] = useState(searchParams.get('date') || '');
  const [searchPeople, setSearchPeople] = useState(searchParams.get('people') || '2');
  const [searchTourType, setSearchTourType] = useState('');
  const [searchError, setSearchError] = useState('');
  const [tourTypes, setTourTypes] = useState([]);
  const [selectedTourTypeCategory, setSelectedTourTypeCategory] = useState('Tất cả');

  // Load tours based on search params or all tours on mount
  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        setSearchError('');
        let toursData = [];

        // Check if search parameters exist
        const hasSearchParams = searchParams.get('destination') || searchParams.get('tourType');
        
        if (hasSearchParams) {
          // Perform API search
          try {
            setSearching(true);
            const searchPayload = {};
            if (searchParams.get('destination')) {
              searchPayload.destination = searchParams.get('destination');
            }
            if (searchParams.get('tourType') && searchParams.get('tourType') !== 'Tất cả') {
              searchPayload.tourType = searchParams.get('tourType');
            }
            
            console.log('Searching tours with params:', searchPayload);
            toursData = await tourApi.searchTours(searchPayload);
            console.log('Search results from API:', toursData);
          } catch (err) {
            console.warn('Failed to search tours from API:', err);
            setSearchError('Tìm kiếm thất bại. Vui lòng thử lại.');
            // Fallback to empty array when search fails
            toursData = [];
          } finally {
            setSearching(false);
          }
        } else {
          // Fetch all tours
          try {
            toursData = await tourApi.getAllActiveTours();
            console.log('Fetched all tours from API:', toursData);
          } catch (err) {
            console.warn('Failed to fetch tours from API, using mock data:', err);
            // Fallback to mock data
            toursData = TOURS.map(t => ({
              tourId: t.id,
              title: t.title,
              destination: t.destination,
              durationDays: t.days,
              durationNights: t.nights,
              priceAdult: t.price,
              isFeatured: t.featured,
              tourType: { name: t.type },
              rating: t.rating,
              ratingCount: t.ratingCount,
              featuredImage: null,
            }));
          }
        }

        setTours(toursData);

        // Extract tour types from tours data
        const uniqueTypes = [...new Set(toursData.map(t => t.tourType?.name))].filter(Boolean);
        setTourTypes([
          { typeId: 'all', name: 'Tất cả' },
          ...uniqueTypes.map((name, idx) => ({ typeId: `type_${idx}`, name }))
        ]);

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
        console.error('Failed to load tours:', error);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [searchParams]);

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

      // Optimistic update
      const isCurrentlyFavorited = favoritedTourIds.has(tourId);
      if (isCurrentlyFavorited) {
        const newFavs = new Set(favoritedTourIds);
        newFavs.delete(tourId);
        setFavoritedTourIds(newFavs);
      } else {
        setFavoritedTourIds(new Set([...favoritedTourIds, tourId]));
      }

      // Call API to persist
      try {
        const result = await favApi.toggleFavorite(tourId);
        console.log('Toggle favorite result:', result);
        const newFavs = new Set(favoritedTourIds);
        if (result.isFavorited) {
          newFavs.add(tourId);
        } else {
          newFavs.delete(tourId);
        }
        setFavoritedTourIds(newFavs);
      } catch (apiErr) {
        console.warn('Failed to update favorite on server:', apiErr);
        // Keep optimistic update
      }
    } catch (error) {
      console.error('Failed to toggle favorite:', error);
    }
  };

  const filtered = tours
    .filter(t => (t.priceAdult || t.price) <= priceMax)
    .filter(t => selectedTourTypeCategory === 'Tất cả' || t.tourType?.name === selectedTourTypeCategory)
    .sort((a, b) => {
      const priceA = a.priceAdult || a.price || 0;
      const priceB = b.priceAdult || b.price || 0;
      if (sortBy === 'price_asc') return priceA - priceB;
      if (sortBy === 'price_desc') return priceB - priceA;
      if (sortBy === 'rating') return (b.rating || 0) - (a.rating || 0);
      return (b.isFeatured ? 1 : 0) - (a.isFeatured ? 1 : 0);
    });

  return (
    <div className="page">
      <div style={{background: "linear-gradient(135deg, var(--teal) 0%, #0B1C3D 100%)", padding: "72px 0"}}>
        <div className="container" style={{ textAlign: "center" }}>
          <div style={{fontFamily: "var(--font-display)", fontSize: 36, color: "white"}}>Tất cả tour du lịch</div>
        </div>
      </div>
      <div className="container">
        <div style={{padding: "24px 0"}}>
          <div className="search-bar">
            <div className="search-field">
              <label>Điểm đến</label>
              <input placeholder="Hạ Long, Phú Quốc..." value={searchDestination} onChange={e => setSearchDestination(e.target.value)} />
            </div>
            <div className="search-field">
              <label>Ngày khởi hành</label>
              <input type="date" value={searchDate} onChange={e => setSearchDate(e.target.value)} />
            </div>
            <div className="search-field">
              <label>Số người</label>
              <select value={searchPeople} onChange={e => setSearchPeople(e.target.value)}>
                <option>1 người</option>
                <option>2 người</option>
                <option>3 người</option>
                <option>4 người</option>
                <option>5+ người</option>
              </select>
            </div>
            <div className="search-field">
              <label>Loại tour</label>
              <select value={searchTourType} onChange={e => setSearchTourType(e.target.value)}>
                <option>Tất cả</option>
                <option>Trong nước</option>
                <option>Ngoài nước</option>
              </select>
            </div>
            <button
              className="search-btn"
              onClick={async () => {
                if (!searchDestination) {
                  showToast?.('❌ Vui lòng nhập điểm đến');
                  return;
                }
                try {
                  setSearching(true);
                  setSearchError('');
                  const searchPayload = { destination: searchDestination };
                  if (searchTourType && searchTourType !== 'Tất cả') {
                    searchPayload.tourType = searchTourType;
                  }
                  const results = await tourApi.searchTours(searchPayload);
                  setTours(results);
                  showToast?.('✅ Tìm kiếm thành công');
                } catch (err) {
                  setSearchError('Tìm kiếm thất bại. Vui lòng thử lại.');
                  showToast?.('❌ Tìm kiếm thất bại');
                  console.error(err);
                } finally {
                  setSearching(false);
                }
              }}
              disabled={searching}
            >
              {searching ? '⏳ Tìm kiếm...' : '🔍 Tìm kiếm'}
            </button>
          </div>
        </div>
        <div style={{padding: "24px 0"}}>
          <div style={{marginBottom: 28, display: "flex", alignItems: "center", gap: 16}}>
            <span style={{fontSize: 14, color: "var(--text-mid)"}}>Sắp xếp theo:</span>
            <select value={sortBy} onChange={e => setSortBy(e.target.value)}style={{border: "1.5px solid var(--border)", borderRadius: 8, padding: "8px 14px", fontSize: 13, fontFamily: "var(--font-body)", color: "var(--text-dark)", background: "white", cursor: "pointer"}}>
              <option value="featured">Nổi bật</option>
              <option value="price_asc">Giá tăng dần</option>
              <option value="price_desc">Giá giảm dần</option>
              <option value="rating">Đánh giá cao nhất</option>
            </select>
          </div>
          <div className="categories">
            {tourTypes.map(t => (
              <button
                key={t.typeId}
                className={`cat-pill${selectedTourTypeCategory === t.name ? ' active' : ''}`}
                onClick={() => setSelectedTourTypeCategory(t.name)}
              >
                {t.name}
              </button>
            ))}
          </div>
          {searchError && (
            <div style={{
              padding: '16px',
              backgroundColor: '#fee',
              color: '#c33',
              borderRadius: '8px',
              marginBottom: '24px',
              textAlign: 'center'
            }}>
              {searchError}
            </div>
          )}
          <div className="tour-grid">
            {loading || searching ? (
              <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '40px' }}>
                <p>{searching ? 'Đang tìm kiếm tour...' : 'Đang tải tour...'}</p>
              </div>
            ) : filtered.length > 0 ? (
              filtered.map(t => {
                const tourId = t.tourId || t.id;
                const isFav = favoritedTourIds.has(tourId);
                return (
                  <div key={tourId} className="tour-card" onClick={() => { setSelectedTour(t); navigate(`/tours/${tourId}`); }}>
                    <div className="tour-img" style={{backgroundImage: t.featuredImage ? `url(${t.featuredImage})` : 'none', backgroundColor: '#e0e0e0'}}>
                      {!t.featuredImage && <div className="tour-img-placeholder">{t.emoji || '🏖️'}</div>}
                      <div className="tour-badge">{t.tourType?.name || t.type || 'Tour'}</div>
                      {t.isFeatured && <div className="tour-badge tour-badge-feat" style={{top:14,left:"auto",right:56}}>Nổi bật</div>}
                      <button className="tour-fav" onClick={e => { e.stopPropagation(); handleToggleFavorite(tourId); }}>
                        {isFav ? '❤️' : '🤍'}
                      </button>
                    </div>
                    <div className="tour-body">
                      <div className="tour-type">{t.tourType?.name || t.type || 'Tour'}</div>
                      <div className="tour-title">{t.title}</div>
                      <div className="tour-meta">
                        <div className="tour-meta-item">📅 {t.durationDays || t.days} ngày {t.durationNights || t.nights} đêm</div>
                        <div className="tour-meta-item">📍 {t.destination}</div>
                      </div>
                      <div className="tour-footer">
                        <div className="tour-price">
                          <div className="tour-price-from">Từ</div>
                          <div style={{display:"flex",alignItems:"baseline",gap:4}}>
                            <span className="tour-price-num">{fmt((t.priceAdult || t.price)?.toString() || '0')}</span>
                            <span className="tour-price-unit">/người</span>
                          </div>
                        </div>
                        <div className="tour-rating">
                          <span className="stars">{renderStars(t.rating || 5)}</span>
                          <span className="rating-num">{t.rating || 5} ({t.ratingCount || 0})</span>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })
            ) : (
              <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '40px' }}>
                <p>Không có tour nào</p>
              </div>
            )}
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}
