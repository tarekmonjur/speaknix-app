import React from 'react';
import { TouchableWithoutFeedback, Text, View, StyleSheet, Dimensions } from 'react-native';
import { VoiceAssistanceIcon, EnglishFlagIcon } from '../icons';
import BottomSheet from '../widgets/BottomSheet';

// GETTING ACTUAL SCREEN HEIGHT FOR ALL KIND OF DEVICE SCREEN..
const screenHeight = Dimensions.get('window').height;

interface PickerProp {
    pickerRef: any;
    variant?: "lang" | "voice";
    pickerOptions?: any[];
    selectedOption?: String;
    setSelectedOption?: any;
};

const PickerSelector = ({ pickerRef, variant, pickerOptions, selectedOption, setSelectedOption }: PickerProp): React.JSX.Element => {
    // VIEW THE SELECTED OPTION..
    const selectOptionText = (): String => {
        if (variant?.toUpperCase() === 'LANG') {
            if (selectedOption?.trim() === '') {
                return 'Select Language';
            } else {
                return `${selectedOption}`;
            }
        } else {
            if (selectedOption?.trim() === '') {
                return 'Voice Mode';
            } else {
                return `${selectedOption}`;
            }
        }
    };

    return (
        <View>
            <BottomSheet
                bottomSheetRef={pickerRef}
                title={variant?.toUpperCase() === 'LANG' ? "Select Language" : "Select Voice"}
                options={pickerOptions}
                setSelectedOption={setSelectedOption}
                height={screenHeight * 0.8}
            />

            <TouchableWithoutFeedback
                onPress={() => pickerRef?.current?.open()}>
                <View style={styles.pickerSelect}>
                    <View style={styles.leftContainer}>
                        <Text style={styles.pickerSelectText}>{selectOptionText()}</Text>
                    </View>

                    <View style={styles.rightContainer}>
                        {variant?.toUpperCase() === 'LANG' ? <EnglishFlagIcon /> : <VoiceAssistanceIcon />}
                    </View>
                </View>
            </TouchableWithoutFeedback>
        </View>
    );
};

const styles = StyleSheet.create({
    pickerSelect: {
        backgroundColor: '#150e48',
        width: '100%',
        marginBottom: 15,
        padding: 10,
        flexDirection: 'row',
        borderWidth: 1,
        borderRadius: 5,
        borderColor: '#150e48',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    leftContainer: {
        flex: 1,
    },
    rightContainer: {
        marginLeft: 10,
    },
    pickerSelectText: {
        color: 'white',
        fontSize: 15,
    },
});

export default PickerSelector;