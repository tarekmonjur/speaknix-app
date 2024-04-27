import { ActivityIndicator, TouchableOpacity } from 'react-native';
import Sound from 'react-native-sound';
import MIcon from 'react-native-vector-icons/MaterialCommunityIcons';
import { MUTED_COLOR, PLAY_COLOR, PUASE_COLOR } from '../../types';
import { DownloadIcon, MusicPlayIcon, MusicRecapIcon } from '../icons';
import { AlertNotification, AlertType, AlertVarient } from './AlertNotification';

interface IPlaySound {
  filePath: string;
  onPlaying: (play: boolean) => void;
  onLoading?: (loading: boolean) => void;
}

export interface IPlayer {
  player: Sound;
  play: () => void;
  stop: () => void;
  pause: () => void;
  loop: () => void;
  filePath: string;
  renderPlayButton?: (playing: boolean, loading: boolean) => React.ReactElement;
  renderLoopButton?: () => React.ReactElement;
  renderDownloadButton?: () => React.ReactElement;
}

const SoundPlayer = ({ filePath, onPlaying, onLoading }: IPlaySound): IPlayer => {
  const loadSound = () => {
    if (!filePath) {
      return;
    }
    Sound.setCategory('Playback');

    const sound = new Sound(filePath, Sound.CACHES, error => {
      if (error) {
        AlertNotification({
          title: 'Warning!!',
          textBody: 'Audio loading failed!',
          variant: AlertVarient.TOAST,
          type: AlertType.WARNING,
        });
        console.error('Error loading sound:', error);
        return;
      }
    });
    sound.setVolume(0.5);
    return sound;
  };

  var player: Sound = loadSound();
  var timeId: any;

  const handlePlay = () => {
    if (!player) {
      return;
    }
    console.log('loooop', player.getNumberOfLoops());
    player.play(() => {
      timeId && clearTimeout(timeId);
      timeId = setTimeout(() => {
        player.release();
        clearTimeout(timeId);
      }, 5 * 60 * 1000);
      onPlaying(false);
    });
    onPlaying(true);
  };

  const play = () => {
    if (!player) {
      return;
    }
    if (player.isLoaded()) {
      console.log('isLoaded', player.isLoaded());
      handlePlay();
    } else {
      onLoading && onLoading(true);
      const id = setInterval(() => {
        console.log('isLoaded2', player.isLoaded());
        if (player.isLoaded()) {
          handlePlay();
          onLoading && onLoading(false);
          clearInterval(id);
        } else {
          player = loadSound();
        }
      }, 100);
    }
  };

  const stop = () => {
    if (!player) {
      return;
    }
    player.stop(() => {
      player.play();
    });
    onPlaying(false);
  };

  const pause = () => {
    if (!player) {
      return;
    }
    player.pause();
    onPlaying(false);
  };

  const loop = async () => {
    onLoading && onLoading(true);
    await new Promise((resolve, _reject) => {
      if (player.getNumberOfLoops() === -1) {
        player.setNumberOfLoops(0);
      } else {
        player.setNumberOfLoops(-1);
      }
      var id = setTimeout(() => {
        clearTimeout(id);
        resolve(true);
      }, 100);
    });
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

  const renderPlayButton = (playing: boolean, playLoading: boolean) => {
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

    if (!player) {
      return (
        <TouchableOpacity onPress={handlePlaying}>
          <MusicPlayIcon />
        </TouchableOpacity>
      );
    }
  };

  const renderLoopButton = () => {
    console.log('player', player);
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

  const renderDownloadButton = () => {
    if (player) {
      return <DownloadIcon />;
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
