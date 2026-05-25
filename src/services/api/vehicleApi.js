import axiosClient from '../axiosClient'
import { VEHICLES } from '../../constants/apiEndpoints'

/**
 * Lấy danh sách phương tiện đang hoạt động (public)
 * GET /api/vehicles/active
 */
export const getAllActive = async () => {
  try {
    const res = await axiosClient.get(VEHICLES.ACTIVE)
    console.log('🚗 Active vehicles loaded:', res.data?.data || res.data)
    return res.data?.data || res.data || []
  } catch (err) {
    console.error('❌ Failed to load active vehicles:', err)
    throw err
  }
}

/**
 * Lấy danh sách tất cả phương tiện
 * GET /api/vehicles
 */
export const getAll = async () => {
  try {
    const res = await axiosClient.get(VEHICLES.LIST)
    console.log('🚗 Vehicles loaded:', res.data?.data || res.data)
    return res.data?.data || res.data || []
  } catch (err) {
    console.error('❌ Failed to load vehicles:', err)
    throw err
  }
}

/**
 * Lấy chi tiết phương tiện
 * GET /api/vehicles/{vehicleId}
 */
export const getById = async (vehicleId) => {
  try {
    const res = await axiosClient.get(VEHICLES.BY_ID(vehicleId))
    console.log('🚗 Vehicle loaded:', res.data?.data || res.data)
    return res.data?.data || res.data
  } catch (err) {
    console.error('❌ Failed to load vehicle:', err)
    throw err
  }
}

/**
 * Tìm kiếm phương tiện
 * GET /api/vehicles/search?type=&capacity=
 */
export const search = async (type, capacity) => {
  try {
    const params = {}
    if (type) params.type = type
    if (capacity) params.capacity = capacity
    const res = await axiosClient.get(VEHICLES.SEARCH, { params })
    console.log('🚗 Vehicles search result:', res.data?.data || res.data)
    return res.data?.data || res.data || []
  } catch (err) {
    console.error('❌ Failed to search vehicles:', err)
    throw err
  }
}
