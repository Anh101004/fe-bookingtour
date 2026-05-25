// ────────────────────────────────────────────────────────────
// Tất cả URL API của hệ thống
// ────────────────────────────────────────────────────────────

export const AUTH = {
  REGISTER:        '/api/auth/register',
  LOGIN:           '/api/auth/login',
  REFRESH:         '/api/auth/refresh',
  LOGOUT:          '/api/auth/logout',
  FORGOT_PASSWORD: '/api/auth/forgot-password',
  RESET_PASSWORD:  '/api/auth/reset-password',
  CHANGE_PASSWORD: '/api/auth/change-password',
}

export const USERS = {
  ME:              '/api/users/me',
  ME_AVATAR:       '/api/users/me/avatar',
  ALL:             '/api/users',
  BY_ID:           (id)           => `/api/users/${id}`,
  TOGGLE_ACTIVE:   (id)           => `/api/users/${id}/active`,
  GUIDES:          '/api/users/role/GUIDE', // Lấy tất cả hướng dẫn viên
  ACTIVE_GUIDES:   '/api/users/role/GUIDE/active', // Lấy hướng dẫn viên hoạt động
}

export const TOURS = {
  LIST:                  '/api/tours',
  ACTIVE:                '/api/tours/active',
  FEATURED:              '/api/tours/featured',
  SEARCH:                '/api/tours/search',
  BY_ID:                 (id)           => `/api/tours/${id}`,
  BY_SLUG:               (slug)         => `/api/tours/slug/${slug}`,
  ITINERARIES:           (tourId)       => `/api/tours/${tourId}/itineraries`,
  CREATE:                '/api/tours',
  UPDATE:                (id)           => `/api/tours/${id}`,
  DELETE:                (id)           => `/api/tours/${id}`,
  TOGGLE_ACTIVE:         (id)           => `/api/tours/${id}/active`,
  TOGGLE_FEATURED:       (id)           => `/api/tours/${id}/featured`,
  ADD_TYPE:              (tourId, typeId)   => `/api/tours/${tourId}/types/${typeId}`,
  REMOVE_TYPE:           (tourId, typeId)   => `/api/tours/${tourId}/types/${typeId}`,
}

export const TOUR_TYPES = {
  LIST:                  '/api/tour-types',
  ACTIVE:                '/api/tour-types/active',
  BY_ID:                 (id)           => `/api/tour-types/${id}`,
  BY_SLUG:               (slug)         => `/api/tour-types/slug/${slug}`,
  CREATE:                '/api/tour-types',
  UPDATE:                (id)           => `/api/tour-types/${id}`,
  DELETE:                (id)           => `/api/tour-types/${id}`,
  TOGGLE_ACTIVE:         (id)           => `/api/tour-types/${id}/active`,
}

export const FAVORITE_TOURS = {
  ADD:                   '/api/v1/favorites',
  REMOVE:                (tourId)       => `/api/v1/favorites/${tourId}`,
  TOGGLE:                (tourId)       => `/api/v1/favorites/${tourId}/toggle`,
  LIST:                  '/api/v1/favorites',
  ALL:                   '/api/v1/favorites/all',
  CHECK:                 (tourId)       => `/api/v1/favorites/${tourId}/check`,
  COUNT:                 (tourId)       => `/api/v1/favorites/${tourId}/count`,
}

