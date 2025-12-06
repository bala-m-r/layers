import api from './api';

export const addressService = {
  createAddress: async (addressData) => {
    const response = await api.post('/addresses', addressData);
    return response.data;
  },
  
  getAddresses: async () => {
    const response = await api.get('/addresses');
    return response.data;
  },
  
  updateAddress: async (addressId, addressData) => {
    const response = await api.put(`/addresses/${addressId}`, addressData);
    return response.data;
  },
  
  deleteAddress: async (addressId) => {
    const response = await api.delete(`/addresses/${addressId}`);
    return response.data;
  },
};

