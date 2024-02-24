import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Dimensions } from 'react-native';
import { LINK_COLOR, SECONDARY_DARK_BG_COLOR } from '../../types';
import { DownArrowIcon } from '../icons';
import BottomSheet from '../widgets/BottomSheet';

// GETTING ACTUAL SCREEN HEIGHT FOR ALL KIND OF DEVICE SCREEN..
const screenHeight = Dimensions.get('window').height;

interface SelectorDropdownProp {
    title: string;
    options?: any[];
    selectedOption?: String;
    onOptionSelected?: () => void;
    setSelectedOption?: any;
    pickerRef: any;
};

const SelectorDropdown = ({ title, pickerRef, options, selectedOption, setSelectedOption }: SelectorDropdownProp): React.JSX.Element => {
    const styles = StyleSheet.create({
        selectorWrapper: {
            backgroundColor: SECONDARY_DARK_BG_COLOR,
            width: '100%',
            padding: 15,
            borderRadius: 10,
            shadowColor: 'black',
            shadowOpacity: 0.2,
            marginTop: 20,
            flexDirection: 'row',
            justifyContent: 'space-between',
        },
        textWhite: {
            color: 'white',
        },
        title: {
            fontSize: 16,
            color: '#676767',
        },
        optionPanelWrapper: {
            flexDirection: 'row',
            alignItems: 'center',
            gap: 10,
        },
        optionSelectedText: {
            fontSize: 16,
        },
    });

    return (
        <View>
            <BottomSheet
                bottomSheetRef={pickerRef}
                title={`Select ${title}`}
                options={options}
                setSelectedOption={setSelectedOption}
                height={screenHeight * 0.8}
            />

            <TouchableOpacity style={styles.selectorWrapper} onPress={() => pickerRef?.current?.open()}>
                <Text style={[styles.textWhite, styles.title]}>{title}</Text>

                <View style={styles.optionPanelWrapper}>
                    <Text style={[styles.textWhite, styles.optionSelectedText]}>{selectedOption || "Selected"}</Text>
                    <DownArrowIcon />
                </View>
            </TouchableOpacity>
        </View>
    );
};


export default SelectorDropdown;