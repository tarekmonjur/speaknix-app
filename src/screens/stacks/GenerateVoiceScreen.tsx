import React, { useState, useRef } from 'react';
import { ScrollView, Text, View, TextInput, StyleSheet, Dimensions } from 'react-native';
import GradientView from '../../components/common/GradientView';
import { StackScreenProps } from '@react-navigation/stack';
import { RootStackParamList } from '../../types';
import TextArea from '../../components/widgets/TextArea';
import Button from '../../components/widgets/Button';
import SliderRange from '../../components/widgets/SliderRange';
import SelectorDropdown from '../../components/common/SelectorDropdown';
import AudioPlayer from '../../components/widgets/AudioPlayer';
import RBSheet from 'react-native-raw-bottom-sheet';
import BottomSheet from '../../components/widgets/BottomSheet';
import Header from '../../components/common/Header';

// GETTING ACTUAL SCREEN HEIGHT FOR ALL KIND OF DEVICE SCREEN..
const screenHeight = Dimensions.get('window').height;


interface GenerateVoiceScreenProp extends StackScreenProps<RootStackParamList, 'GenerateVoice'> { };

const genderOptions = [
    {
        id: 1,
        title: 'Male',
        isSelected: false,
    },
    {
        id: 2,
        title: 'Female',
        isSelected: false,
    },
    {
        id: 3,
        title: 'Other',
        isSelected: false,
    }
];

const ageOptions = [
    {
        id: 1,
        title: 'Mid Aged',
        isSelected: false,
    },
    {
        id: 2,
        title: 'Old Aged',
        isSelected: false,
    },
    {
        id: 3,
        title: 'Young Aged',
        isSelected: false,
    }
];

const accentOptions = [
    {
        id: 1,
        title: 'American',
        isSelected: false,
    },
    {
        id: 2,
        title: 'European',
        isSelected: false,
    },
    {
        id: 3,
        title: 'Indian',
        isSelected: false,
    }
];


const GenerateVoiceScreen: React.FC<GenerateVoiceScreenProp> = ({ navigation }): React.JSX.Element => {
    const [isAudioStarted, setAudioStart] = useState<Boolean>(false);
    const genderSheetRef = useRef<RBSheet>(null);
    const ageSheetRef = useRef<RBSheet>(null);
    const accentScheetRef = useRef<RBSheet>(null);
    const createVoicePopupRef = useRef<RBSheet>(null);

    const [selectedGender, setGenderSelect] = useState<String>('');
    const [selectedAge, setAgeSelect] = useState<String>('');
    const [selectedAccent, setAccentSelect] = useState<String>('');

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
                <SelectorDropdown 
                    title="Gender"
                    pickerRef={genderSheetRef}
                    selectedOption={selectedGender}
                    setSelectedOption={setGenderSelect}
                    options={genderOptions}
                />

                <SelectorDropdown 
                    title="Age" 
                    pickerRef={ageSheetRef}
                    selectedOption={selectedAge}
                    setSelectedOption={setAgeSelect}
                    options={ageOptions}
                />

                <SelectorDropdown 
                    title="Accent" 
                    pickerRef={accentScheetRef}
                    selectedOption={selectedAccent}
                    setSelectedOption={setAccentSelect}
                    options={accentOptions}
                />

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