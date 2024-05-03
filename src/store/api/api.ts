// const API_BASE_URL = 'https://dev.speaknix.com/api';
export const API_BASE_URL = 'http://127.0.0.1:8000/api';
// const API_BASE_URL = 'http://192.168.1.104:8000/api';
export const API_BASE_PREFIX = '/elevenlabs/v1';
const DEFAULT_TIMEOUT = 30_000;
import axios, { AxiosError } from 'axios';
import { IApiResponse } from '../../types';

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
    // console.log('request error', error);
    const errors = error as AxiosError<IApiResponse>;
    let errorData: IApiResponse;
    if (errors.response?.status === 422) {
      errorData = {
        status: errors.response?.status,
        error: 'Validation Failed',
        message: 'Validation Error',
      } as IApiResponse;
    } else if (errors?.response?.data && errors?.response?.data?.status) {
      errorData = errors?.response?.data;
    } else {
      errorData = {
        status: errors.response?.status || 500,
        error: errors.message,
        message: error?.response?.statusText ?? errors.code,
      } as IApiResponse;
    }
    return Promise.reject(errorData);
  },
);

export default apiClient;
