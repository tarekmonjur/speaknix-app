import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Slider } from 'react-native-awesome-slider';
import { LINK_COLOR } from '../../types';
import { useSharedValue } from 'react-native-reanimated';

const SliderRange = ({ title, handleSliderValueChange }: any) => {
    const progress = useSharedValue(30);
    const min = useSharedValue(0);
    const max = useSharedValue(100);

    const sliderTheme: Object = {
        // disableMinTrackTintColor: 'red',
        maximumTrackTintColor: '#fff',
        minimumTrackTintColor: '#fff',
        // cacheTrackTintColor: 'red',
        bubbleBackgroundColor: LINK_COLOR,
        // heartbeatColor: 'red',
        thumbColor: 'red',
        bubbleTextColor: LINK_COLOR,
        hideBubble: true,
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
        color: 'white'
    },
    selectorTintWrapper: {
        flexDirection: 'row',
        justifyContent:'space-between',
        width: '100%',
        marginBottom: 20,
    },
});

export default SliderRange;