import api from './api';

export const authService = {
  login: async (usernameOrEmail, password) => {
    const response = await api.post('/auth/signin', {
      usernameOrEmail,
      password,
    });
    return response.data;
  },
  
  signup: async (username, email, password) => {
    const response = await api.post('/auth/signup', {
      username,
      email,
      password,
    });
    return response.data;
  },
  
  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  },
  
  googleLogin: async (googleData) => {
    const response = await api.post('/auth/oauth/google', googleData);
    return response.data;
  },
};

