import React, { useRef, useState } from 'react';
import { ScrollView, View, StyleSheet } from 'react-native';
import { StackScreenProps } from '@react-navigation/stack';
import RBSheet from 'react-native-raw-bottom-sheet';
import { RootStackParamList } from '../../types';
import GradientView from '../../components/common/GradientView';
import Header from '../../components/common/Header';
import SelectorDropdown from '../../components/common/SelectorDropdown';
import TextArea from '../../components/widgets/TextArea';
import Button from '../../components/widgets/Button';
import UploadArea from '../../components/widgets/UploadArea';

interface AddProjectScreenProp extends StackScreenProps<RootStackParamList, 'AddProject'> { };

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

const qualityOptions = [
    {
        id: 1,
        title: 'Low',
        isSelected: true,
    },
    {
        id: 2,
        title: 'Medium',
        isSelected: false,
    },
    {
        id: 3,
        title: 'High',
        isSelected: false,
    },
];

const AddProjectScreen: React.FC<AddProjectScreenProp> = ({ navigation }): React.JSX.Element => {
    const defaultVoiceSheetRef = useRef<RBSheet>(null);
    const qualitySheetRef = useRef<RBSheet>(null);
    const [selectedDefaultVoice, setSelectedDefaultVoice] = useState<String>('');
    const [selectedQuality, setSelectedQuality] = useState<String>('');

    console.log("SELECTED DEFAULT VOICE: ", selectedDefaultVoice);
    console.log("SELECTED LANG: ", selectedQuality);

    return (
        <GradientView>
            <Header title="Create a Project" variant='stack' navigation={navigation} />

            <ScrollView style={styles.mainView} showsVerticalScrollIndicator={false}>
                <TextArea variant="single-line" placeholderText='Project Name' />

                <SelectorDropdown
                    title="Default Voice"
                    pickerRef={defaultVoiceSheetRef}
                    selectedOption={selectedDefaultVoice}
                    setSelectedOption={setSelectedDefaultVoice}
                    options={voiceOptions}
                />

                <SelectorDropdown
                    title="Quality"
                    pickerRef={qualitySheetRef}
                    selectedOption={selectedQuality}
                    setSelectedOption={setSelectedQuality}
                    options={qualityOptions}
                />

                <View style={{ marginTop: 20 }}>
                    <UploadArea />
                </View>

                <View style={{ marginTop: 20, }}>
                    <Button title="Create" />
                </View>
            </ScrollView>
        </GradientView>
    );
};

const styles = StyleSheet.create({
    mainView: {
        flex: 1,
    },
});

export default AddProjectScreen;