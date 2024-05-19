import { StyleProp, TextStyle, ViewStyle } from 'react-native';
import Sound from 'react-native-sound';

export interface IPlaySound {
  fileName: string;
  filePath: string;
  onPlaying: (play: boolean) => void;
  onLoading?: (loading: boolean) => void;
}

interface IButtonStyle {
  style?: {
    size?: number;
    color?: string;
  };
}

export interface IPlayButton extends IButtonStyle {
  playing: boolean;
  playLoading: boolean;
  handleGenerate?: () => void;
}

export interface IDownloadButton extends IButtonStyle {
  downloadFilePath?: string;
}

export interface IPlayer {
  player: Sound | null;
  play: () => void;
  stop: () => void;
  pause: () => void;
  loop: () => void;
  fileName: string;
  filePath: string;
  renderPlayButton?: (args: IPlayButton) => React.JSX.Element;
  renderLoopButton?: () => React.JSX.Element;
  renderDownloadButton?: (args: IDownloadButton) => React.JSX.Element;
}

export interface IInitPlayer {
  fileName?: string;
  filePath?: string;
  setPlaying: (playing: boolean) => void;
  setPlayLoading: (loading: boolean) => void;
  setPlayer: (player: IPlayer) => void;
}

export interface IProgressStyles {
  bar?: StyleProp<ViewStyle>;
  timer?: StyleProp<TextStyle>;
}

export interface IProgressBar {
  player: Sound | null;
  playing: boolean;
  options?: {
    bar?: boolean;
    timer?: boolean;
  };
  styles?: IProgressStyles;
}
