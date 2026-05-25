/**
 * Format số tiền VNĐ: 4500000 → "4.500.000 ₫"
 */
export const formatMoney = (amount) =>
  new Intl.NumberFormat('vi-VN').format(amount ?? 0) + ' ₫'

/**
 * Format ngày ISO → "10/04/2026"
 */
export const formatDate = (dateStr) => {
  if (!dateStr) return '—'
  const d = new Date(dateStr)
  return d.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' })
}

/**
 * Format datetime ISO → "10/04/2026 14:30"
 */
export const formatDateTime = (dateStr) => {
  if (!dateStr) return '—'
  const d = new Date(dateStr)
  return d.toLocaleString('vi-VN', {
    day: '2-digit', month: '2-digit', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  })
}

/**
 * Format rating → "4.9 (127 đánh giá)"
 */
export const formatRating = (avg, count) =>
  `${(avg ?? 0).toFixed(1)} (${count ?? 0} đánh giá)`

/**
 * Cắt ngắn chuỗi
 */
export const truncate = (str, len = 80) =>
  str && str.length > len ? str.slice(0, len) + '…' : str