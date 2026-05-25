import axiosClient from '../axiosClient'

/**
 * Lấy danh sách khách sạn đang hoạt động (public)
 * GET /api/hotels/active
 */
export const getAllActive = async () => {
  const res = await axiosClient.get('/api/hotels/active')
  return res.data?.data || res.data || []
}

/**
 * Tìm kiếm khách sạn (public)
 * GET /api/hotels/search?city=&starRating=
 */
export const search = async (city, starRating) => {
  const params = {}
  if (city) params.city = city
  if (starRating) params.starRating = starRating
  const res = await axiosClient.get('/api/hotels/search', { params })
  return res.data?.data || res.data || []
}

/**
 * Lấy chi tiết khách sạn (public)
 * GET /api/hotels/{hotelId}
 */
export const getById = async (hotelId) => {
  try {
    const res = await axiosClient.get(`/api/hotels/${hotelId}`)
    console.log('🏨 Hotel loaded:', res.data?.data || res.data)
    return res.data?.data || res.data
  } catch (err) {
    console.error('❌ Failed to load hotel:', err)
    throw err
  }
}

/**
 * Lấy danh sách phòng của khách sạn (public)
 * GET /api/hotels/{hotelId}/rooms
 */
export const getRooms = async (hotelId) => {
  try {
    const res = await axiosClient.get(`/api/hotels/${hotelId}/rooms`)
    console.log('🛏️ Rooms loaded:', res.data?.data || res.data)
    return res.data?.data || res.data || []
  } catch (err) {
    console.error('❌ Failed to load rooms:', err)
    throw err
  }
}

/**
 * Lấy phòng còn trống của khách sạn trong khoảng thời gian (public)
 * GET /api/hotels/{hotelId}/rooms/available?startDate=&endDate=&roomType=
 */
export const getAvailableRooms = async (hotelId, startDate, endDate, roomType = null) => {
  try {
    const params = {}
    if (startDate) params.startDate = startDate
    if (endDate) params.endDate = endDate
    if (roomType) params.roomType = roomType
    const res = await axiosClient.get(`/api/hotels/${hotelId}/rooms/available`, { params })
    console.log('🛏️ Available rooms loaded:', res.data?.data || res.data)
    return res.data?.data || res.data || []
  } catch (err) {
    console.error('❌ Failed to load available rooms:', err)
    throw err
  }
}
