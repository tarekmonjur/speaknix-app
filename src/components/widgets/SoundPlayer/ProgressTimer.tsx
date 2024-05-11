import { FC } from 'react';
import { StyleProp, Text, View } from 'react-native';
import { formatSeconds } from '../../../utils';

interface IProgressDuration<T = unknown> {
  progress: number;
  duration: number;
  style?: StyleProp<T>;
}

export const ProgressTimer: FC<IProgressDuration> = ({ progress, duration, style }) => {
  const progressTime = formatSeconds(progress);
  const durationTime = formatSeconds(duration);
  return (
    <View>
      <Text style={style}>
        {progressTime} / {durationTime}
      </Text>
    </View>
  );
};
