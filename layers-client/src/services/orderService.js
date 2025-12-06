import api from './api';

export const orderService = {
  createOrder: async (addressId, couponCode = null) => {
    const response = await api.post('/orders/place', {
      addressId,
      couponCode,
    });
    return response.data;
  },
  
  getOrders: async () => {
    const response = await api.get('/orders');
    return response.data;
  },
  
  getOrderById: async (orderId) => {
    const response = await api.get(`/orders/${orderId}`);
    return response.data;
  },
};

