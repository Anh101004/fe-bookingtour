import axiosClient from '@/services/axiosClient';

// ──── ADMIN ENDPOINTS ────────────────────────────────────────

/**
 * Get all invoices (admin)
 */
export const getAllInvoices = async (params = {}) => {
  try {
    console.log('🔵 API: GET /api/admin/invoices', params);
    const res = await axiosClient.get('/api/admin/invoices', { params });
    console.log('✅ API Response:', res);
    console.log('📦 Response data:', res.data);
    console.log('📦 Response data.data:', res.data?.data);
    const result = res.data?.data || res.data || [];
    console.log('✅ Final result:', result, 'Type:', typeof result, 'Is Array:', Array.isArray(result));
    
    // Validate data structure
    if (Array.isArray(result) && result.length > 0) {
      result.forEach((invoice, idx) => {
        if (!invoice.amount && invoice.amount !== 0) {
          console.warn(`⚠️ Invoice #${idx} (${invoice.invoiceId}) missing amount field`);
        }
        if (!invoice.issuedDate) {
          console.warn(`⚠️ Invoice #${idx} (${invoice.invoiceId}) missing issuedDate field`);
        }
      });
    }
    
    return result;
  } catch (error) {
    console.error('❌ Failed to get all invoices');
    console.error('   Error Message:', error.message);
    console.error('   Error Response:', error.response?.data);
    console.error('   Error Status:', error.response?.status);
    console.error('   Error Config URL:', error.config?.url);
    throw error;
  }
};

/**
 * Get invoices by booking ID (admin)
 */
export const getInvoicesByBooking = async (bookingId) => {
  try {
    const res = await axiosClient.get(`/api/admin/invoices/booking/${bookingId}`);
    return res.data?.data || res.data || [];
  } catch (error) {
    console.error(`Failed to get invoices for booking ${bookingId}:`, error);
    throw error;
  }
};

/**
 * Get invoice details by ID (admin)
 */
export const getInvoiceById = async (invoiceId) => {
  try {
    console.log(`🔵 API: GET /api/admin/invoices/${invoiceId}`);
    const res = await axiosClient.get(`/api/admin/invoices/${invoiceId}`);
    console.log(`✅ Invoice ${invoiceId} fetched:`, res.data);
    const invoice = res.data?.data || res.data;
    
    // Validate fields
    if (!invoice.amount && invoice.amount !== 0) {
      console.warn(`⚠️ Invoice ${invoiceId} missing amount field`);
    }
    if (!invoice.issuedDate) {
      console.warn(`⚠️ Invoice ${invoiceId} missing issuedDate field`);
    }
    
    console.log(`📋 Invoice structure:`, Object.keys(invoice || {}));
    return invoice;
  } catch (error) {
    console.error(`❌ Failed to get invoice ${invoiceId}:`);
    console.error('   Error Message:', error.message);
    console.error('   Error Response:', error.response?.data);
    console.error('   Error Status:', error.response?.status);
    throw error;
  }
};

/**
 * Export invoice as PDF (admin)
 */
export const exportInvoicePdf = async (invoiceId) => {
  try {
    const res = await axiosClient.get(`/api/admin/invoices/${invoiceId}/pdf`, {
      responseType: 'blob'
    });
    return res.data;
  } catch (error) {
    console.error(`Failed to export invoice ${invoiceId} to PDF:`, error);
    throw error;
  }
};

/**
 * Resend invoice email to customer (admin)
 */
export const resendInvoiceEmail = async (invoiceId) => {
  try {
    const res = await axiosClient.post(`/api/admin/invoices/${invoiceId}/resend`);
    return res.data?.data || res.data;
  } catch (error) {
    console.error(`Failed to resend invoice email for ${invoiceId}:`, error);
    throw error;
  }
};

// ──── CUSTOMER ENDPOINTS ─────────────────────────────────────

/**
 * Get customer invoices for a booking
 */
export const getMyInvoicesByBooking = async (bookingId) => {
  try {
    const res = await axiosClient.get(`/api/bookings/${bookingId}/invoices`);
    return res.data?.data || res.data || [];
  } catch (error) {
    console.error(`Failed to get my invoices for booking ${bookingId}:`, error);
    throw error;
  }
};

/**
 * Download invoice as PDF (customer)
 */
export const downloadMyInvoice = async (invoiceId) => {
  try {
    const res = await axiosClient.get(`/api/invoices/${invoiceId}/download`, {
      responseType: 'blob'
    });
    return res.data;
  } catch (error) {
    console.error(`Failed to download invoice ${invoiceId}:`, error);
    throw error;
  }
};

/**
 * Helper function to download blob as file
 */
export const downloadFile = (blob, filename) => {
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  window.URL.revokeObjectURL(url);
  document.body.removeChild(link);
};
