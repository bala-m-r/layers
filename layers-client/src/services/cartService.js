import api from './api';

export const cartService = {
  getCart: async () => {
    const response = await api.get('/cart');
    return response.data;
  },
  
  addToCart: async (variantId, quantity) => {
    const response = await api.post('/cart/add', {
      variantId,
      quantity,
    });
    return response.data;
  },
  
  removeFromCart: async (cartItemId) => {
    const response = await api.delete(`/cart/item/${cartItemId}`);
    return response.data;
  },
  
  updateCartItemQuantity: async (cartItemId, quantity) => {
    const response = await api.put(`/cart/item/${cartItemId}?quantity=${quantity}`);
    return response.data;
  },
  
  clearCart: async () => {
    const response = await api.delete('/cart/clear');
    return response.data;
  },
};

