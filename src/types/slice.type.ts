import { IUnSafeObject } from './types';

export interface IContextSliceState {
  voices: null | IUnSafeObject[];
  models: null | IUnSafeObject[];
  isLoading: boolean;
  errors: null | IUnSafeObject;
}
