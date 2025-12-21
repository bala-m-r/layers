import api from './api';

export const couponService = {
  getAllCoupons: async () => {
    const response = await api.get('/coupons');
    return response.data;
  },
  
  getCouponById: async (couponId) => {
    const response = await api.get(`/coupons/${couponId}`);
    return response.data;
  },
  
  applyCoupon: async (code, cartTotal) => {
    const response = await api.post('/coupons/apply', { code }, {
      params: { cartTotal }
    });
    return response.data;
  },
};

