import { ThunkDispatch } from '@reduxjs/toolkit';
import { BaseQueryFn } from '@reduxjs/toolkit/query/react';
import { AxiosRequestConfig } from 'axios';
import { authRefreshToken, reloadAuth } from '..';
import { IApiResponse, IAuthSliceState } from '../../types';
import apiClient from './api';

export interface BaseQueryApi {
  signal: AbortSignal;
  dispatch: ThunkDispatch<any, any, any>;
  getState: () => unknown;
}

export const axiosBaseQuery =
  (
    { baseUrl }: { baseUrl: string } = { baseUrl: '' },
  ): BaseQueryFn<
    {
      url: string;
      method?: AxiosRequestConfig['method'];
      data?: AxiosRequestConfig['data'];
      params?: AxiosRequestConfig['params'];
      headers?: AxiosRequestConfig['headers'];
      extraConfig?: AxiosRequestConfig;
    },
    unknown,
    IApiResponse
  > =>
  async ({ url, method, data, params, headers, extraConfig }, api: BaseQueryApi, extraOptions) => {
    // console.log(url, api, extraOptions);
    try {
      // if (url === '/voices/add') {
      //   return {
      //     error: {},
      //   };
      //   return {data: {result: {success: true, data: {} }}};
      // }
      const state = api.getState() as { authSlice: IAuthSliceState };
      const accessToken = state?.authSlice?.user?.access_token ?? '';
      headers = {
        ...headers,
      };
      if (!headers?.['xi-api-key']) {
        url = baseUrl + url;
        headers.Authorization = `bearer ${accessToken}`;
      }
      const result = await apiClient.request({
        url,
        method,
        data,
        params,
        headers,
        ...extraConfig,
      });

      return { data: { result: result.data, headers: result.headers, status: result.status } };
    } catch (errors) {
      const error = errors as IApiResponse;
      console.log('axiosBaseQuery', error);
      if (error?.status === 401) {
        api.dispatch(reloadAuth(true));
        api.dispatch(authRefreshToken());
      }
      return {
        error,
      };
    }
  };
