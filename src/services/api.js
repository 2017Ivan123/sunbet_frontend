// services/api.js
import axios from 'axios'

// http://localhost:5000/api
// https://sunbett.com/api
// http://77.216.150.186/api
// Create axios instance
// '/api' = same-origin: nginx ina-proxy /api -> 127.0.0.1:5000/api.
// Hii inafanya kazi kwa localhost, IP na domain bila kubadilisha code.
const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',   
    'Accept': 'application/json',
  },
})

// Request interceptor - add auth token

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('access_token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Response interceptor - handle errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const url = String(error.config?.url || '')
    // Usiruke ukurasa kwa 401 ya login/register — ionyeshe message ya error.
    const isAuthRequest = /\/auth\/(login|register|refresh|forgot-password|reset-password|change-password)/.test(url)

    if (error.response?.status === 401 && !isAuthRequest) {
      localStorage.removeItem('access_token')
      localStorage.removeItem('refresh_token')
      window.location.href = '/'
    }
    return Promise.reject(error)
  }
)

export default api