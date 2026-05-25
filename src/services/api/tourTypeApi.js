import axiosClient from '../axiosClient'
import { TOUR_TYPES } from '@/constants/apiEndpoints'

// ────────────────────────────────────────────────────────────
// TOUR TYPE APIs (public + admin)
// ────────────────────────────────────────────────────────────

/**
 * Lấy danh sách loại tour đang hoạt động (public)
 * GET /api/tour-types/active
 * @returns {Promise<TourTypeResponse[]>}
 */
export const getAllActiveTourTypes = async () => {
  const res = await axiosClient.get(TOUR_TYPES.ACTIVE)
  return res.data.data
}

/**
 * Lấy loại tour theo slug (public)
 * GET /api/tour-types/slug/{slug}
 * @param {string} slug
 * @returns {Promise<TourTypeResponse>}
 */
export const getTourTypeBySlug = async (slug) => {
  const res = await axiosClient.get(TOUR_TYPES.BY_SLUG(slug))
  return res.data.data
}

/**
 * Lấy loại tour theo ID (public)
 * GET /api/tour-types/{typeId}
 * @param {string} typeId
 * @returns {Promise<TourTypeResponse>}
 */
export const getTourTypeById = async (typeId) => {
  const res = await axiosClient.get(TOUR_TYPES.BY_ID(typeId))
  return res.data.data
}

/**
 * Lấy tất cả loại tour kể cả inactive (ADMIN)
 * GET /api/tour-types
 * @returns {Promise<TourTypeResponse[]>}
 */
export const getAllTourTypes = async () => {
  const res = await axiosClient.get(TOUR_TYPES.LIST)
  return res.data.data
}

/**
 * Tạo loại tour mới (ADMIN)
 * POST /api/tour-types
 * @param {{ name, slug, description, displayOrder, icon, isActive }} request
 * @returns {Promise<TourTypeResponse>}
 */
export const createTourType = async (request) => {
  const res = await axiosClient.post(TOUR_TYPES.CREATE, request)
  return res.data.data
}

/**
 * Cập nhật loại tour (ADMIN)
 * PUT /api/tour-types/{typeId}
 * @param {string} typeId
 * @param {{ name, slug, description, displayOrder, icon, isActive }} request
 * @returns {Promise<TourTypeResponse>}
 */
export const updateTourType = async (typeId, request) => {
  const res = await axiosClient.put(TOUR_TYPES.UPDATE(typeId), request)
  return res.data.data
}

/**
 * Xóa loại tour (ADMIN)
 * DELETE /api/tour-types/{typeId}
 * @param {string} typeId
 */
export const deleteTourType = async (typeId) => {
  await axiosClient.delete(TOUR_TYPES.DELETE(typeId))
}

/**
 * Toggle trạng thái hoạt động của loại tour (ADMIN)
 * PATCH /api/tour-types/{typeId}/active?isActive=true
 * @param {string} typeId
 * @param {boolean} isActive
 * @returns {Promise<TourTypeResponse>}
 */
export const toggleTourTypeActive = async (typeId, isActive) => {
  const res = await axiosClient.patch(TOUR_TYPES.TOGGLE_ACTIVE(typeId), null, {
    params: { isActive },
  })
  return res.data.data
}
