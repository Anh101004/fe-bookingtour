import axiosClient from '../axiosClient'

/**
 * Lấy đánh giá hiển thị của tour
 * GET /api/reviews/tour/{tourId}
 */
export const getByTourId = async (tourId) => {
  try {
    console.log('📋 Fetching reviews for tour:', tourId);
    const res = await axiosClient.get(`/api/reviews/tour/${tourId}`)
    console.log('📋 Review API response:', res.data)
    return res.data?.data || res.data || []
  } catch (err) {
    console.error('❌ Review API error:', err.response?.status, err.response?.data || err.message)
    throw err
  }
}

/**
 * Lấy chi tiết 1 đánh giá
 * GET /api/reviews/{reviewId}
 */
export const getById = async (reviewId) => {
  const res = await axiosClient.get(`/api/reviews/${reviewId}`)
  return res.data.data
}

/**
 * Tạo đánh giá
 * POST /api/reviews
 */
export const create = async (request) => {
  try {
    console.log('🚀 ReviewAPI.create - Sending request:', JSON.stringify(request, null, 2));
    const res = await axiosClient.post('/api/reviews', request)
    console.log('✅ ReviewAPI.create - Success response:', res.data);
    return res.data.data
  } catch (err) {
    console.error('❌ ReviewAPI.create - Error status:', err.response?.status);
    console.error('❌ ReviewAPI.create - Error data:', err.response?.data);
    console.error('❌ ReviewAPI.create - Error details:', JSON.stringify(err.response?.data, null, 2));
    throw err
  }
}

/**
 * Cập nhật đánh giá
 * PUT /api/reviews/{reviewId}
 */
export const update = async (reviewId, request) => {
  const res = await axiosClient.put(`/api/reviews/${reviewId}`, request)
  return res.data.data
}

/**
 * Xóa đánh giá
 * DELETE /api/reviews/{reviewId}
 */
export const deleteReview = async (reviewId) => {
  const res = await axiosClient.delete(`/api/reviews/${reviewId}`)
  return res.data.data
}

/**
 * Admin: Phản hồi đánh giá
 * POST /api/reviews/{reviewId}/reply
 */
export const addReply = async (reviewId, replyComment) => {
  try {
    console.log('💬 ReviewAPI.addReply - Adding reply to review:', reviewId);
    console.log('💬 ReviewAPI.addReply - Sending comment:', replyComment);
    const res = await axiosClient.post(`/api/reviews/${reviewId}/reply`, { comment: replyComment })
    console.log('✅ ReviewAPI.addReply - Success:', res.data);
    return res.data?.data || res.data
  } catch (err) {
    console.error('❌ ReviewAPI.addReply - Error:', err.response?.status, err.response?.data);
    throw err
  }
}

/**
 * Admin: Xóa phản hồi của đánh giá
 * DELETE /api/reviews/{reviewId}/reply
 */
export const deleteReply = async (reviewId) => {
  try {
    console.log('🗑️ ReviewAPI.deleteReply - Removing reply from review:', reviewId);
    const res = await axiosClient.delete(`/api/reviews/${reviewId}/reply`)
    console.log('✅ ReviewAPI.deleteReply - Success:', res.data);
    return res.data?.data || res.data
  } catch (err) {
    console.error('❌ ReviewAPI.deleteReply - Error:', err.response?.status, err.response?.data);
    throw err
  }
}

/**
 * Admin: Ẩn đánh giá
 * PATCH /api/reviews/{reviewId}/hide
 */
export const hideReview = async (reviewId) => {
  try {
    console.log('👁️ ReviewAPI.hideReview - Hiding review:', reviewId);
    const res = await axiosClient.patch(`/api/reviews/${reviewId}/hide`)
    console.log('✅ ReviewAPI.hideReview - Success:', res.data);
    return res.data?.data || res.data
  } catch (err) {
    console.error('❌ ReviewAPI.hideReview - Error:', err.response?.status, err.response?.data);
    throw err
  }
}

/**
 * Admin: Bỏ ẩn đánh giá
 * PATCH /api/reviews/{reviewId}/unhide
 */
export const unhideReview = async (reviewId) => {
  try {
    console.log('👁️ ReviewAPI.unhideReview - Showing review:', reviewId);
    const res = await axiosClient.patch(`/api/reviews/${reviewId}/unhide`)
    console.log('✅ ReviewAPI.unhideReview - Success:', res.data);
    return res.data?.data || res.data
  } catch (err) {
    console.error('❌ ReviewAPI.unhideReview - Error:', err.response?.status, err.response?.data);
    throw err
  }
}

/**
 * Admin: Chuyển đổi trạng thái hiển thị đánh giá
 * Gọi /hide nếu isHidden=true, gọi /unhide nếu isHidden=false
 */
export const toggleReviewVisibility = async (reviewId, isHidden) => {
  try {
    if (isHidden) {
      return await hideReview(reviewId)
    } else {
      return await unhideReview(reviewId)
    }
  } catch (err) {
    console.error('❌ ReviewAPI.toggleReviewVisibility - Error:', err.response?.status, err.response?.data);
    throw err
  }
}
