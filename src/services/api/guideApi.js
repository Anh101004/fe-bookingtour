import axiosClient from '../axiosClient'

// ────────────────────────────────────────────────────────────
// PUBLIC GUIDE APIs
// ────────────────────────────────────────────────────────────

/**
 * Lấy danh sách HDV đang hoạt động (public)
 * GET /api/guides/active
 */
export const getAllActive = async () => {
  const res = await axiosClient.get('/api/guides/active')
  return res.data?.data || res.data || []
}

/**
 * Lấy thông tin một HDV (public)
 * GET /api/guides/{guideId}
 */
export const getById = async (guideId) => {
  const res = await axiosClient.get(`/api/guides/${guideId}`)
  return res.data?.data || res.data
}

/**
 * Kiểm tra lịch rảnh của HDV (public)
 * GET /api/guides/{guideId}/availability?startDate=&endDate=
 */
export const checkAvailability = async (guideId, startDate, endDate) => {
  const res = await axiosClient.get(`/api/guides/${guideId}/availability`, {
    params: { startDate, endDate }
  })
  return res.data?.data || res.data
}

/**
 * Danh sách HDV rảnh trong khoảng ngày (public)
 * GET /api/guides/available?startDate=&endDate=
 */
export const getAvailableGuides = async (startDate, endDate) => {
  const res = await axiosClient.get('/api/guides/available', {
    params: { startDate, endDate }
  })
  return res.data?.data || res.data || []
}

// ────────────────────────────────────────────────────────────
// ADMIN GUIDE APIs
// ────────────────────────────────────────────────────────────

/**
 * Lấy tất cả HDV (ADMIN)
 * GET /api/guides
 */
export const getAll = async () => {
  const res = await axiosClient.get('/api/guides')
  console.log('👨‍💼 All guides loaded:', res.data?.data || res.data)
  return res.data?.data || res.data || []
}

/**
 * Tạo HDV mới (ADMIN)
 * POST /api/guides
 */
export const createGuide = async (request) => {
  const formData = new FormData()
  Object.keys(request).forEach(key => {
    if (key !== 'avatarFile') {
      formData.append(key, request[key])
    }
  })
  if (request.avatarFile) {
    formData.append('avatarFile', request.avatarFile)
  }

  const res = await axiosClient.post('/api/guides', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
  console.log('✅ Guide created:', res.data?.data || res.data)
  return res.data?.data || res.data
}

/**
 * Cập nhật HDV (ADMIN)
 * PUT /api/guides/{guideId}
 */
export const updateGuide = async (guideId, request) => {
  const formData = new FormData()
  Object.keys(request).forEach(key => {
    if (key !== 'avatarFile') {
      formData.append(key, request[key])
    }
  })
  if (request.avatarFile) {
    formData.append('avatarFile', request.avatarFile)
  }

  const res = await axiosClient.put(`/api/guides/${guideId}`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
  console.log('✅ Guide updated:', res.data?.data || res.data)
  return res.data?.data || res.data
}

/**
 * Kích hoạt / vô hiệu hóa HDV (ADMIN)
 * PATCH /api/guides/{guideId}/active?isActive=true|false
 */
export const toggleActive = async (guideId, isActive) => {
  const res = await axiosClient.patch(`/api/guides/${guideId}/active`, null, {
    params: { isActive }
  })
  return res.data?.data || res.data
}

// ────────────────────────────────────────────────────────────
// GUIDE SCHEDULE APIs (ADMIN)
// ────────────────────────────────────────────────────────────

/**
 * Xem lịch làm việc của HDV (ADMIN)
 * GET /api/guides/{guideId}/schedules
 */
export const getSchedules = async (guideId) => {
  const res = await axiosClient.get(`/api/guides/${guideId}/schedules`)
  console.log('📅 Guide schedules loaded:', res.data?.data || res.data)
  return res.data?.data || res.data || []
}

/**
 * Thêm lịch làm việc cho HDV (ADMIN)
 * POST /api/guides/{guideId}/schedules
 */
export const addSchedule = async (guideId, request) => {
  const res = await axiosClient.post(`/api/guides/${guideId}/schedules`, request)
  console.log('✅ Schedule added:', res.data?.data || res.data)
  return res.data?.data || res.data
}

/**
 * Xóa lịch làm việc (ADMIN)
 * DELETE /api/guides/{guideId}/schedules/{scheduleId}
 */
export const deleteSchedule = async (guideId, scheduleId) => {
  const res = await axiosClient.delete(`/api/guides/${guideId}/schedules/${scheduleId}`)
  console.log('✅ Schedule deleted:', res.data)
  return res.data?.data || res.data
}
