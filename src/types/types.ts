import { UnsafeObject } from 'react-native/Libraries/Types/CodegenTypes';

export type RootStackParamList = {
  Login: undefined;
  Signup: undefined;
  Main: undefined;
  VoiceLibrary: undefined;
  Package: undefined;
  VoiceLabAdd: undefined;
  GenerateVoice: undefined;
  GeneratedVoice: undefined;
  SpeechHistory: undefined;
  Projects: undefined;
  AddProject: undefined;
  VoiceHistory: undefined;
  EditVoice: undefined;
};

export type MainTabParamList = {
  Home: undefined;
  VoiceLab: undefined;
  SpeechSynthesis: undefined;
  Profile: undefined;
};

export type UnSafeObject<T = unknown> = Record<string, T>;

export interface IApiError {
  message: string;
  code?: number;
  extra?: UnSafeObject | string | UnSafeObject[];
}

export interface IApiResponse<T = unknown> {
  metadata?: UnsafeObject;
  message?: string;
  errors: IApiError;
  result: T;
}
