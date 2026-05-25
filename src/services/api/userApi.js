import axiosClient from '../axiosClient'
import { USERS } from '../../constants/apiEndpoints'

/**
 * Lấy danh sách tất cả người dùng
 * GET /api/users
 */
export const getAll = async () => {
  try {
    const res = await axiosClient.get(USERS.ALL)
    console.log('👥 Users loaded:', res.data?.data || res.data)
    return res.data?.data || res.data || []
  } catch (err) {
    console.error('❌ Failed to load users:', err)
    throw err
  }
}

/**
 * Lấy thông tin người dùng hiện tại
 * GET /api/users/me
 */
export const getMe = async () => {
  try {
    const res = await axiosClient.get(USERS.ME)
    return res.data?.data || res.data
  } catch (err) {
    console.error('❌ Failed to load current user:', err)
    throw err
  }
}

/**
 * Lấy chi tiết người dùng theo ID
 * GET /api/users/{id}
 */
export const getById = async (userId) => {
  try {
    const res = await axiosClient.get(USERS.BY_ID(userId))
    console.log('👤 User loaded:', res.data?.data || res.data)
    return res.data?.data || res.data
  } catch (err) {
    console.error('❌ Failed to load user:', err)
    throw err
  }
}

/**
 * Lấy danh sách hướng dẫn viên
 * GET /api/users/role/GUIDE
 */
export const getGuides = async () => {
  try {
    const res = await axiosClient.get(USERS.GUIDES)
    console.log('👨‍💼 Guides loaded:', res.data?.data || res.data)
    return res.data?.data || res.data || []
  } catch (err) {
    console.error('❌ Failed to load guides:', err)
    // Fallback: try to get all users and filter
    try {
      const allUsers = await getAll()
      return allUsers.filter(u => u.role === 'GUIDE' || u.role === 'guide') || []
    } catch (fallbackErr) {
      console.error('❌ Failed to load guides (fallback):', fallbackErr)
      return []
    }
  }
}

/**
 * Lấy danh sách hướng dẫn viên hoạt động
 * GET /api/users/role/GUIDE/active
 */
export const getActiveGuides = async () => {
  try {
    const res = await axiosClient.get(USERS.ACTIVE_GUIDES)
    console.log('👨‍💼 Active guides loaded:', res.data?.data || res.data)
    return res.data?.data || res.data || []
  } catch (err) {
    console.error('❌ Failed to load active guides:', err)
    // Fallback: try to get guides and filter by active status
    try {
      const guides = await getGuides()
      return guides.filter(g => g.active === true || g.isActive === true) || []
    } catch (fallbackErr) {
      console.error('❌ Failed to load active guides (fallback):', fallbackErr)
      return []
    }
  }
}

/**
 * Cập nhật trạng thái hoạt động của người dùng
 * PATCH /api/users/{id}/active
 */
export const toggleActive = async (userId) => {
  try {
    const res = await axiosClient.patch(USERS.TOGGLE_ACTIVE(userId))
    console.log('✅ User toggled:', res.data?.data || res.data)
    return res.data?.data || res.data
  } catch (err) {
    console.error('❌ Failed to toggle user:', err)
    throw err
  }
}
