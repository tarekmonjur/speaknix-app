import { ActivityIndicator, TouchableOpacity } from 'react-native';
import Sound from 'react-native-sound';
import MIcon from 'react-native-vector-icons/MaterialCommunityIcons';
import { moveFileToDownloadFolder } from '../../../store';
import { MUTED_COLOR, PLAY_COLOR, PUASE_COLOR } from '../../../types';
import { AlertNotification, AlertType, AlertVarient } from '../../common/AlertNotification';
import { DownloadIcon, MusicPlayIcon, MusicRecapIcon } from '../../icons';

interface IPlaySound {
  filePath: string;
  onPlaying: (play: boolean) => void;
  onLoading?: (loading: boolean) => void;
}

export interface IPlayer {
  player: Sound | null;
  play: () => void;
  stop: () => void;
  pause: () => void;
  loop: () => void;
  filePath: string;
  renderPlayButton?: (
    playing: boolean,
    loading: boolean,
    handleGenerate: () => void,
  ) => React.JSX.Element;
  renderLoopButton?: () => React.JSX.Element;
  renderDownloadButton?: (downloadFilePath: string) => React.JSX.Element;
}

const MAX_RETRY = 10;

const SoundPlayer = async ({ filePath, onPlaying, onLoading }: IPlaySound): Promise<IPlayer> => {
  const loadSound = (): Promise<Sound | null> => {
    Sound.setCategory('Playback');
    // console.log('filePath', filePath);

    return new Promise((resolve, _reject) => {
      const sound = new Sound(filePath, Sound.DOCUMENT, error => {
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

  if (filePath) {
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
      console.log('isLoaded', player.isLoaded());
      handlePlay();
    } else {
      console.log('isLoaded2', player.isLoaded());
      onLoading && onLoading(true);
      player = await loadSound();
      onLoading && onLoading(false);
      handlePlay();
    }
  };

  // const play = () => {
  //   if (!player) {
  //     return;
  //   }
  //   if (player.isLoaded()) {
  //     console.log('isLoaded', player.isLoaded());
  //     handlePlay();
  //   } else {
  //     onLoading && onLoading(true);
  //     let retryLoad = 0;
  //     const id = setInterval(() => {
  //       console.log('isLoaded2', player.isLoaded());
  //       if (player.isLoaded()) {
  //         handlePlay();
  //         onLoading && onLoading(false);
  //         clearInterval(id);
  //       } else {
  //         player = loadSound();
  //       }

  //       retryLoad = retryLoad + 1;
  //       if (MAX_RETRY <= retryLoad) {
  //         clearInterval(id);
  //         onLoading && onLoading(false);
  //       }
  //     }, 500);
  //   }
  // };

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

  const renderPlayButton = (
    playing: boolean,
    playLoading: boolean,
    handleGenerate: any,
  ): React.JSX.Element => {
    if (player && !playLoading) {
      return (
        <TouchableOpacity onPress={handlePlaying}>
          {!playing ? (
            <MusicPlayIcon color={PLAY_COLOR} />
          ) : (
            <MIcon name={'pause-circle'} size={50} color={PUASE_COLOR} />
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
          <MusicPlayIcon />
        </TouchableOpacity>
      );
    }

    return <MusicPlayIcon />;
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

  const renderDownloadButton = (downloadFilePath?: string): React.JSX.Element => {
    downloadFilePath = (downloadFilePath ?? filePath) as string;
    const handleDownload = async () => {
      const result = await moveFileToDownloadFolder(downloadFilePath);
      AlertNotification({
        title: `Download ${result.success ? 'Success' : 'Failed'}!`,
        textBody: result?.message,
        variant: AlertVarient.TOAST,
        type: result.success ? AlertType.SUCCESS : AlertType.WARNING,
      });
    };

    if (player || downloadFilePath) {
      return (
        <TouchableOpacity onPress={handleDownload}>
          <DownloadIcon />
        </TouchableOpacity>
      );
    } else {
      return <DownloadIcon color={MUTED_COLOR} />;
    }
  };

  return {
    player,
    play,
    stop,
    pause,
    loop,
    filePath,
    renderPlayButton,
    renderLoopButton,
    renderDownloadButton,
  };
};

export default SoundPlayer;
