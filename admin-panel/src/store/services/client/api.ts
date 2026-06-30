import axios from 'axios';

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL ?? '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (axios.isAxiosError(error) && error.response?.status === 401) {
      import('@store/index').then(({ store }) => {
        import('@store/slices/authSlice').then(({ logout }) => {
          store.dispatch(logout());
          window.location.href = '/login';
        });
      });
    }
    return Promise.reject(error);
  }
);

export default apiClient;
