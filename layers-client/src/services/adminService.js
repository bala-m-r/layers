import api from './api';

export const adminService = {
  // Category Management
  createCategory: async (categoryData) => {
    const response = await api.post('/admin/categories', categoryData);
    return response.data;
  },
  
  updateCategory: async (categoryId, categoryData) => {
    const response = await api.put(`/admin/categories/${categoryId}`, categoryData);
    return response.data;
  },
  
  deleteCategory: async (categoryId) => {
    const response = await api.delete(`/admin/categories/${categoryId}`);
    return response.data;
  },
  
  // Product Management
  createProduct: async (productData) => {
    const response = await api.post('/admin/products', productData);
    return response.data;
  },
  
  updateProduct: async (productId, productData) => {
    const response = await api.put(`/admin/products/${productId}`, productData);
    return response.data;
  },
  
  deleteProduct: async (productId) => {
    const response = await api.delete(`/admin/products/${productId}`);
    return response.data;
  },
  
  // User Management
  getAllUsers: async () => {
    const response = await api.get('/admin/users');
    return response.data;
  },
  
  updateUserRole: async (userId, roleName) => {
    const response = await api.put(`/admin/users/${userId}/role`, { roleName });
    return response.data;
  },
  
  // Payment Management
  getAllPayments: async () => {
    const response = await api.get('/admin/payments');
    return response.data;
  },
  
  getAllOrders: async () => {
    const response = await api.get('/admin/orders');
    return response.data;
  },
};

