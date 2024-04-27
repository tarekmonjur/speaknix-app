// import Slider from '@react-native-community/slider';
import { useEffect, useRef } from 'react';
import { IPlayer } from './SoundPlayer';

import { Slider } from 'react-native-awesome-slider';
import { useSharedValue } from 'react-native-reanimated';

function MySlide({ value }: { value: number }): React.JSX.Element {
  const progressValue = useSharedValue(value);
  const cache = useSharedValue(0);
  console.log('myslide', progressValue.value);
  const min = useSharedValue(0);
  const max = useSharedValue(10);

  useEffect(() => {
    const timer = setInterval(() => {
      cache.value = cache.value + 1;
    }, 1000);

    return () => clearInterval(timer);
  });

  return <Slider progress={progressValue} minimumValue={min} maximumValue={max}  cache={cache} />;
}

export const ProgressBar = ({ player, playing }: { player: IPlayer, playing: boolean }): React.JSX.Element => {
  const duration = Math.ceil(player.player.getDuration());
  const progressValue = useSharedValue(0);
  const cache = useSharedValue(0);
  const min = useSharedValue(0);
  const max = useSharedValue(duration);
  const timer = useRef<any>(null);

  useEffect(() => {
    // cache.value = cache.value + 1;
    // progressValue.value = progressValue.value + 1;

    // timer.current = setInterval(() => {
    //   cache.value = cache.value + 1;
    //   progressValue.value = progressValue.value + 1;
    // }, 0);

    if (playing) {
      while (progressValue.value < 10) {
        cache.value = cache.value + 0.5;
        progressValue.value = progressValue.value + 0.1;
      }

      // cache.value = cache.value + 1;
      // progressValue.value = progressValue.value + 1;
      // timer.current = setInterval(() => {
      //   cache.value = cache.value + 1;
      //   progressValue.value = progressValue.value + 1;
      //   if (progressValue.value > duration) {
      //     clearInterval(timer.current);
      //   }
      // }, 1);
    } else {
      cache.value = 0;
      progressValue.value = 0;
      clearInterval(timer.current);
    }

  }, [playing]);

  console.log('**************************************', cache.value);

  return (
    <Slider progress={progressValue} minimumValue={min} maximumValue={max} cache={cache} />
  );
};
