import { IUnSafeObject } from './types';

export interface IContextSliceState {
  voices: null | IUnSafeObject[];
  models: null | IUnSafeObject[];
  defaultVoices: null | IUnSafeObject[];
  defaultVoiceSettings: null | IUnSafeObject[];
  labels: null | IUnSafeObject[];
  isLoading: IUnSafeObject;
  errors: null | IUnSafeObject;
}
