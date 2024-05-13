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
  userDetails: null | IUnSafeObject;
  isLoading: boolean;
  errors: null | IUnSafeObject;
}

export enum EAuthProvider {
  SPEAKNIX = 'speaknix.com',
  GOOGLE = 'google.com',
}

export enum EAuthAction {
  LOGIN = 'login',
  SIGNUP = 'signup',
}

export interface IAuthProvider {
  authAction: EAuthAction;
  firebaseToken: string;
  provider?: EAuthProvider;
}
