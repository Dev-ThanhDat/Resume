import { handleLogOut, handleRefreshToken } from '@/apis/axios';
import { toastError } from '@/hooks/useToast';
import axios from 'axios';

const instance = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_ENDPOINT,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true,
});

instance.interceptors.request.use(
  function (config) {
    const accessToken = localStorage.getItem('msrAccessToken');
    if (accessToken) {
      config.headers.Authorization = `Bearer ${accessToken}`;
    }
    if (config.data instanceof FormData) {
      config.headers['Content-Type'] = 'multipart/form-data';
    }
    return config;
  },
  function (error) {
    return Promise.reject(error);
  },
);

let refreshTokenPromise = null;

instance.interceptors.response.use(
  function (response) {
    return response && response.data ? response.data : response;
  },
  function (error) {
    if (error.response?.status === 401) {
      handleLogOut().then(() => {
        window.location.href = '/dang-nhap';
      });
    }

    const originalRequest = error.config;

    if (error.response?.status === 410 && originalRequest) {
      if (!refreshTokenPromise) {
        refreshTokenPromise = handleRefreshToken()
          .then((res) => {
            console.log(res.accessToken);
            localStorage.setItem('msrAccessToken', res.accessToken);
            instance.defaults.headers.Authorization = `Bearer ${res.accessToken}`;
          })
          .catch((err) => {
            handleLogOut().then(() => {
              window.location.href = '/dang-nhap';
            });
            return Promise.reject(err);
          })
          .finally(() => {
            refreshTokenPromise = null;
          });
      }
      return refreshTokenPromise.then(() => {
        return instance(originalRequest);
      });
    }

    if (error.response?.status !== 410) {
      toastError(error.response?.data?.message || error?.message);
    }

    return Promise.reject(error);
  },
);

export default instance;
