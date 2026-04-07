import apiClient from './client'

export async function fetchBrands() {
  const { data } = await apiClient.get('/brands')
  return data
}

export async function createBrand(payload) {
  const { data } = await apiClient.post('/brands', payload)
  return data
}

export async function deleteBrand(brandId) {
  await apiClient.delete(`/brands/${brandId}`)
}

export async function fetchProducts(params = {}) {
  const { data } = await apiClient.get('/products', { params })
  return data
}

export async function createProduct(payload) {
  const { data } = await apiClient.post('/products', payload)
  return data
}

export async function updateProduct(productId, payload) {
  const { data } = await apiClient.put(`/products/${productId}`, payload)
  return data
}

export async function addStock(payload) {
  const { data } = await apiClient.post('/products/add-stock', payload)
  return data
}

export async function sellStock(payload) {
  const { data } = await apiClient.post('/products/move-out', payload)
  return data
}

export async function moveOutStock(payload) {
  const { data } = await apiClient.post('/products/move-out', payload)
  return data
}

export async function deleteProduct(productId) {
  await apiClient.delete(`/products/${productId}`)
}

export async function fetchTransactions(params = {}) {
  const { data } = await apiClient.get('/transactions', { params })
  return data
}

export async function fetchNotifications(params = {}) {
  const { data } = await apiClient.get('/notifications', { params })
  return data
}

export async function markNotificationRead(notificationId) {
  const { data } = await apiClient.patch(`/notifications/${notificationId}/read`)
  return data
}

export async function markAllNotificationsRead() {
  await apiClient.patch('/notifications/read-all')
}

export async function fetchDashboard() {
  const { data } = await apiClient.get('/dashboard')
  return data
}
