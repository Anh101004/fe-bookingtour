import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { logoutThunk } from '@/store/slices/authSlice';
import '../styles/AdminSidebar.css';

export default function AdminSidebar() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const user = useSelector(state => state.auth.user);
  const [showUserMenu, setShowUserMenu] = useState(false);

  const handleLogout = () => {
    dispatch(logoutThunk());
    navigate('/auth/login');
  };

  const menuItems = [
    { icon: '📊', label: 'Tổng quan', path: '/admin/dashboard' },
    { icon: '🎫', label: 'Quản lý Tour', path: '/admin/tours' },
    { icon: '📝', label: 'Đơn đặt Tour', path: '/admin/bookings' },
    { icon: '👥', label: 'Khách hàng', path: '/admin/users' },
    { icon: '👨‍💼', label: 'Hướng dẫn viên', path: '/admin/guides' },
    { icon: '📅', label: 'Quản lý Lịch', path: '/admin/schedules' },
    { icon: '📄', label: 'Quản lý Hóa đơn', path: '/admin/invoices' },
  ];

  return (
    <aside className="admin-sidebar">
      {/* Logo */}
      <div className="sidebar-header">
        <div className="sidebar-logo" onClick={() => navigate('/admin/dashboard')}>
          <span className="logo-icon">🏢</span>
          <div className="logo-text">
            <h1>VietTravel</h1>
            <p>Admin Panel</p>
          </div>
        </div>
        <button className="close-sidebar" onClick={() => {}}>✕</button>
      </div>

      {/* Menu Items */}
      <nav className="sidebar-nav">
        {menuItems.map((item) => (
          <button
            key={item.path}
            className="sidebar-item"
            onClick={() => navigate(item.path)}
          >
            <span className="sidebar-icon">{item.icon}</span>
            <span className="sidebar-label">{item.label}</span>
          </button>
        ))}
      </nav>

      {/* User Info & Logout */}
      <div className="sidebar-footer">
        <div 
          className="user-profile" 
          onClick={() => setShowUserMenu(!showUserMenu)}
          style={{ cursor: 'pointer' }}
        >
          <div className="user-avatar">👤</div>
          <div className="user-info">
            <p className="user-name">{user?.fullName || 'Admin'}</p>
          </div>
        </div>

        {showUserMenu && (
          <div className="user-menu-dropdown">
            <button 
              className="user-menu-item"
              onClick={() => {
                navigate('/home');
                setShowUserMenu(false);
              }}
            >
              🏠 Quay về trang người dùng
            </button>
          </div>
        )}

        <button className="logout-btn" onClick={handleLogout}>
          ⏣ Đăng xuất
        </button>
      </div>
    </aside>
  );
}
