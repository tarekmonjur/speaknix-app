import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { LINK_COLOR, SECONDARY_DARK_BG_COLOR } from '../../types';
import { DownArrowIcon } from '../icons';

interface SelectorDropdownProp {
    title: string;
    options?: string[];
    selectedOption?: string;
    onOptionSelected?: () => void;
};

const SelectorDropdown = ({ title, options, selectedOption, onOptionSelected }: SelectorDropdownProp): React.JSX.Element => {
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
        <TouchableOpacity style={styles.selectorWrapper}>
            <Text style={[styles.textWhite, styles.title]}>{title}</Text>

            <View style={styles.optionPanelWrapper}>
                <Text style={[styles.textWhite, styles.optionSelectedText]}>Selected</Text>
                <DownArrowIcon />
            </View>
        </TouchableOpacity>
    );
};


export default SelectorDropdown;