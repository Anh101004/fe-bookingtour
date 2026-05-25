import axiosClient from '@/services/axiosClient';

// Get payment summary by booking
export const getPaymentSummary = async (bookingId) => {
  const res = await axiosClient.get(`/api/payments/booking/${bookingId}/summary`);
  console.log('Payment summary:', res);
  return res.data?.data || res.data;
};

// Get payments by booking
export const getPaymentsByBooking = async (bookingId) => {
  const res = await axiosClient.get(`/api/payments/booking/${bookingId}`);
  return res.data?.data || res.data || [];
};

// Get payment by ID
export const getPaymentById = async (paymentId) => {
  const res = await axiosClient.get(`/api/payments/${paymentId}`);
  return res.data?.data || res.data;
};

// Create payment (customer)
export const createPayment = async (request) => {
  console.log('Creating payment:', request);
  const res = await axiosClient.post('/api/payments', request);
  console.log('Payment created:', res);
  return res.data?.data || res.data;
};

// Get all payments (admin)
export const getAllPayments = async () => {
  const res = await axiosClient.get('/api/payments');
  return res.data?.data || res.data || [];
};

// Get pending payments (admin)
export const getPendingPayments = async () => {
  const res = await axiosClient.get('/api/payments/pending');
  return res.data?.data || res.data || [];
};

// Confirm payment (admin)
export const confirmPayment = async (paymentId, request) => {
  const res = await axiosClient.patch(`/api/payments/${paymentId}/confirm`, request || {});
  return res.data?.data || res.data;
};

// Cancel payment (admin)
export const cancelPayment = async (paymentId) => {
  const res = await axiosClient.patch(`/api/payments/${paymentId}/cancel`);
  return res.data?.data || res.data;
};

// ==================== REFUND ====================

// Create refund (admin)
export const createRefund = async (request) => {
  const res = await axiosClient.post('/api/payments/refunds', request);
  return res.data?.data || res.data;
};

// Process refund (admin)
export const processRefund = async (refundId, approved, note) => {
  const res = await axiosClient.patch(
    `/api/payments/refunds/${refundId}/process?approved=${approved}${note ? `&note=${encodeURIComponent(note)}` : ''}`,
    {}
  );
  return res.data?.data || res.data;
};

// Get pending refunds (admin)
export const getPendingRefunds = async () => {
  const res = await axiosClient.get('/api/payments/refunds/pending');
  return res.data?.data || res.data || [];
};

// Get refunds by booking
export const getRefundsByBooking = async (bookingId) => {
  const res = await axiosClient.get(`/api/payments/refunds/booking/${bookingId}`);
  return res.data?.data || res.data || [];
};
