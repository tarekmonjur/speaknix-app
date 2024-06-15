import { APP_ENV, SPEAKN_API_BASE_URL } from '@env';
import axios, { AxiosError } from 'axios';
import { Platform } from 'react-native';
import { IApiResponse } from '../../types';
import { getErrorResponse } from '../../utils';

console.log({ APP_ENV });

export const API_BASE_URL =
  APP_ENV === 'production'
    ? SPEAKN_API_BASE_URL
    : Platform.OS === 'ios'
    // ? 'http://127.0.0.1:8000/api'
    ? 'http://169.254.224.95:8000/api'
    : 'http://192.168.1.104:8000/api';
export const API_BASE_PREFIX = '/elevenlabs/v1';
const DEFAULT_TIMEOUT = 30_000;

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
    const statusCode = errors.response?.status || 500;
    const errorData = {
      ...error?.response,
      error: errors.message,
      message: error?.response?.statusText ?? errors.code,
    } as IApiResponse;
    const errorResp = getErrorResponse(statusCode, errorData);
    return Promise.reject(errorResp);
  },
);

export default apiClient;
