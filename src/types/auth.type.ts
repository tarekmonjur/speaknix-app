import { IUnSafeObject } from './types';

export interface ISignupInput {
  name: string;
  email: string;
  password: string;
  secure?: boolean;
  verification_code?: string;
}

export interface IAuthSliceState {
  user: null | IUnSafeObject;
  isLoading: boolean;
  errors: null | IUnSafeObject;
}
