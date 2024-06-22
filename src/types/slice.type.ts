import { AxiosHeaders } from 'axios';
import { IApiResponse, IUnSafeObject } from './types';

export interface IContextSliceState {
  voices: null | IUnSafeObject[];
  models: null | IUnSafeObject[];
  defaultVoices: null | IUnSafeObject[];
  defaultVoiceSettings: null | IUnSafeObject[];
  labels: null | IUnSafeObject[];
  voiceParameters: null | IUnSafeObject<Record<string, string>[] | number>;
  isLoading: IUnSafeObject;
  errors: null | IUnSafeObject;
}

export interface ITransformResponse<T = IApiResponse> {
  result: T;
  headers: AxiosHeaders;
  status: number;
}

export interface IQueryResponse<T = IApiResponse> {
  data?: T;
  error?: T;
}

export interface IQueryParams {
  page: number;
  perPage?: number;
  [key: string]: any;
}
