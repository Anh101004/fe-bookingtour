import axiosClient from '../axiosClient'
import { FAVORITE_TOURS } from '@/constants/apiEndpoints'

// ────────────────────────────────────────────────────────────
// FAVORITE TOUR APIs (requires auth)
// ────────────────────────────────────────────────────────────

/**
 * Thêm tour vào yêu thích
 * POST /api/v1/favorites
 * @param {string} tourId
 * @returns {Promise<FavoriteTourResponse>}
 */
export const addFavorite = async (tourId) => {
  const res = await axiosClient.post(FAVORITE_TOURS.ADD, { tourId })
  return res.data.data
}

/**
 * Xóa tour khỏi yêu thích
 * DELETE /api/v1/favorites/{tourId}
 * @param {string} tourId
 */
export const removeFavorite = async (tourId) => {
  await axiosClient.delete(FAVORITE_TOURS.REMOVE(tourId))
}

/**
 * Toggle yêu thích (thêm nếu chưa có, bỏ nếu đã có)
 * PUT /api/v1/favorites/{tourId}/toggle
 * @param {string} tourId
 * @returns {Promise<{ tourId, isFavorited }>}
 */
export const toggleFavorite = async (tourId) => {
  const res = await axiosClient.put(FAVORITE_TOURS.TOGGLE(tourId))
  return res.data.data
}

/**
 * Lấy danh sách yêu thích có phân trang
 * GET /api/v1/favorites?page=0&size=10
 * @param {{ page, size }} params
 * @returns {Promise<PageResponse<FavoriteTourResponse>>}
 */
export const getFavorites = async (params) => {
  const res = await axiosClient.get(FAVORITE_TOURS.LIST, { params })
  return res.data.data
}

/**
 * Lấy tất cả tour yêu thích (không phân trang)
 * GET /api/v1/favorites/all
 * @returns {Promise<FavoriteTourResponse[]>}
 */
export const getAllFavorites = async () => {
  const res = await axiosClient.get(FAVORITE_TOURS.ALL)
  return res.data.data
}

/**
 * Kiểm tra đã yêu thích tour chưa
 * GET /api/v1/favorites/{tourId}/check
 * @param {string} tourId
 * @returns {Promise<{ tourId, isFavorited, totalFavorites }>}
 */
export const checkFavorite = async (tourId) => {
  const res = await axiosClient.get(FAVORITE_TOURS.CHECK(tourId))
  return res.data.data
}

/**
 * Đếm lượt yêu thích của tour (public, không yêu cầu auth)
 * GET /api/v1/favorites/{tourId}/count
 * @param {string} tourId
 * @returns {Promise<{ tourId, count }>}
 */
export const countFavorites = async (tourId) => {
  const res = await axiosClient.get(FAVORITE_TOURS.COUNT(tourId))
  return res.data.data
}
