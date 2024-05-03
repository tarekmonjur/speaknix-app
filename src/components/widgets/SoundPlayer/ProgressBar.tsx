import { useEffect, useRef, useState } from 'react';
import { IPlayer } from './SoundPlayer';

import { StyleProp, Text, TextStyle, View, ViewStyle } from 'react-native';
import { Slider } from 'react-native-awesome-slider';
import { useSharedValue } from 'react-native-reanimated';
import { formatSeconds } from '.';
import { LINK_COLOR } from '../../../types';
import { ProgressTimer } from './ProgressTimer';

const PROGRESS_SPEED = 1000;

const sliderTheme: Object = {
  maximumTrackTintColor: '#fff',
  minimumTrackTintColor: LINK_COLOR,
  bubbleBackgroundColor: LINK_COLOR,
  thumbColor: 'red',
  bubbleTextColor: '#fff',
};

interface IProgressStyles {
  bar: StyleProp<ViewStyle>;
  timer: StyleProp<TextStyle>;
}

interface IProgressBar {
  player: IPlayer;
  playing: boolean;
  options?: {
    bar: boolean;
    timer: boolean;
  };
  styles?: IProgressStyles;
}

const getSlideNumber = (value: number, _duration: number) => {
  // return +(value + duration / PROGRESS_SPEED).toFixed(7);
  return value + 1;
};

export const ProgressBar = ({
  player,
  playing,
  styles = {
    bar: {
      marginBottom: 10,
    },
    timer: {
      color: 'white',
    },
  },
  options = { bar: true, timer: true },
}: IProgressBar): React.JSX.Element => {
  const duration = player?.player?.getDuration() ?? 0;
  const loop = player?.player?.getNumberOfLoops();
  const progressValue = useSharedValue(0);
  const cache = useSharedValue(0);
  const min = useSharedValue(0);
  const max = useSharedValue(duration);
  const timer = useRef<any>(null);

  const [progress, setProgress] = useState(0);
  const [refresh, seRefresh] = useState(0);

  useEffect(() => {
    console.log('loop', loop);
    player?.player?.getCurrentTime((value, isPlaying) => {
      if (value <= 0 && !isPlaying) {
        cache.value = 0;
        progressValue.value = 0;
        setProgress(0);
        loop === -1 && seRefresh(refresh + 1);
      }
    });

    if (playing && !timer?.current) {
      cache.value = getSlideNumber(cache.value, duration);
      progressValue.value = getSlideNumber(progressValue.value, duration);
      timer.current = setInterval(() => {
        if (progressValue.value >= duration) {
          clearInterval(timer.current);
          timer.current = null;
          cache.value = 0;
          progressValue.value = 0;
          setProgress(0);
          loop === -1 && seRefresh(refresh + 1);
        } else {
          cache.value = getSlideNumber(cache.value, duration);
          progressValue.value = getSlideNumber(progressValue.value, duration);
          setProgress(progressValue.value);
        }
      }, PROGRESS_SPEED);
    } else {
      if (timer.current) {
        clearInterval(timer.current);
        timer.current = null;
        loop === -1 && seRefresh(refresh + 1);
      }
    }
  }, [playing, loop, refresh]);

  return (
    <View>
      <Text>{loop}</Text>
      {options?.bar && (
        <View style={styles.bar}>
          <Slider
            progress={progressValue}
            minimumValue={min}
            maximumValue={max}
            cache={cache}
            theme={sliderTheme}
            bubble={value => {
              player.player?.setCurrentTime(value);
              return String(formatSeconds(value));
            }}
          />
        </View>
      )}
      {options?.timer && (
        <ProgressTimer progress={progress} duration={duration} style={styles.timer} />
      )}
    </View>
  );
};
