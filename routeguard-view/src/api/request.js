import axios from 'axios'

const request = axios.create({
  baseURL: '/api/rg',
  timeout: 60000
})

// 响应拦截器
request.interceptors.response.use(
  response => response.data,
  error => {
    console.error('API Error:', error)
    return Promise.reject(error)
  }
)

export default request