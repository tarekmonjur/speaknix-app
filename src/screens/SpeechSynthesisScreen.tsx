import React, { useRef, useState } from 'react';
import { View, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import RBSheet from 'react-native-raw-bottom-sheet';
import GradientView from '../components/common/GradientView';
import Header from '../components/common/Header';
import Button from '../components/widgets/Button';
import { SECONDARY_DARK_BG_COLOR, SECONDARY_BG_COLOR, LINK_COLOR, MainTabParamList, RootStackParamList } from '../types';
import PickerSelector from '../components/common/PickerSelector';
import TextArea from '../components/widgets/TextArea';
import AudioPlayer from '../components/widgets/AudioPlayer';
import UploadArea from '../components/widgets/UploadArea';
import { PlusIcon } from '../components/icons';
import { NavigationProp, RouteProp } from '@react-navigation/native';

type SpeechSynthesisRouteProps = RouteProp<MainTabParamList, 'SpeechSynthesis'>;
type SpeechSynthesisNavigationProp = NavigationProp<RootStackParamList, 'GenerateVoice'>;

interface SpeechSynthesisScreenProp {
  route: SpeechSynthesisRouteProps;
  navigation: SpeechSynthesisNavigationProp;
}


const voiceOptions = [
    {
        id: 1,
        title: 'Emual',
        isSelected: true,
    },
    {
        id: 2,
        title: 'Zara',
        isSelected: false,
    },
    {
        id: 3,
        title: 'Razsti',
        isSelected: false,
    },
    {
        id: 4,
        title: 'Barbara',
        isSelected: false,
    },
    {
        id: 5,
        title: 'Riban',
        isSelected: false,
    },
    {
        id: 6,
        title: 'Fernandez',
        isSelected: false,
    },
    {
        id: 7,
        title: 'Rabista',
        isSelected: false,
    }
];

const languageOptions = [
    {
        id: 1,
        title: 'English',
        isSelected: true,
    },
    {
        id: 2,
        title: 'Portuguese',
        isSelected: false,
    },
    {
        id: 3,
        title: 'French',
        isSelected: false,
    },
    {
        id: 4,
        title: 'German',
        isSelected: false,
    },
    {
        id: 5,
        title: 'Japanese',
        isSelected: false,
    },
    {
        id: 6,
        title: 'Hindi',
        isSelected: false,
    },
    {
        id: 7,
        title: 'Bangla',
        isSelected: false,
    }
];

const SpeechSynthesisScreen: React.FC<SpeechSynthesisScreenProp> = ({ navigation }): React.JSX.Element => {
    const languagesBottomSheetRef = useRef<RBSheet>(null);
    const voicesBottomSheetRef = useRef<RBSheet>(null);
    const [selectedVoice, setSelectedVoice] = useState<String>('');
    const [selectedLang, setSelectedLang] = useState<String>('');
    const [isAudioStarted, setAudioStart] = useState<Boolean>(false);
    const [isTextToSpeech, setTextToSpeech] = useState<Boolean>(true);

    console.log("SELECTED VOICE: ", selectedVoice);
    console.log("SELECTED LANG: ", selectedLang);

    return (
        <GradientView>
            <Header title="Speech Synthesis" />

            <ScrollView showsVerticalScrollIndicator={false}>
                <View style={styles.synthensisSwitchersWrapper}>
                    <View style={{ width: '48%', marginRight: 5 }}>
                        <Button
                            title='Text to Speech'
                            customStyles={[styles.customActiveButtonStyle, !isTextToSpeech && styles.disactiveButtonStyle]}
                            onPress={() => setTextToSpeech(true)}
                        />
                    </View>

                    <View style={{ width: '48%', marginLeft: 5 }}>
                        <Button
                            title="Speech to speech"
                            customStyles={[styles.customActiveButtonStyle, isTextToSpeech && styles.disactiveButtonStyle]}
                            onPress={() => setTextToSpeech(false)}
                        />
                    </View>
                </View>

                <PickerSelector
                    pickerRef={languagesBottomSheetRef}
                    variant='lang'
                    pickerOptions={languageOptions}
                    selectedOption={selectedLang}
                    setSelectedOption={setSelectedLang}
                />

                <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                    <View style={{ width: '85%' }}>
                        <PickerSelector
                            pickerRef={voicesBottomSheetRef}
                            pickerOptions={voiceOptions}
                            selectedOption={selectedVoice}
                            setSelectedOption={setSelectedVoice}
                        />
                    </View>

                    <TouchableOpacity onPress={() => navigation.navigate("GenerateVoice")} style={styles.plusBlock}>
                        <PlusIcon width={22} height={22} />
                    </TouchableOpacity>
                </View>

                <View style={{ marginBottom: 20 }}>
                    {!isTextToSpeech ? <UploadArea variant="audio" /> : <TextArea />}
                </View>

                <Button title="Generate" onPress={() => setAudioStart(!isAudioStarted)} />

                {isAudioStarted && <AudioPlayer />}
            </ScrollView>
        </GradientView>
    );
};

const styles = StyleSheet.create({
    synthensisSwitchersWrapper: {
        flexDirection: 'row',
        marginTop: 10,
        marginBottom: 20,
    },
    customActiveButtonStyle: {
        height: 48,
        justifyContent: 'center',
    },
    disactiveButtonStyle: {
        backgroundColor: SECONDARY_DARK_BG_COLOR,
        justifyContent: 'center',
        borderColor: SECONDARY_BG_COLOR,
        borderWidth: 1,
    },
    plusBlock: {
        borderColor: LINK_COLOR,
        borderWidth: 1,
        height: 45,
        width: 45,
        borderRadius: 10,
        justifyContent: 'center',
        alignItems: 'center',
    },
});

export default SpeechSynthesisScreen;