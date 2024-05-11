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

export interface IResponse {
  result: IApiResponse | string;
  headers: AxiosHeaders;
  status: number;
}
