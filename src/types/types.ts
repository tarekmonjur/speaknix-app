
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

export type IUnSafeObject<T = unknown> = Record<string, T>;

// export interface IApiError {
//   message: string;
//   code?: number;
//   extra?: IUnSafeObject | string | IUnSafeObject[];
// }

// export interface IApiResponse<T = unknown> {
//   metadata?: IUnSafeObject;
//   message?: string;
//   errors: IApiError;
//   result: T;
// }

export interface IApiResponse<T = unknown> {
  status: number;
  success: boolean;
  data: T | IUnSafeObject | null;
  message: string;
  error?: string;
  pagination?: null | IUnSafeObject;
}
