import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { logoutThunk } from '@/store/slices/authSlice';
import '../styles/AdminNavbar.css';

export default function AdminNavbar() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const user = useSelector(state => state.auth.user);
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    dispatch(logoutThunk());
    navigate('/auth/login');
  };

  const navItems = [
    { label: '📊 Dashboard', path: '/admin/dashboard' },
    { label: '📝 Quản lý Booking', path: '/admin/bookings' },
    { label: '📅 Quản lý Lịch', path: '/admin/schedules' },
    { label: '🎫 Quản lý Tours', path: '/admin/tours' },
    { label: '�‍💼 Quản lý HDV', path: '/admin/guides' },    { label: '📄 Quản lý Hóa đơn', path: '/admin/invoices' },    { label: '�👥 Quản lý Users', path: '/admin/users' },
  ];

  return (
    <nav className="admin-navbar">
      <div className="admin-nav-container">
        <div className="admin-logo" onClick={() => navigate('/admin/dashboard')}>
          <span className="logo-icon">🏢</span>
          <span className="logo-text">Admin Panel</span>
        </div>

        <div className="admin-nav-links">
          {navItems.map(item => (
            <button
              key={item.path}
              className="nav-link"
              onClick={() => navigate(item.path)}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="admin-nav-user">
          <div className="user-info">
            <span className="user-avatar">👤</span>
            <div className="user-details">
              <p className="user-name">{user?.fullName || 'Admin'}</p>
              <p className="user-email">{user?.email}</p>
            </div>
          </div>
          <button className="logout-btn" onClick={handleLogout}>
            ⏣ Đăng xuất
          </button>
        </div>
      </div>
    </nav>
  );
}
