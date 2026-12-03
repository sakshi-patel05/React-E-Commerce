import axios from 'axios'

// Backend ka base URL. Deploy karte waqt .env me VITE_API_URL badal dena.
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
})

// Login ke baad jo token save hua hai wo har request ke saath bhejo
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// Token expire / invalid ho gaya to apne aap logout kar do
api.interceptors.response.use(
  (res) => res,
  (error) => {
    const hadToken = !!error.config?.headers?.Authorization
    if (error.response?.status === 401 && hadToken) {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      window.dispatchEvent(new Event('auth-changed'))
    }
    return Promise.reject(error)
  }
)

export default api
