import { DANGER_COLOR, SUCCESS_COLOR, WARNING_COLOR } from './const';

export type RootStackParamList = {
  Login: undefined;
  Signup: undefined;
  Main: undefined;
  VoiceLibrary: undefined;
  Package: undefined;
  VoiceLabAdd: undefined;
  GenerateVoice: undefined;
  PremadeVoice: undefined;
  SpeechHistory: undefined;
  Projects: undefined;
  AddProject: undefined;
  VoiceHistory: undefined;
  EditVoice: undefined;
  Terms: undefined;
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

export enum EMessageType {
  SUCCESS = SUCCESS_COLOR,
  ERROR = DANGER_COLOR,
  WARNING = WARNING_COLOR,
}

export interface ISelectedOption {
  id: number | string;
  value: string;
  isDefault?: boolean;
}

export type ISliderRange = {
  title?: string;
  progressLength?: number;
  minLength?: number;
  maxLength?: number;
  handleSliderValueChange?: (value: number) => void;
  disable?: boolean;
};
