import axiosClient from '../axiosClient'
import { SCHEDULES } from '@/constants/apiEndpoints'

// ────────────────────────────────────────────────────────────
// PUBLIC SCHEDULE APIs
// ────────────────────────────────────────────────────────────

/**
 * Lấy tất cả lịch của 1 tour (public)
 * GET /api/v1/tours/{tourId}/schedules
 */
export const getByTourId = async (tourId) => {
  try {
    const res = await axiosClient.get(SCHEDULES.ALL_TOURS(tourId))
    console.log('📅 All schedules loaded:', res.data?.data || res.data)
    return res.data?.data || res.data || []
  } catch (err) {
    console.error('❌ All schedules error:', err)
    throw err
  }
}

/**
 * Lấy lịch còn chỗ của tour (public)
 * GET /api/v1/tours/{tourId}/schedules/available
 */
export const getAvailableByTourId = async (tourId) => {
  try {
    const res = await axiosClient.get(SCHEDULES.AVAILABLE(tourId))
    console.log('📅 Schedule API full response:', res)
    console.log('📅 res.data:', res.data)
    console.log('📅 res.data.data:', res.data?.data)
    
    // Handle ApiResponse wrapper: { success, code, message, data: [...] }
    const schedules = res.data?.data || res.data || []
    console.log('📅 Final schedules:', schedules)
    return Array.isArray(schedules) ? schedules : []
  } catch (err) {
    console.error('❌ Schedule API error:', err)
    throw err
  }
}

/**
 * Lấy chi tiết 1 lịch (public)
 * GET /api/v1/schedules/{scheduleId}
 */
export const getById = async (scheduleId) => {
  try {
    const res = await axiosClient.get(SCHEDULES.BY_ID(scheduleId))
    const data = res.data?.data || res.data
    console.log('📅 Schedule detail FULL response:', res.data)
    console.log('📅 Schedule detail data:', data)
    console.log('📅 Data keys:', data ? Object.keys(data) : 'N/A')
    console.log('🏨 Hotels in schedule:', data?.hotels)
    console.log('🏨 Schedule hotels (alt):', data?.scheduleHotels)
    console.log('🏨 All data:', JSON.stringify(data, null, 2))
    return data
  } catch (err) {
    console.error('❌ Failed to load schedule details:', err)
    throw err
  }
}

/**
 * Lấy danh sách phương tiện của lịch (public)
 * GET /api/v1/schedules/{scheduleId}/vehicles
 */
export const getVehiclesByScheduleId = async (scheduleId) => {
  try {
    const res = await axiosClient.get(SCHEDULES.VEHICLES(scheduleId))
    console.log('🚗 Full Vehicles API response:', res)
    console.log('🚗 res.data:', res.data)
    console.log('🚗 res.data.data:', res.data?.data)
    // Handle both wrapped { data: [...] } and direct [...] responses
    const vehicles = res.data?.data || res.data || []
    console.log('🚗 Final vehicles:', vehicles)
    return Array.isArray(vehicles) ? vehicles : []
  } catch (err) {
    console.error('❌ Failed to load schedule vehicles:', err)
    return []
  }
}

/**
 * Lấy danh sách khách sạn của lịch (public)
 * GET /api/v1/schedules/{scheduleId}/hotels
 */
export const getHotelsByScheduleId = async (scheduleId) => {
  try {
    const res = await axiosClient.get(SCHEDULES.HOTELS(scheduleId))
    console.log('🏨 Full Hotels API response:', res)
    console.log('🏨 res.data:', res.data)
    console.log('🏨 res.data.data:', res.data?.data)
    // Handle both wrapped { data: [...] } and direct [...] responses
    const hotels = res.data?.data || res.data || []
    console.log('🏨 Final hotels:', hotels)
    return Array.isArray(hotels) ? hotels : []
  } catch (err) {
    console.error('❌ Failed to load schedule hotels:', err)
    return []
  }
}

// ────────────────────────────────────────────────────────────
// ADMIN SCHEDULE APIs
// ────────────────────────────────────────────────────────────

/**
 * Lấy tất cả lịch (ADMIN)
 * GET /api/v1/admin/schedules
 */
export const getAllSchedules = async () => {
  const res = await axiosClient.get(SCHEDULES.LIST)
  console.log('📅 getAllSchedules response:', res.data)
  return res.data?.data || res.data || []
}

/**
 * Lấy lịch theo trạng thái (ADMIN)
 * GET /api/v1/admin/schedules?status={status}
 */
export const getSchedulesByStatus = async (status) => {
  const res = await axiosClient.get(SCHEDULES.BY_STATUS(status))
  return res.data?.data || res.data || []
}

/**
 * Lấy lịch của hướng dẫn viên (ADMIN)
 * GET /api/v1/admin/schedules?guideId={guideId}
 */
export const getSchedulesByGuideId = async (guideId) => {
  const res = await axiosClient.get(SCHEDULES.BY_GUIDE(guideId))
  return res.data?.data || res.data || []
}

