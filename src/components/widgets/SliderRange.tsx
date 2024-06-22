import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Slider } from 'react-native-awesome-slider';
import { useSharedValue } from 'react-native-reanimated';
import { ISliderRange, LINK_COLOR } from '../../types';

const SliderRange = ({
  title,
  progressLength = 0.3,
  minLength = 0,
  maxLength = 2,
  handleSliderValueChange,
  disable,
}: ISliderRange) => {
  const progress = useSharedValue(progressLength);
  const min = useSharedValue(minLength);
  const max = useSharedValue(maxLength);

  const sliderTheme: Object = {
    maximumTrackTintColor: '#fff',
    minimumTrackTintColor: '#fff',
    bubbleBackgroundColor: LINK_COLOR,
    bubbleTextColor: '#fff',
    hideBubble: false,
  };

  return (
    <View>
      <Text style={styles.title}>{title}</Text>

      <Slider
        style={{ width: '100%', marginTop: 20, marginBottom: 20 }}
        theme={sliderTheme}
        progress={progress}
        minimumValue={min}
        maximumValue={max}
        onValueChange={handleSliderValueChange}
        disable={disable ?? false}
      />

      <View style={styles.selectorTintWrapper}>
        <Text style={styles.textWhite}>Low</Text>
        <Text style={styles.textWhite}>High</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  title: {
    fontSize: 16,
    color: '#fff',
    marginTop: 20,
  },
  textWhite: {
    color: 'white',
  },
  selectorTintWrapper: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    marginBottom: 20,
  },
});

export default SliderRange;
