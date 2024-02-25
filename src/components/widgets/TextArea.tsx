import React, { useState } from 'react';
import { View, TextInput, Text, StyleSheet } from 'react-native';
import { LINK_COLOR } from '../../types';

interface TextAreaProp {
    variant?: string;
    placeholderText?: string;
    placeholderColor?: string;
    multiline?: boolean;
    maxWords?: number;
    maxLength?: number;
};

const TextArea = ({
    variant,
    placeholderText = 'Type your text here..',
    placeholderColor = 'gray',
    multiline = true,
    maxWords = 250,
    maxLength = 10000,
}: TextAreaProp): React.JSX.Element => {
    const [text, setText] = useState<String>("");

    // HANDLE CHANGE TEXT..
    const handleChangeText = (text: String) => {
        setText(text);
    };

    // WORDS COUNTING AND REMAINNIG CHARACTERS..
    const wordCount = text.trim().split(/\s+/).filter(Boolean).length;
    const remainingCharecters = maxLength - wordCount;

    switch (variant?.toUpperCase()) {
        case "SINGLE-LINE":
            return (
                <TextInput
                    style={styles.singleLineInput}
                    placeholder={placeholderText}
                    placeholderTextColor={placeholderColor}
                    onChangeText={handleChangeText}
                />
            );

        default:
            return (
                <View style={styles.multilineTextFieldWrapper}>
                    <TextInput
                        multiline={multiline}
                        style={styles.multilineTextInput}
                        placeholder={placeholderText}
                        placeholderTextColor={placeholderColor}
                        onChangeText={handleChangeText}
                    />

                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 5 }}>
                        <Text style={styles.textGray}>{wordCount} / {maxWords}</Text>
                        <Text style={styles.textGray}>Total quota remaining: {remainingCharecters}</Text>
                    </View>
                </View>
            );
    }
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
    textWhite: {
        color: '#fff',
    },
    textGray: {
        color: 'lightgray',
    },
    singleLineInput: {
        borderColor: LINK_COLOR,
        borderWidth: 1,
        borderRadius: 10,
        height: 48,
        paddingLeft: 10,
        paddingRight: 10,
        fontSize: 14,
        color: 'white',
    },
});

export default TextArea;