/**
 * Tạo lịch mới (ADMIN)
 * POST /api/v1/admin/schedules
 */
export const createSchedule = async (request) => {
  const res = await axiosClient.post(SCHEDULES.CREATE, request)
  console.log('✅ Schedule created:', res.data)
  return res.data?.data || res.data
}

/**
 * Cập nhật lịch (ADMIN)
 * PUT /api/v1/admin/schedules/{scheduleId}
 */
export const updateSchedule = async (scheduleId, request) => {
  const res = await axiosClient.put(SCHEDULES.UPDATE(scheduleId), request)
  console.log('✅ Schedule updated:', res.data)
  return res.data?.data || res.data
}

/**
 * Cập nhật trạng thái lịch (ADMIN)
 * PUT /api/v1/admin/schedules/{scheduleId}/status?status=STATUS
 */
export const updateScheduleStatus = async (scheduleId, status) => {
  const res = await axiosClient.put(
    SCHEDULES.UPDATE_STATUS(scheduleId, status)
  )
  console.log('✅ Schedule status updated:', res.data)
  return res.data?.data || res.data
}

/**
 * Xóa lịch (ADMIN)
 * DELETE /api/v1/admin/schedules/{scheduleId}
 */
export const deleteSchedule = async (scheduleId) => {
  const res = await axiosClient.delete(SCHEDULES.DELETE(scheduleId))
  console.log('✅ Schedule deleted:', res.data)
  return res.data
}

// ────────────────────────────────────────────────────────────
// SCHEDULE VEHICLE APIs (ADMIN)
// ────────────────────────────────────────────────────────────

/**
 * Thêm phương tiện cho lịch (ADMIN)
 * POST /api/v1/admin/schedules/{scheduleId}/vehicles
 */
export const addVehicleToSchedule = async (scheduleId, request) => {
  const res = await axiosClient.post(
    SCHEDULES.ADD_VEHICLE(scheduleId),
    request
  )
  console.log('✅ Vehicle added to schedule:', res.data)
  return res.data?.data || res.data
}

/**
 * Cập nhật phương tiện cho lịch (ADMIN)
 * PUT /api/v1/admin/schedules/{scheduleId}/vehicles/{id}
 */
export const updateVehicleInSchedule = async (scheduleId, vehicleId, request) => {
  const res = await axiosClient.put(
    SCHEDULES.UPDATE_VEHICLE(scheduleId, vehicleId),
    request
  )
  console.log('✅ Vehicle updated in schedule:', res.data)
  return res.data?.data || res.data
}

/**
 * Xóa phương tiện khỏi lịch (ADMIN)
 * DELETE /api/v1/admin/schedules/{scheduleId}/vehicles/{id}
 */
export const removeVehicleFromSchedule = async (scheduleId, vehicleId) => {
  const res = await axiosClient.delete(
    SCHEDULES.REMOVE_VEHICLE(scheduleId, vehicleId)
  )
  console.log('✅ Vehicle removed from schedule:', res.data)
  return res.data
}

// ────────────────────────────────────────────────────────────
// SCHEDULE HOTEL APIs (ADMIN)
// ────────────────────────────────────────────────────────────

/**
 * Thêm khách sạn cho lịch (ADMIN)
 * POST /api/v1/admin/schedules/{scheduleId}/hotels
 */
export const addHotelToSchedule = async (scheduleId, request) => {
  const res = await axiosClient.post(
    SCHEDULES.ADD_HOTEL(scheduleId),
    request
  )
  console.log('✅ Hotel added to schedule:', res.data)
  return res.data?.data || res.data
}

/**
 * Cập nhật khách sạn của lịch (ADMIN)
 * PUT /api/v1/admin/schedules/{scheduleId}/hotels/{id}
 */
export const updateHotelInSchedule = async (scheduleId, hotelId, request) => {
  const res = await axiosClient.put(
    SCHEDULES.UPDATE_HOTEL(scheduleId, hotelId),
    request
  )
  console.log('✅ Hotel updated in schedule:', res.data)
  return res.data?.data || res.data
}

/**
 * Xác nhận khách sạn của lịch (ADMIN)
 * PUT /api/v1/admin/schedules/{scheduleId}/hotels/{id}/confirm?confirmed=true/false
 */
export const confirmHotelInSchedule = async (scheduleId, hotelId, confirmed) => {
  const res = await axiosClient.put(
    SCHEDULES.CONFIRM_HOTEL(scheduleId, hotelId, confirmed)
  )
  console.log('✅ Hotel confirmation updated in schedule:', res.data)
  return res.data?.data || res.data
}

/**
 * Xóa khách sạn khỏi lịch (ADMIN)
 * DELETE /api/v1/admin/schedules/{scheduleId}/hotels/{id}
 */
export const removeHotelFromSchedule = async (scheduleId, hotelId) => {
  const res = await axiosClient.delete(
    SCHEDULES.REMOVE_HOTEL(scheduleId, hotelId)
  )
  console.log('✅ Hotel removed from schedule:', res.data)
  return res.data
}
