import api from './api';

export const bannerService = {
  getAllBanners: async () => {
    const response = await api.get('/banners');
    return response.data;
  },
  
  getBannersByPosition: async (position) => {
    const response = await api.get(`/banners/position/${position}`);
    return response.data;
  },
};

