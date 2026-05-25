import axios from 'axios'
import { TOKEN_KEY, REFRESH_TOKEN_KEY } from '@/constants/appConstants'
import { AUTH } from '@/constants/apiEndpoints'

const axiosClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '',
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
})

// ── Request interceptor: đính kèm JWT ──────────────────────
axiosClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem(TOKEN_KEY)
    if (token) config.headers.Authorization = `Bearer ${token}`
    
    // Log review requests
    if (config.url.includes('/api/reviews')) {
      console.log('🔗 Request URL:', config.url);
      console.log('🔗 Request method:', config.method);
      console.log('🔗 Request headers:', config.headers);
      console.log('🔗 Request data:', config.data);
    }
    
    return config
  },
  (error) => Promise.reject(error),
)

// ── Response interceptor: tự động refresh token 401 ────────
let isRefreshing = false
let failedQueue = []

const processQueue = (error, token = null) => {
  failedQueue.forEach((prom) => (error ? prom.reject(error) : prom.resolve(token)))
  failedQueue = []
}

axiosClient.interceptors.response.use(
  (response) => {
    // Log review requests
    if (response.config.url.includes('/api/reviews')) {
      console.log('✅ Response status:', response.status);
      console.log('✅ Response data:', response.data);
    }
    return response
  },
  async (error) => {
    // Log review errors
    if (error.config.url.includes('/api/reviews')) {
      console.error('❌ Response error status:', error.response?.status);
      console.error('❌ Response error data:', error.response?.data);
    }
    
    const original = error.config

    if (error.response?.status === 401 && !original._retry) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject })
        })
          .then((token) => {
            original.headers.Authorization = `Bearer ${token}`
            return axiosClient(original)
          })
          .catch((err) => Promise.reject(err))
      }

      original._retry = true
      isRefreshing = true

      const refreshToken = localStorage.getItem(REFRESH_TOKEN_KEY)
      if (!refreshToken) {
        isRefreshing = false
        localStorage.clear()
        window.location.href = '/auth/login'
        return Promise.reject(error)
      }

      try {
        const { data } = await axios.post(AUTH.REFRESH, { refreshToken })
        const newToken = data.data.accessToken
        localStorage.setItem(TOKEN_KEY, newToken)
        axiosClient.defaults.headers.Authorization = `Bearer ${newToken}`
        processQueue(null, newToken)
        original.headers.Authorization = `Bearer ${newToken}`
        return axiosClient(original)
      } catch (refreshError) {
        processQueue(refreshError, null)
        localStorage.clear()
        window.location.href = '/auth/login'
        return Promise.reject(refreshError)
      } finally {
        isRefreshing = false
      }
    }

    return Promise.reject(error)
  },
)

export default axiosClient