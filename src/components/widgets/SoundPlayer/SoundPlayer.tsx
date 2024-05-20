import { ActivityIndicator, TouchableOpacity } from 'react-native';
import Sound from 'react-native-sound';
import MIcon from 'react-native-vector-icons/MaterialCommunityIcons';
import { MUTED_COLOR, PLAY_COLOR, PUASE_COLOR } from '../../../types';
import { SOUND_TEMP_LOCATION, moveFileToDownloadFolder } from '../../../utils';
import { AlertNotification, AlertType, AlertVarient } from '../../common/AlertNotification';
import { DownloadIcon, MusicPlayIcon, MusicRecapIcon } from '../../icons';
import { IDownloadButton, IInitPlayer, IPlayButton, IPlaySound, IPlayer } from './type';

export const SoundPlayer = async ({
  fileName,
  filePath,
  onPlaying,
  onLoading,
}: IPlaySound): Promise<IPlayer> => {
  const loadSound = (): Promise<Sound | null> => {
    Sound.setCategory('Playback');
    // console.log('filePath', filePath, Sound.DOCUMENT);

    return new Promise((resolve, _reject) => {
      const location = fileName ? SOUND_TEMP_LOCATION : '';
      const path = fileName ? fileName : filePath;
      console.log('loadSound', location, path);
      const sound = new Sound(path, location, error => {
        if (error) {
          AlertNotification({
            title: 'Warning!!',
            textBody: `Audio loading failed. ${error?.message ?? ''}`,
            variant: AlertVarient.TOAST,
            type: AlertType.WARNING,
          });
          resolve(null);
        } else {
          sound.setVolume(1);
          resolve(sound);
        }
      });
    });
  };

  var player: Sound | null = null;
  var timeId: any;

  if (fileName || filePath) {
    onLoading && onLoading(true);
    player = await loadSound();
    onLoading && onLoading(false);
  }

  const handlePlay = () => {
    if (!player) {
      return;
    }
    player.play(() => {
      onPlaying(false);
      timeId && clearTimeout(timeId);
      timeId = setTimeout(() => {
        player?.release();
        clearTimeout(timeId);
      }, 2 * 60 * 1000);
      if (player?.getNumberOfLoops() === -1) {
        play();
      } else {
        stop();
      }
    });
    onPlaying(true);
  };

  const play = async () => {
    if (!player) {
      return;
    }
    if (player.isLoaded()) {
      handlePlay();
    } else {
      onLoading && onLoading(true);
      player = await loadSound();
      onLoading && onLoading(false);
      handlePlay();
    }
  };

  const stop = () => {
    if (!player) {
      return;
    }
    player.stop(() => {
      onPlaying(false);
    });
  };

  const pause = () => {
    if (!player) {
      return;
    }
    player.pause(() => {
      onPlaying(false);
    });
  };

  const loop = async () => {
    let shouldPlay = false;
    onLoading && onLoading(true);
    await new Promise((resolve, _reject) => {
      if (player?.isPlaying()) {
        shouldPlay = true;
        pause();
      }
      if (player?.getNumberOfLoops() === -1) {
        player?.setNumberOfLoops(0);
      } else {
        player?.setNumberOfLoops(-1);
      }
      var id = setTimeout(() => {
        clearTimeout(id);
        resolve(true);
      }, 100);
    });

    shouldPlay && play();
    onLoading && onLoading(false);
  };

  const handlePlaying = () => {
    if (!player) {
      return;
    }

    if (!player.isPlaying()) {
      play();
    } else {
      pause();
    }
  };

  const renderPlayButton = (args: IPlayButton): React.JSX.Element => {
    const { playing, playLoading, handleGenerate, style } = args;
    if (player && !playLoading) {
      return (
        <TouchableOpacity onPress={handlePlaying}>
          {!playing ? (
            <MusicPlayIcon
              width={style?.size ?? 50}
              height={style?.size ?? 50}
              color={style?.color ?? PLAY_COLOR}
            />
          ) : (
            <MIcon name={'pause-circle'} size={style?.size ?? 50} color={PUASE_COLOR} />
          )}
        </TouchableOpacity>
      );
    }

    if (player && playLoading) {
      return <ActivityIndicator size={'large'} color={'white'} />;
    }

    if (!player && !playLoading) {
      return (
        <TouchableOpacity onPress={handleGenerate}>
          <MusicPlayIcon width={style?.size ?? 50} height={style?.size ?? 50} />
        </TouchableOpacity>
      );
    }

    return <MusicPlayIcon width={style?.size ?? 50} height={style?.size ?? 50} />;
  };

  const renderLoopButton = (): React.JSX.Element => {
    if (player) {
      return (
        <TouchableOpacity onPress={() => loop()}>
          <MusicRecapIcon color={(player?.getNumberOfLoops() || 0) === 0 ? 'white' : PLAY_COLOR} />
        </TouchableOpacity>
      );
    } else {
      return <MusicRecapIcon color={MUTED_COLOR} />;
    }
  };

  const renderDownloadButton = (args: IDownloadButton): React.JSX.Element => {
    const { downloadFilePath = '', style } = args;
    const fileLocation = (downloadFilePath ?? filePath) as string;
    const handleDownload = async () => {
      const result = await moveFileToDownloadFolder(fileLocation);
      AlertNotification({
        title: `Download ${result.success ? 'Success' : 'Failed'}!`,
        textBody: result?.message,
        variant: AlertVarient.TOAST,
        type: result.success ? AlertType.SUCCESS : AlertType.WARNING,
      });
    };

    if (fileLocation) {
      return (
        <TouchableOpacity onPress={handleDownload}>
          <DownloadIcon
            color={style?.color ?? 'white'}
            width={style?.size ?? 22}
            height={style?.size ?? 22}
          />
        </TouchableOpacity>
      );
    } else {
      return (
        <DownloadIcon
          color={style?.color ?? MUTED_COLOR}
          width={style?.size ?? 22}
          height={style?.size ?? 22}
        />
      );
    }
  };

  return {
    player,
    play,
    stop,
    pause,
    loop,
    fileName,
    filePath,
    renderPlayButton,
    renderLoopButton,
    renderDownloadButton,
  };
};

const InitSoundPlayer = async ({
  setPlaying,
  setPlayLoading,
  setPlayer,
  fileName = '',
  filePath = '',
}: IInitPlayer) => {
  const playSound = await SoundPlayer({
    fileName,
    filePath,
    onPlaying: setPlaying,
    onLoading: setPlayLoading,
  });
  setPlayer(playSound);
  return playSound;
};

// Initialize Sound object when audioPreviewLink changes
export const initializeSound = async (previewLink: string): Promise<Sound | null> => {
  return new Promise((resolve, _reject) => {
    const newSound = new Sound(previewLink, '', error => {
      if (error) {
        console.error('Error loading sound:', error);
        resolve(null);
      } else {
        newSound.setVolume(1);
        resolve(newSound);
      }
    });
  });
};

export default InitSoundPlayer;
