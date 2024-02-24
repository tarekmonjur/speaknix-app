import React, { useState } from 'react';
import { ScrollView, Text, View, StyleSheet, TouchableOpacity } from 'react-native';
import GradientView from '../../components/common/GradientView';
import { BackButtonIcon } from '../../components/icons';
import { StackScreenProps } from '@react-navigation/stack';
import { RootStackParamList } from '../../types';
import TextArea from '../../components/widgets/TextArea';
import Button from '../../components/widgets/Button';
import SliderRange from '../../components/widgets/SliderRange';
import SelectorDropdown from '../../components/widgets/SelectorDropdown';
import AudioPlayer from '../../components/widgets/AudioPlayer';


interface GenerateVoiceScreenProp extends StackScreenProps<RootStackParamList, 'GenerateVoice'> { };

const GenerateVoiceScreen: React.FC<GenerateVoiceScreenProp> = ({ navigation }): React.JSX.Element => {
    const [isAudioStarted, setAudioStart] = useState<Boolean>(false);

    // SLIDER RANGE VALUE CHANGE..
    const handleSliderValueChange = (value: number): void => {
        console.log('Slider value:', value);
    };

    return (
        <GradientView>
            <TouchableOpacity onPress={() => navigation.goBack()}>
                <BackButtonIcon />
            </TouchableOpacity>

            <ScrollView style={styles.mainView} showsVerticalScrollIndicator={false}>
                <Text style={[styles.textWhite, styles.title]}>Generate Voice</Text>

                <SelectorDropdown title="Gender" />
                <SelectorDropdown title="Age" />
                <SelectorDropdown title="Accent" />

                <SliderRange
                    title="Accent Strength"
                    handleSliderValueChange={handleSliderValueChange}
                />
                
                <TextArea />

                {isAudioStarted && <AudioPlayer />}

                {!isAudioStarted && (
                    <View style={styles.mb}>
                        <Button title="Generate" onPress={() => setAudioStart(true)} />
                    </View>
                )}

                <View style={styles.mb}>
                    <Button title="Create Voice" variant='muted' />
                </View>
            </ScrollView>
        </GradientView>
    );
};


const styles = StyleSheet.create({
    mainView: {
        flex: 1,
        marginTop: 30,
    },
    title: {
        fontSize: 26,
        fontWeight: 'bold',
        textAlign: 'center',
    },
    textWhite: {
        color: 'white',
    },
    mb: {
        marginBottom: 20,
    },
});

export default GenerateVoiceScreen;