import React, { useState, useRef } from 'react';
import { ScrollView, Text, View, TextInput, StyleSheet, Dimensions, TouchableOpacity } from 'react-native';
import GradientView from '../../components/common/GradientView';
import { BackButtonIcon } from '../../components/icons';
import { StackScreenProps } from '@react-navigation/stack';
import { RootStackParamList } from '../../types';
import TextArea from '../../components/widgets/TextArea';
import Button from '../../components/widgets/Button';
import SliderRange from '../../components/widgets/SliderRange';
import SelectorDropdown from '../../components/widgets/SelectorDropdown';
import AudioPlayer from '../../components/widgets/AudioPlayer';
import RBSheet from 'react-native-raw-bottom-sheet';
import BottomSheet from '../../components/widgets/BottomSheet';
import Header from '../../components/common/Header';

// GETTING ACTUAL SCREEN HEIGHT FOR ALL KIND OF DEVICE SCREEN..
const screenHeight = Dimensions.get('window').height;


interface GenerateVoiceScreenProp extends StackScreenProps<RootStackParamList, 'GenerateVoice'> { };

const GenerateVoiceScreen: React.FC<GenerateVoiceScreenProp> = ({ navigation }): React.JSX.Element => {
    const [isAudioStarted, setAudioStart] = useState<Boolean>(false);
    const createVoicePopupRef = useRef<RBSheet>(null);

    // SLIDER RANGE VALUE CHANGE..
    const handleSliderValueChange = (value: number): void => {
        console.log('Slider value:', value);
    };

    return (
        <GradientView>
            <BottomSheet
                bottomSheetRef={createVoicePopupRef}
                variant="popup"
                height={screenHeight * 0.8 - 300}
            >
                <View style={styles.popupContainer}>
                    <View style={styles.popupHeader}>
                        <Text style={styles.popupHeaderText}>Middle aged</Text>
                        <Text style={styles.popupHeaderText}>British</Text>
                        <Text style={styles.popupHeaderText}>Female</Text>
                    </View>

                    <View style={styles.popupBody}>
                        <Text style={styles.popupBodyTitle}>Voice Title</Text>
                        <TextInput style={styles.popupTextField} />

                        <Text style={styles.popupBodyTitle}>Description</Text>
                        <TextInput style={[styles.popupTextField, { height: 70 }]} />

                        <View style={{marginTop: 20}}>
                            <Button title="Create Voice" />
                        </View>
                    </View>
                </View>
            </BottomSheet>

            <Header title="Generate Voice" variant='stack' navigation={navigation} />

            <ScrollView style={styles.mainView} showsVerticalScrollIndicator={false}>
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
                        <Button title="Generate" onPress={() => setAudioStart(!isAudioStarted)} />
                    </View>
                )}

                <View style={styles.mb}>
                    <Button
                        title="Create Voice"
                        variant='muted'
                        onPress={() => createVoicePopupRef.current?.open()}
                    />
                </View>
            </ScrollView>
        </GradientView>
    );
};


const styles = StyleSheet.create({
    mainView: {
        flex: 1,
    },
    textWhite: {
        color: 'white',
    },
    mb: {
        marginBottom: 20,
    },
    popupContainer: {
        padding: 10,
    },
    popupHeader: {
        flexDirection: 'row',
        gap: 10,
    },
    popupHeaderText: {
        color: '#979797',
        fontSize: 12,
    },
    popupBody: {
        marginTop: 10,
    },
    popupBodyTitle: {
        marginTop: 20,
    },
    popupTextField: {
        width: '100%',
        borderColor: '#979797',
        borderWidth: 1,
        borderRadius: 10,
        height: 40,
        paddingLeft: 10,
        paddingRight: 10,
        marginTop: 5,
    },
});

export default GenerateVoiceScreen;