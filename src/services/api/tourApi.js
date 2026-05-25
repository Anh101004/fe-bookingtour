import axiosClient from '../axiosClient'
import { TOURS } from '@/constants/apiEndpoints'

// ────────────────────────────────────────────────────────────
// PUBLIC TOUR APIs
// ────────────────────────────────────────────────────────────

/**
 * Lấy danh sách tour đang hoạt động (public)
 * GET /api/tours/active
 * @returns {Promise<TourResponse[]>}
 */
export const getAllActiveTours = async () => {
  const res = await axiosClient.get(TOURS.ACTIVE)
  return res.data.data // ApiResponse<TourResponse[]>.data
}

/**
 * Lấy danh sách tour nổi bật (public)
 * GET /api/tours/featured
 * @returns {Promise<TourResponse[]>}
 */
export const getFeaturedTours = async () => {
  const res = await axiosClient.get(TOURS.FEATURED)
  return res.data.data
}

/**
 * Tìm kiếm tour (public)
 * GET /api/tours/search?destination=&minPrice=&maxPrice=&durationDays=
 * @param {{ destination, minPrice, maxPrice, durationDays }} params
 * @returns {Promise<TourResponse[]>}
 */
export const searchTours = async (params) => {
  const res = await axiosClient.get(TOURS.SEARCH, { params })
  return res.data.data
}

/**
 * Lấy tour theo slug (public)
 * GET /api/tours/slug/{slug}
 * @param {string} slug
 * @returns {Promise<TourDetailResponse>}
 */
export const getTourBySlug = async (slug) => {
  const res = await axiosClient.get(TOURS.BY_SLUG(slug))
  return res.data.data
}

/**
 * Lấy tour theo ID (public)
 * GET /api/tours/{tourId}
 * @param {string} tourId
 * @returns {Promise<TourDetailResponse>}
 */
export const getTourById = async (tourId) => {
  try {
    const res = await axiosClient.get(TOURS.BY_ID(tourId))
    console.log('Tour API response:', res)
    return res.data.data || res.data
  } catch (err) {
    console.error('Tour API error:', err)
    throw err
  }
}

/**
 * Lấy lịch trình của tour (public)
 * GET /api/tours/{tourId}/itineraries
 * @param {string} tourId
 * @returns {Promise<TourItineraryResponse[]>}
 */
export const getTourItineraries = async (tourId) => {
  const res = await axiosClient.get(TOURS.ITINERARIES(tourId))
  return res.data.data
}

// ────────────────────────────────────────────────────────────
// ADMIN TOUR APIs
// ────────────────────────────────────────────────────────────

/**
 * Lấy tất cả tour kể cả inactive (ADMIN)
 * GET /api/tours
 * @returns {Promise<TourResponse[]>}
 */
export const getAllTours = async () => {
  const res = await axiosClient.get(TOURS.LIST)
  return res.data.data
}

/**
 * Tạo tour mới (ADMIN)
 * POST /api/tours (multipart/form-data)
 * @param {{ title, slug, description, durationDays, ... }} request
 * @param {File} image - optional
 * @returns {Promise<TourDetailResponse>}
 */
export const createTour = async (request, image) => {
  const formData = new FormData()
  formData.append('request', new Blob([JSON.stringify(request)], { type: 'application/json' }))
  if (image) formData.append('image', image)

  const res = await axiosClient.post(TOURS.CREATE, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
  return res.data.data
}

/**
 * Cập nhật tour (ADMIN)
 * PUT /api/tours/{tourId} (multipart/form-data)
 * @param {string} tourId
 * @param {{ title, slug, ... }} request
 * @param {File} image - optional (không gửi = giữ ảnh cũ)
 * @returns {Promise<TourDetailResponse>}
 */
export const updateTour = async (tourId, request, image) => {
  const formData = new FormData()
  formData.append('request', new Blob([JSON.stringify(request)], { type: 'application/json' }))
  if (image) formData.append('image', image)

  const res = await axiosClient.put(TOURS.UPDATE(tourId), formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
  return res.data.data
}

/**
 * Toggle trạng thái hoạt động của tour (ADMIN)
 * PATCH /api/tours/{tourId}/active?isActive=true
 * @param {string} tourId
 * @param {boolean} isActive
 * @returns {Promise<TourDetailResponse>}
 */
export const toggleTourActive = async (tourId, isActive) => {
  const res = await axiosClient.patch(TOURS.TOGGLE_ACTIVE(tourId), null, {
    params: { isActive },
  })
  return res.data.data
}

/**
 * Toggle tour nổi bật (ADMIN)
 * PATCH /api/tours/{tourId}/featured?isFeatured=true
 * @param {string} tourId
 * @param {boolean} isFeatured
 * @returns {Promise<TourDetailResponse>}
 */
export const toggleTourFeatured = async (tourId, isFeatured) => {
  const res = await axiosClient.patch(TOURS.TOGGLE_FEATURED(tourId), null, {
    params: { isFeatured },
  })
  return res.data.data
}

/**
 * Xóa tour (ADMIN)
 * DELETE /api/tours/{tourId}
 * @param {string} tourId
 */
export const deleteTour = async (tourId) => {
  await axiosClient.delete(TOURS.DELETE(tourId))
}

// ────────────────────────────────────────────────────────────
// ITINERARY APIs
// ────────────────────────────────────────────────────────────

/**
 * Thêm lịch trình mới (ADMIN)
 * POST /api/tours/{tourId}/itineraries
 * @param {string} tourId
 * @param {{ dayNumber, title, description, meals, accommodation, activities }} request
 * @returns {Promise<TourItineraryResponse>}
 */
export const addItinerary = async (tourId, request) => {
  const res = await axiosClient.post(TOURS.ITINERARIES(tourId), request)
  return res.data.data
}

/**
 * Cập nhật lịch trình (ADMIN)
 * PUT /api/tours/{tourId}/itineraries/{itineraryId}
 * @param {string} tourId
 * @param {string} itineraryId
 * @param {{ dayNumber, title, description, meals, accommodation, activities }} request
 * @returns {Promise<TourItineraryResponse>}
 */
export const updateItinerary = async (tourId, itineraryId, request) => {
  const res = await axiosClient.put(
    `/api/tours/${tourId}/itineraries/${itineraryId}`,
    request
  )
  return res.data.data
}

/**
 * Xóa lịch trình (ADMIN)
 * DELETE /api/tours/{tourId}/itineraries/{itineraryId}
 * @param {string} tourId
 * @param {string} itineraryId
 */
export const deleteItinerary = async (tourId, itineraryId) => {
  await axiosClient.delete(`/api/tours/${tourId}/itineraries/${itineraryId}`)
}

// ────────────────────────────────────────────────────────────
// TOUR TYPE MAPPING APIs
// ────────────────────────────────────────────────────────────

/**
 * Thêm loại tour cho tour (ADMIN)
 * POST /api/tours/{tourId}/types/{typeId}
 * @param {string} tourId
 * @param {string} typeId
 * @returns {Promise<TourDetailResponse>}
 */
export const addTourType = async (tourId, typeId) => {
  const res = await axiosClient.post(TOURS.ADD_TYPE(tourId, typeId))
  return res.data.data
}

/**
 * Xóa loại tour khỏi tour (ADMIN)
 * DELETE /api/tours/{tourId}/types/{typeId}
 * @param {string} tourId
 * @param {string} typeId
 * @returns {Promise<TourDetailResponse>}
 */
export const removeTourType = async (tourId, typeId) => {
  const res = await axiosClient.delete(TOURS.REMOVE_TYPE(tourId, typeId))
  return res.data.data
}
