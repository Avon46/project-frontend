import axios from 'axios'
import router from '@/router'

export const axiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080',
})

axiosInstance.interceptors.request.use((config) => {
  const token = localStorage.getItem('accessToken')

  if (token && token !== 'undefined') {
    config.headers.Authorization = token.startsWith('Bearer ') ? token : `Bearer ${token}`
  }


  return config
})

axiosInstance.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401 || error.response?.status === 403) {
      localStorage.removeItem('accessToken')
      localStorage.removeItem('tokenType')
      localStorage.removeItem('cathayNo')

      await router.push('/login')
    }

    return Promise.reject(error)
  },
)
