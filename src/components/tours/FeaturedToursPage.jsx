import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Footer } from '@/components/common/Navbar';
import { fmt, renderStars } from '@/utils/formatting';
import * as tourApi from '@/services/api/tourApi';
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

export default function FeaturedToursPage({ user, setSelectedTour, favs, toggleFav, showToast }) {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [tours, setTours] = useState([]);
  const [favoritedTourIds, setFavoritedTourIds] = useState(new Set());
  const [searchDestination, setSearchDestination] = useState('');
  const [searchDate, setSearchDate] = useState('');
  const [searchPeople, setSearchPeople] = useState('2');
  const [searchTourType, setSearchTourType] = useState('Tất cả');

  // Load all featured tours on mount
  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        let toursData = [];

        // Try to fetch from API first
        try {
          toursData = await tourApi.getFeaturedTours();
          console.log('Fetched featured tours from API:', toursData);
        } catch (err) {
          console.warn('Failed to fetch featured tours from API, using mock data:', err);
          // Fallback to mock data
          toursData = TOURS.filter(t => t.featured).map(t => ({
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

        setTours(toursData);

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
        console.error('Failed to load featured tours:', error);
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
      }
    } catch (error) {
      console.error('Failed to toggle favorite:', error);
    }
  };

  return (
    <div className="page">
      {/* SEARCH */}
      <div className="container">
        <div className="search-bar" style={{marginTop: '24px'}}>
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
          <button className="search-btn">🔍 Tìm kiếm</button>
        </div>
      </div>

      {/* FEATURED TOURS PAGE */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <div>
              <div className="section-tag">Tour nổi bật</div>
              <h2 className="section-title">Tất cả <em>tour được yêu thích</em></h2>
            </div>
            <button className="view-all" onClick={() => navigate('/home')} style={{fontSize: '14px'}}>← Quay lại</button>
          </div>
          <div className="tour-grid">
            {loading ? (
              <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '40px' }}>
                <p>Đang tải tour...</p>
              </div>
            ) : tours.length > 0 ? (
              tours.map(t => {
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
                <p>Không có tour nổi bật nào</p>
              </div>
            )}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
