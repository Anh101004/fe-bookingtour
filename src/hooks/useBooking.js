import { useState, useCallback } from 'react';
import * as bookingApi from '@/services/api/bookingApi';
import * as paymentApi from '@/services/api/paymentApi';

/**
 * Hook for managing bookings and payments
 * Usage:
 *   const { bookings, loading, createBooking, getPaymentSummary } = useBooking();
 */
export default function useBooking() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Load all user bookings
  const loadBookings = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await bookingApi.getMyBookings();
      setBookings(data || []);
    } catch (err) {
      console.error('Failed to load bookings:', err);
      setError(err.message);
      setBookings([]);
    } finally {
      setLoading(false);
    }
  }, []);

  // Get single booking
  const getBooking = useCallback(async (bookingId) => {
    try {
      const data = await bookingApi.getMyBookingById(bookingId);
      return data;
    } catch (err) {
      console.error('Failed to get booking:', err);
      setError(err.message);
      return null;
    }
  }, []);

  // Create new booking
  const createBooking = useCallback(async (bookingRequest) => {
    try {
      setLoading(true);
      setError(null);
      const booking = await bookingApi.createBooking(bookingRequest);
      
      // Add to local list
      setBookings(prev => [...prev, booking]);
      
      return booking;
    } catch (err) {
      console.error('Failed to create booking:', err);
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Request cancellation
  const requestCancellation = useCallback(async (bookingId, reason) => {
    try {
      const response = await bookingApi.requestCancellation(bookingId, {
        reason: reason
      });
      return response;
    } catch (err) {
      console.error('Failed to request cancellation:', err);
      setError(err.message);
      throw err;
    }
  }, []);

  // Get payment summary for booking
  const getPaymentSummary = useCallback(async (bookingId) => {
    try {
      const summary = await paymentApi.getPaymentSummary(bookingId);
      return summary;
    } catch (err) {
      console.error('Failed to get payment summary:', err);
      setError(err.message);
      return null;
    }
  }, []);

  // Get payment history for booking
  const getPayments = useCallback(async (bookingId) => {
    try {
      const payments = await paymentApi.getPaymentsByBooking(bookingId);
      return payments;
    } catch (err) {
      console.error('Failed to get payments:', err);
      setError(err.message);
      return [];
    }
  }, []);

  // Create payment
  const createPayment = useCallback(async (paymentRequest) => {
    try {
      setLoading(true);
      setError(null);
      const payment = await paymentApi.createPayment(paymentRequest);
      return payment;
    } catch (err) {
      console.error('Failed to create payment:', err);
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Get refunds for booking
  const getRefunds = useCallback(async (bookingId) => {
    try {
      const refunds = await paymentApi.getRefundsByBooking(bookingId);
      return refunds;
    } catch (err) {
      console.error('Failed to get refunds:', err);
      setError(err.message);
      return [];
    }
  }, []);

  return {
    // State
    bookings,
    loading,
    error,

    // Booking methods
    loadBookings,
    getBooking,
    createBooking,
    requestCancellation,

    // Payment methods
    getPaymentSummary,
    getPayments,
    createPayment,
    getRefunds
  };
}
