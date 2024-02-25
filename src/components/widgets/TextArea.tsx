import React, { useState } from 'react';
import { View, TextInput, ScrollView, TouchableOpacity, Text, StyleSheet } from 'react-native';
import { LINK_COLOR } from '../../types';
import { DeleteIcon } from '../icons';

interface TextAreaProp {
    variant?: string;
    placeholderText?: string;
    placeholderColor?: string;
    value?: string;
    multiline?: boolean;
    maxWords?: number;
    maxLength?: number;
    showCounters?: boolean;
    tagsList?: String[];
    customStyles?: Object;
};

const TextArea = ({
    variant,
    placeholderText = 'Type your text here..',
    placeholderColor = 'gray',
    value,
    multiline = true,
    maxWords = 250,
    maxLength = 10000,
    showCounters = true,
    tagsList = [],
    customStyles = {}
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
                    style={[styles.singleLineInput, customStyles]}
                    placeholder={placeholderText}
                    placeholderTextColor={placeholderColor}
                    onChangeText={handleChangeText}
                    value={value}
                />
            );

        case "TAGS":
            return (
                <View style={styles.tagsWrapper}>
                    <ScrollView style={styles.tagScrollView} horizontal showsHorizontalScrollIndicator={false}>
                        {tagsList?.length > 0 && tagsList.map(tag => (
                            <View style={styles.tag}>
                                <Text style={styles.tagText}>{tag}</Text>

                                <TouchableOpacity>
                                    <DeleteIcon width={12} height={14} />
                                </TouchableOpacity>
                            </View>
                        ))}
                    </ScrollView>
                </View>
            );

        default:
            return (
                <View style={styles.multilineTextFieldWrapper}>
                    <TextInput
                        multiline={multiline}
                        value={value}
                        style={[styles.multilineTextInput, customStyles]}
                        placeholder={placeholderText}
                        placeholderTextColor={placeholderColor}
                        onChangeText={handleChangeText}
                    />

                    {showCounters && (
                        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 5 }}>
                            <Text style={styles.textGray}>{wordCount} / {maxWords}</Text>
                            <Text style={styles.textGray}>Total quota remaining: {remainingCharecters}</Text>
                        </View>
                    )}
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
    tagsWrapper: {
        width: '100%',
        height: 48,
        borderRadius: 10,
        padding: 10,
        backgroundColor: '#150E48',
        flexDirection: 'row',
    },
    tagScrollView: {
        height: 30,
        width: '100%',
        borderRadius: 10,
    },
    tag: {
        backgroundColor: LINK_COLOR,
        width: 'auto',
        paddingLeft: 10,
        paddingRight: 10,
        marginRight: 10,
        height: 30,
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: 20,
        flexDirection: 'row',
        gap: 10,
    },
    tagText: {
        color: 'white',
        fontSize: 12,
        fontWeight: '300',
    },
});

export default TextArea;