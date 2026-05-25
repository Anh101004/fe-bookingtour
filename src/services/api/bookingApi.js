import axiosClient from '@/services/axiosClient';

// Create booking
export const createBooking = async (request) => {
  console.log('Creating booking:', request);
  try {
    const res = await axiosClient.post('/api/bookings', request);
    console.log('✅ Booking created:', res);
    return res.data?.data || res.data;
  } catch (err) {
    console.error('❌ Booking API error:', err.response?.status, err.response?.data);
    throw err;
  }
};

// Get my bookings
export const getMyBookings = async () => {
  const res = await axiosClient.get('/api/bookings/my');
  return res.data?.data || res.data || [];
};

// Get my booking by ID
export const getMyBookingById = async (bookingId) => {
  const res = await axiosClient.get(`/api/bookings/my/${bookingId}`);
  return res.data?.data || res.data;
};

// Request cancellation
export const requestCancellation = async (bookingId, request) => {
  const res = await axiosClient.post(`/api/bookings/${bookingId}/cancel-request`, request);
  return res.data?.data || res.data;
};

// Get all bookings (admin)
export const getAllBookings = async () => {
  const res = await axiosClient.get('/api/bookings');
  return res.data?.data || res.data || [];
};

// Get bookings by status (admin)
export const getBookingsByStatus = async (status) => {
  const res = await axiosClient.get(`/api/bookings/status/${status}`);
  return res.data?.data || res.data || [];
};

// Get booking by schedule (admin)
export const getBookingsBySchedule = async (scheduleId) => {
  const res = await axiosClient.get(`/api/bookings/schedule/${scheduleId}`);
  return res.data?.data || res.data || [];
};

// Get bookings by user (admin)
export const getBookingsByUser = async (userId) => {
  const res = await axiosClient.get(`/api/bookings/user/${userId}`);
  return res.data?.data || res.data || [];
};

// Get booking by ID (admin)
export const getBookingById = async (bookingId) => {
  const res = await axiosClient.get(`/api/bookings/${bookingId}`);
  return res.data?.data || res.data;
};

// Update booking status (admin)
export const updateBookingStatus = async (bookingId, status) => {
  const res = await axiosClient.patch(`/api/bookings/${bookingId}/status?status=${status}`);
  return res.data?.data || res.data;
};

// Cancel booking by admin
export const cancelBookingByAdmin = async (bookingId, reason) => {
  const res = await axiosClient.patch(`/api/bookings/${bookingId}/cancel?reason=${encodeURIComponent(reason)}`);
  return res.data?.data || res.data;
};

// Get pending cancellations (admin)
export const getPendingCancellations = async () => {
  const res = await axiosClient.get('/api/bookings/cancellations/pending');
  return res.data?.data || res.data || [];
};

// Review cancellation (admin)
export const reviewCancellation = async (requestId, approved, request) => {
  const res = await axiosClient.patch(
    `/api/bookings/cancellations/${requestId}/review?approved=${approved}`,
    request
  );
  return res.data?.data || res.data;
};
