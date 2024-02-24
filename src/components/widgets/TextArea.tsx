import React from 'react';
import { View, TextInput, StyleSheet } from 'react-native';
import { LINK_COLOR } from '../../types';

interface TextAreaProp {
    placeholderText?: string;
    placeholderColor?: string;
    multiline?: boolean;
};

const TextArea = ({ placeholderText = 'Type your text here..', placeholderColor = 'gray', multiline = true }: TextAreaProp): React.JSX.Element => {
    return (
        <View style={styles.multilineTextFieldWrapper}>
            <TextInput
                multiline={multiline}
                style={styles.multilineTextInput}
                placeholder={placeholderText}
                placeholderTextColor={placeholderColor}
            />
        </View>
    );
};

const styles = StyleSheet.create({
    multilineTextFieldWrapper: {
        width: '100%',
        marginBottom: 10,
        marginTop: 10,
    },
    multilineTextInput: {
        backgroundColor: '#0c0730',
        color: 'white',
        padding: 10,
        fontSize: 15,
        borderWidth: 1,
        borderColor: LINK_COLOR,
        borderRadius: 5,
        width: '100%',
        height: 200,
        paddingTop: 15,
    },
});

export default TextArea;