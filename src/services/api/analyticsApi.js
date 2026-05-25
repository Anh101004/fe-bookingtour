import axiosClient from '@/services/axiosClient';

// Get Dashboard Overview
export const getDashboard = async () => {
  try {
    const res = await axiosClient.get('/api/analytics/dashboard');
    return res.data?.data || res.data;
  } catch (err) {
    console.error('❌ Get dashboard error:', err);
    throw err;
  }
};

// Get Booking Statistics
export const getBookingStats = async (from, to) => {
  try {
    const params = new URLSearchParams();
    if (from) params.append('from', from);
    if (to) params.append('to', to);
    
    const res = await axiosClient.get(`/api/analytics/bookings?${params.toString()}`);
    return res.data?.data || res.data;
  } catch (err) {
    console.error('❌ Get booking stats error:', err);
    throw err;
  }
};

// Get Revenue Statistics
export const getRevenueStats = async (from, to) => {
  try {
    const params = new URLSearchParams();
    if (from) params.append('from', from);
    if (to) params.append('to', to);
    
    const res = await axiosClient.get(`/api/analytics/revenue?${params.toString()}`);
    return res.data?.data || res.data;
  } catch (err) {
    console.error('❌ Get revenue stats error:', err);
    throw err;
  }
};

// Get Tour Performance
export const getTourPerformance = async () => {
  try {
    const res = await axiosClient.get('/api/analytics/tours');
    return res.data?.data || res.data;
  } catch (err) {
    console.error('❌ Get tour performance error:', err);
    throw err;
  }
};

// Get Tour Performance by ID
export const getTourPerformanceById = async (tourId) => {
  try {
    const res = await axiosClient.get(`/api/analytics/tours/${tourId}`);
    return res.data?.data || res.data;
  } catch (err) {
    console.error('❌ Get tour performance by ID error:', err);
    throw err;
  }
};

// Get Top Tours
export const getTopTours = async (limit = 5) => {
  try {
    const res = await axiosClient.get(`/api/analytics/tours/top?limit=${limit}`);
    return res.data?.data || res.data;
  } catch (err) {
    console.error('❌ Get top tours error:', err);
    throw err;
  }
};

// Get Guide Statistics
export const getGuideStats = async () => {
  try {
    const res = await axiosClient.get('/api/analytics/guides');
    return res.data?.data || res.data;
  } catch (err) {
    console.error('❌ Get guide stats error:', err);
    throw err;
  }
};

// Get Cost Breakdown
export const getCostBreakdown = async (from, to) => {
  try {
    const params = new URLSearchParams();
    if (from) params.append('from', from);
    if (to) params.append('to', to);
    
    console.log('🔵 GET /api/analytics/costs', { from, to });
    const res = await axiosClient.get(`/api/analytics/costs?${params.toString()}`);
    console.log('✅ Cost breakdown response:', res);
    
    const costData = res.data?.data || res.data;
    console.log('📦 Cost breakdown raw data:', costData);
    console.log('📊 ALL COST API FIELDS:', {
      fields: costData ? Object.keys(costData) : [],
      fullData: costData
    });
    
    // Log specific values for debugging
    if (costData) {
      console.log('💳 Cost Values:', {
        totalHotelCost: costData.totalHotelCost,
        hotelCost: costData.hotelCost,
        hotel_cost: costData.hotel_cost,
        hotelExpense: costData.hotelExpense,
        totalVehicleCost: costData.totalVehicleCost,
        totalGuideCost: costData.totalGuideCost,
        totalOperatingCost: costData.totalOperatingCost,
        totalRevenue: costData.totalRevenue,
        estimatedProfit: costData.estimatedProfit,
      });
      
      console.log('🏨 Hotel Details:', {
        hotelDetailsLength: costData.hotelDetails?.length,
        hotelDetails: costData.hotelDetails,
        hotels: costData.hotels,
        accommodationDetails: costData.accommodationDetails,
      });
      
      // Check if hotel data exists but under different names
      const allKeys = Object.keys(costData);
      const hotelRelatedKeys = allKeys.filter(k => k.toLowerCase().includes('hotel') || k.toLowerCase().includes('accommodation'));
      console.log('🔑 Hotel-related keys in response:', hotelRelatedKeys);
    }
    
    return costData;
  } catch (err) {
    console.error('❌ Get cost breakdown error:', err);
    console.error('❌ Error Response:', err.response?.data);
    console.error('❌ Error Status:', err.response?.status);
    throw err;
  }
};

// Get Cost by Schedule
export const getCostBySchedule = async (scheduleId) => {
  try {
    const res = await axiosClient.get(`/api/analytics/costs/schedule/${scheduleId}`);
    return res.data?.data || res.data;
  } catch (err) {
    console.error('❌ Get cost by schedule error:', err);
    throw err;
  }
};