export const SCHEDULES = {
  // Public endpoints
  ALL_TOURS:             (tourId)       => `/api/v1/tours/${tourId}/schedules`,
  AVAILABLE:             (tourId)       => `/api/v1/tours/${tourId}/schedules/available`,
  BY_ID:                 (id)           => `/api/v1/schedules/${id}`,
  VEHICLES:              (scheduleId)   => `/api/v1/schedules/${scheduleId}/vehicles`,
  HOTELS:                (scheduleId)   => `/api/v1/schedules/${scheduleId}/hotels`,
  GUIDE:                 (scheduleId)   => `/api/v1/schedules/${scheduleId}/guide`,
  
  // Admin endpoints - Schedule
  LIST:                  '/api/v1/admin/schedules',
  BY_STATUS:             (status)       => `/api/v1/admin/schedules?status=${status}`,
  BY_GUIDE:              (guideId)      => `/api/v1/admin/schedules?guideId=${guideId}`,
  CREATE:                '/api/v1/admin/schedules',
  UPDATE:                (id)           => `/api/v1/admin/schedules/${id}`,
  UPDATE_STATUS:         (id, status)   => `/api/v1/admin/schedules/${id}/status?status=${status}`,
  DELETE:                (id)           => `/api/v1/admin/schedules/${id}`,
  
  // Admin endpoints - Vehicles
  ADD_VEHICLE:           (scheduleId)   => `/api/v1/admin/schedules/${scheduleId}/vehicles`,
  UPDATE_VEHICLE:        (scheduleId, id) => `/api/v1/admin/schedules/${scheduleId}/vehicles/${id}`,
  REMOVE_VEHICLE:        (scheduleId, id) => `/api/v1/admin/schedules/${scheduleId}/vehicles/${id}`,
  
  // Admin endpoints - Hotels
  ADD_HOTEL:             (scheduleId)   => `/api/v1/admin/schedules/${scheduleId}/hotels`,
  UPDATE_HOTEL:          (scheduleId, id) => `/api/v1/admin/schedules/${scheduleId}/hotels/${id}`,
  CONFIRM_HOTEL:         (scheduleId, id, confirmed) => `/api/v1/admin/schedules/${scheduleId}/hotels/${id}/confirm?confirmed=${confirmed}`,
  REMOVE_HOTEL:          (scheduleId, id) => `/api/v1/admin/schedules/${scheduleId}/hotels/${id}`,
}

export const BOOKINGS = {
  CREATE:          '/api/bookings',
  MY_LIST:         '/api/bookings/my',
  BY_ID:           (id)           => `/api/bookings/${id}`,
  CANCEL:          (id)           => `/api/bookings/${id}/cancel`,
  ALL:             '/api/bookings',         // ADMIN
}

export const PAYMENTS = {
  CREATE:          '/api/payments',
  BY_BOOKING:      (bookingId)    => `/api/bookings/${bookingId}/payments`,
  BY_ID:           (id)           => `/api/payments/${id}`,
  CONFIRM:         (id)           => `/api/payments/${id}/confirm`,
}

export const REVIEWS = {
  BY_TOUR:         (tourId)       => `/api/tours/${tourId}/reviews`,
  CREATE:          '/api/reviews',
  BY_ID:           (id)           => `/api/reviews/${id}`,
  UPDATE:          (id)           => `/api/reviews/${id}`,
  DELETE:          (id)           => `/api/reviews/${id}`,
}

export const HOTELS = {
  LIST:            '/api/hotels',
  ACTIVE:          '/api/hotels/active',
  SEARCH:          '/api/hotels/search',
  BY_ID:           (id)           => `/api/hotels/${id}`,
  ROOMS:           (hotelId)      => `/api/hotels/${hotelId}/rooms`,
  AVAILABLE_ROOMS: (hotelId)      => `/api/hotels/${hotelId}/rooms/available`,
}

export const VEHICLES = {
  LIST:            '/api/vehicles',
  ACTIVE:          '/api/vehicles/active',
  SEARCH:          '/api/vehicles/search',
  BY_ID:           (id)           => `/api/vehicles/${id}`,
}

export const NOTIFICATIONS = {
  MY_LIST:         '/api/notifications',
  MARK_READ:       (id)           => `/api/notifications/${id}/read`,
  MARK_ALL_READ:   '/api/notifications/read-all',
  UNREAD_COUNT:    '/api/notifications/unread-count',
}

export const ANALYTICS = {
  OVERVIEW:        '/api/analytics/overview',
  REVENUE:         '/api/analytics/revenue',
  TOP_TOURS:       '/api/analytics/top-tours',
}