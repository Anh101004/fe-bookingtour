// API Base URL
export const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8080/api';

// Auth Endpoints
export const AUTH_ENDPOINTS = {
  REGISTER: '/auth/register',
  LOGIN: '/auth/login',
  LOGOUT: '/auth/logout',
  REFRESH: '/auth/refresh',
  FORGOT_PASSWORD: '/auth/forgot-password',
  RESET_PASSWORD: '/auth/reset-password',
  CHANGE_PASSWORD: '/auth/change-password',
};

// User Endpoints
export const USER_ENDPOINTS = {
  GET_ME: '/users/me',
  UPDATE_ME: '/users/me',
  UPLOAD_AVATAR: '/users/me/avatar',
  GET_ALL: '/users',
  GET_BY_ID: '/users/:userId',
  TOGGLE_ACTIVE: '/users/:userId/active',
};

// Tour Endpoints
export const TOUR_ENDPOINTS = {
  GET_ALL: '/tours',
  GET_BY_ID: '/tours/:id',
  SEARCH: '/tours/search',
};

// Booking Endpoints
export const BOOKING_ENDPOINTS = {
  GET_MY_BOOKINGS: '/bookings/my',
  CREATE: '/bookings',
  GET_BY_ID: '/bookings/:id',
  UPDATE: '/bookings/:id',
  CANCEL: '/bookings/:id/cancel',
};
