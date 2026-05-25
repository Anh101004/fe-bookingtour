import { useState, useEffect } from 'react';
import AdminLayout from '../layout/AdminLayout';
import * as userService from '@/services/userService';
import useToast from '@/hooks/useToast';
import './AdminUsers.css';

export default function AdminUsersPage() {
  const toast = useToast();
  const [users, setUsers] = useState([]);
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('ALL'); // ALL, ACTIVE, INACTIVE

  useEffect(() => {
    loadUsers();
  }, []);

  useEffect(() => {
    filterUsers();
  }, [filterStatus, searchTerm, users]);

  const loadUsers = async () => {
    try {
      setLoading(true);
      console.log('📚 Loading all users...');
      const data = await userService.getAllUsers();
      console.log('✅ Users loaded:', data);
      setUsers(data || []);
    } catch (err) {
      console.error('❌ Failed to load users:', err);
      toast.error('Lỗi khi tải danh sách users');
    } finally {
      setLoading(false);
    }
  };

  const filterUsers = () => {
    let filtered = [...users];

    // Filter by status
    if (filterStatus === 'ACTIVE') {
      filtered = filtered.filter(u => u.isActive === true);
    } else if (filterStatus === 'INACTIVE') {
      filtered = filtered.filter(u => u.isActive === false);
    }

    // Filter by search term
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(u =>
        u.userId?.toLowerCase().includes(term) ||
        u.fullName?.toLowerCase().includes(term) ||
        u.email?.toLowerCase().includes(term) ||
        u.phone?.toLowerCase().includes(term)
      );
    }

    setFilteredUsers(filtered);
  };

  const handleToggleActive = async (userId, currentStatus) => {
    const newStatus = !currentStatus;
    const msg = newStatus ? 'Kích hoạt tài khoản này?' : 'Vô hiệu hóa tài khoản này?';
    
    try {
      toast.info(msg);
      console.log(`🔄 Toggling user ${userId} to ${newStatus}...`);
      await userService.toggleUserActive(userId, newStatus);
      console.log('✅ User status updated successfully');
      toast.success('✅ Cập nhật trạng thái user thành công');
      loadUsers();
    } catch (err) {
      console.error('❌ Failed to toggle user status:', err);
      toast.error('Lỗi khi cập nhật trạng thái user');
    }
  };

  const stats = {
    total: users.length,
    active: users.filter(u => u.isActive).length,
    inactive: users.filter(u => !u.isActive).length,
  };

  return (
    <div className="admin-content">
        <div className="page-header">
          <h1>👥 Quản lý Users</h1>
          <button className="refresh-btn" onClick={loadUsers} disabled={loading}>
            {loading ? '⏳ Đang tải...' : '🔄 Làm mới'}
          </button>
        </div>

        {/* Stats */}
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-number">{stats.total}</div>
            <div className="stat-label">Tổng Users</div>
          </div>
          <div className="stat-card active">
            <div className="stat-number">{stats.active}</div>
            <div className="stat-label">Đang hoạt động</div>
          </div>
          <div className="stat-card inactive">
            <div className="stat-number">{stats.inactive}</div>
            <div className="stat-label">Đã vô hiệu hóa</div>
          </div>
        </div>

        {/* Filters */}
        <div className="filter-section">
          <div className="filter-group">
            <label>Lọc theo trạng thái:</label>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="filter-select"
            >
              <option value="ALL">Tất cả</option>
              <option value="ACTIVE">Đang hoạt động</option>
              <option value="INACTIVE">Đã vô hiệu hóa</option>
            </select>
          </div>

          <div className="filter-group">
            <label>Tìm kiếm:</label>
            <input
              type="text"
              placeholder="User ID, Tên, Email, Số điện thoại..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="search-input"
            />
          </div>
        </div>

        {/* Users Table */}
        <div className="users-section">
          <h2>📋 Danh sách Users</h2>
          {loading ? (
            <p className="loading-text">⏳ Đang tải...</p>
          ) : filteredUsers.length === 0 ? (
            <p className="empty-text">Không có user nào</p>
          ) : (
            <div className="users-table-wrapper">
              <table className="users-table">
                <thead>
                  <tr>
                    <th>User ID</th>
                    <th>Tên</th>
                    <th>Email</th>
                    <th>Số điện thoại</th>
                    <th>Vai trò</th>
                    <th>Trạng thái</th>
                    <th>Hành động</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.map((user) => (
                    <tr key={user.userId} className={user.isActive ? 'active-row' : 'inactive-row'}>
                      <td>
                        <span className="user-id">{user.userId}</span>
                      </td>
                      <td>
                        <div className="user-info">
                          {user.avatarUrl && (
                            <img src={user.avatarUrl} alt={user.fullName} className="user-avatar" />
                          )}
                          <span>{user.fullName || 'N/A'}</span>
                        </div>
                      </td>
                      <td>{user.email}</td>
                      <td>{user.phone || 'N/A'}</td>
                      <td>
                        <span className={`role-badge ${user.role?.toLowerCase()}`}>
                          {user.role === 'ADMIN' ? '🏢 Admin' : '👤 User'}
                        </span>
                      </td>
                      <td>
                        <span className={`status-badge ${user.isActive ? 'active' : 'inactive'}`}>
                          {user.isActive ? '✅ Đang hoạt động' : '❌ Vô hiệu hóa'}
                        </span>
                      </td>
                      <td>
                        <button
                          className={`btn-toggle ${user.isActive ? 'btn-deactivate' : 'btn-activate'}`}
                          onClick={() => handleToggleActive(user.userId, user.isActive)}
                          title={user.isActive ? 'Vô hiệu hóa' : 'Kích hoạt'}
                        >
                          {user.isActive ? '🔒 Vô hiệu' : '✓ Kích hoạt'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
  );
}
