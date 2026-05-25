import axiosClient from '../axiosClient'
import { AUTH, USERS } from '@/constants/apiEndpoints'

// ────────────────────────────────────────────────────────────
// AUTH – POST /api/auth/*
// ────────────────────────────────────────────────────────────

/**
 * Đăng ký tài khoản mới
 * @param {{ username, email, fullName, password, phone }} data
 * @returns {Promise<UserResponse>}
 */
export const register = async (data) => {
  const res = await axiosClient.post(AUTH.REGISTER, data)
  return res.data.data          // ApiResponse<UserResponse>.data
}

/**
 * Đăng nhập
 * @param {{ username, password }} data
 * @returns {Promise<LoginResponse>} { accessToken, refreshToken, user }
 */
export const login = async (data) => {
  const res = await axiosClient.post(AUTH.LOGIN, data)
  return res.data.data          // ApiResponse<LoginResponse>.data
}

/**
 * Làm mới access token
 * @param {string} refreshToken
 * @returns {Promise<TokenResponse>} { accessToken, refreshToken }
 */
export const refreshToken = async (refreshToken) => {
  const res = await axiosClient.post(AUTH.REFRESH, { refreshToken })
  return res.data.data
}

/**
 * Đăng xuất (yêu cầu đăng nhập)
 */
export const logout = async () => {
  await axiosClient.post(AUTH.LOGOUT)
}

/**
 * Quên mật khẩu – gửi OTP về email
 * @param {{ email }} data
 */
export const forgotPassword = async (data) => {
  await axiosClient.post(AUTH.FORGOT_PASSWORD, data)
}

/**
 * Đặt lại mật khẩu bằng OTP
 * @param {{ email, otp, newPassword }} data
 */
export const resetPassword = async (data) => {
  await axiosClient.post(AUTH.RESET_PASSWORD, data)
}

/**
 * Đổi mật khẩu (yêu cầu đăng nhập)
 * @param {{ currentPassword, newPassword, confirmPassword }} data
 */
export const changePassword = async (data) => {
  await axiosClient.put(AUTH.CHANGE_PASSWORD, data)
}

// ────────────────────────────────────────────────────────────
// USER – /api/users/*
// ────────────────────────────────────────────────────────────

/**
 * Lấy thông tin cá nhân người dùng đang đăng nhập
 * GET /api/users/me
 * @returns {Promise<UserResponse>}
 */
export const getMyProfile = async () => {
  const res = await axiosClient.get(USERS.ME)
  return res.data.data
}

/**
 * Cập nhật thông tin cá nhân
 * PUT /api/users/me
 * @param {{ fullName, phone, address, dateOfBirth, gender }} data
 * @returns {Promise<UserResponse>}
 */
export const updateMyProfile = async (data) => {
  const res = await axiosClient.put(USERS.ME, data)
  return res.data.data
}

/**
 * Upload ảnh đại diện
 * POST /api/users/me/avatar  (multipart/form-data)
 * @param {File} file
 * @returns {Promise<UserResponse>}
 */
export const uploadAvatar = async (file) => {
  const form = new FormData()
  form.append('file', file)
  const res = await axiosClient.post(USERS.ME_AVATAR, form, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
  return res.data.data
}

// ── ADMIN ────────────────────────────────────────────────────

/** GET /api/users – ADMIN: danh sách tất cả người dùng */
export const getAllUsers = async () => {
  const res = await axiosClient.get(USERS.ALL)
  return res.data.data
}

/** GET /api/users/:id – ADMIN: lấy theo ID */
export const getUserById = async (userId) => {
  const res = await axiosClient.get(USERS.BY_ID(userId))
  return res.data.data
}

/** PATCH /api/users/:id/active – ADMIN: bật/tắt tài khoản */
export const toggleUserActive = async (userId, isActive) => {
  const res = await axiosClient.patch(USERS.TOGGLE_ACTIVE(userId), null, {
    params: { isActive },
  })
  return res.data.data
}