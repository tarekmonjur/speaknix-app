import { IUnSafeObject } from './types';

export interface IContextSliceState {
  voices: IUnSafeObject[];
  models: IUnSafeObject[];
  isLoading: boolean;
  errors: null | IUnSafeObject;
}
