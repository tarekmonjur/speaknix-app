const API_BASE_URL = 'https://dummyjson.com';
const DEFAULT_TIMEOUT = 30_000;
import axios, { AxiosError } from 'axios';
import { IApiError, IApiResponse } from '../../types';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: DEFAULT_TIMEOUT,
  withCredentials: true,
  timeoutErrorMessage: 'Server took too long to respond. Please try again later.',
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.request.use(config => {
  const abortController = new AbortController();
  setTimeout(() => abortController.abort(), DEFAULT_TIMEOUT + 5000);
  config.signal = abortController.signal;
  return config;
});

apiClient.interceptors.response.use(
  response => response,
  (error: AxiosError) => {
    const errors = error as AxiosError<IApiResponse>;
    let errorData = {} as IApiError;

    if (errors?.response?.data.errors) {
      errorData = errors.response.data.errors;
    } else if (errors?.response?.data.message) {
      errorData = { message: errors?.response?.data?.message };
    } else {
      errorData = { message: error?.message };
    }
    console.log('request error', errorData);
    return Promise.reject(errorData);
  },
);

export default apiClient;
