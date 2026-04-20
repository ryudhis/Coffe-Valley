import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
})

export const authAPI = {
  login: (user_id: string, password: string) =>
    api.post('/auth/login', { user_id, password }),
  logout: () => api.post('/auth/logout'),
  me: () => api.get('/auth/me'),
}

export interface Bean {
  bean_id: number
  name: string
  description: string
  price_per_unit: number
}

export interface DailyBeanDetail {
  bean_id: number
  name: string
  description: string
  sale_price: number
  price_per_unit: number
  featured_date: string
}

export const beansAPI = {
  getDaily: () => api.get<{ bean: DailyBeanDetail | null }>('/beans/daily'),
  getAll: () => api.get<{ beans: Bean[] }>('/beans'),
}

export interface Distributor {
  distributor_id: number
  name: string
  city: string
  state: string
  country: string
  phone: string
  email: string
}

export type DistributorInput = Omit<Distributor, 'distributor_id'>

export const distributorsAPI = {
  getAll: () => api.get<{ distributors: Distributor[] }>('/distributors'),
  create: (data: DistributorInput) =>
    api.post<{ distributor: Distributor }>('/distributors', data),
  update: (id: number, data: DistributorInput) =>
    api.put<{ distributor: Distributor }>(`/distributors/${id}`, data),
}

export interface Upload {
  document_id: number
  title: string
  author: string
  file_url: string
  uploaded_at: string
}

export const uploadsAPI = {
  getAll: () => api.get<{ uploads: Upload[] }>('/uploads'),
  create: (formData: FormData) =>
    api.post<{ upload: Upload }>('/uploads', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
}

export default api
