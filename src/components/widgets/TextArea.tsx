import React, { useState } from 'react';
import {
  Keyboard,
  NativeSyntheticEvent,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import { LINK_COLOR } from '../../types';
import { AlertNotification, AlertType, AlertVarient } from '../common';
import { DeleteIcon } from '../icons';

interface TextAreaProp {
  textRef?: any;
  onChange?: (text: string, isPaste?: boolean) => void;
  variant?: string;
  placeholderText?: string;
  placeholderColor?: string;
  value?: string;
  multiline?: boolean;
  maxLength?: number;
  remainingLength?: number;
  showCounters?: boolean;
  tagsList?: String[];
  customStyles?: Object;
}

const wordCounter = (value: string, maxLength: number, remainingLength: number) => {
  let text = value ?? '';
  text = text.slice(0, maxLength);
  // const wordCount = text.split(/\s+/).filter(Boolean).length;
  const wordCount = text.length;
  const remainingCharacters = remainingLength > -1 ? remainingLength : maxLength - text.length;

  return {
    text,
    wordCount,
    remainingCharacters: remainingCharacters < 0 ? 0 : remainingCharacters,
  };
};

const TextArea = ({
  textRef,
  onChange,
  variant,
  placeholderText = 'Type your text here..',
  placeholderColor = 'gray',
  value,
  multiline = true,
  maxLength = 300,
  remainingLength = -1,
  showCounters = true,
  tagsList = [],
  customStyles = {},
}: TextAreaProp): React.JSX.Element => {
  const [counter, setCounter] = useState(wordCounter(value ?? '', maxLength, remainingLength));
  // if (textRef) {
  //   textRef.current = {
  //     ...textRef.current,
  //     value: counter.text,
  //   };
  // }

  // HANDLE CHANGE TEXT..
  const handleChangeText = (text: string) => {
    let wordCount;

    if (showCounters) {
      wordCount = wordCounter(text, maxLength, remainingLength);
      text = wordCount.text;
    }

    if (textRef) {
      if (onChange && textRef.current.value === '') {
        onChange(text, true);
      }
      textRef.current.value = text;
    }

    if (wordCount) {
      setCounter(wordCount);
    }

    if (onChange) {
      onChange(text);
    }
  };

  // HANDLE KEY PRESS..
  const handleKeyPress = (e: NativeSyntheticEvent<any>) => {
    if (e.nativeEvent.key !== 'Backspace' && showCounters && counter.wordCount > maxLength) {
      Keyboard.dismiss();
      AlertNotification({
        title: 'Exceeds Limit!',
        textBody: 'Characters count limit exceeds.',
        variant: AlertVarient.DIALOG,
        type: AlertType.WARNING,
        button: 'ok',
      });
      return;
    }
  };

  switch (variant?.toUpperCase()) {
    case 'SINGLE-LINE':
      return (
        <TextInput
          style={[styles.singleLineInput, customStyles]}
          placeholder={placeholderText}
          placeholderTextColor={placeholderColor}
          onChangeText={handleChangeText}
          value={value}
        />
      );

    case 'TAGS':
      return (
        <View style={styles.tagsWrapper}>
          <ScrollView
            style={styles.tagScrollView}
            horizontal
            showsHorizontalScrollIndicator={false}>
            {tagsList?.length > 0 &&
              tagsList.map(tag => (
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
            ref={textRef}
            multiline={multiline}
            value={counter.text}
            style={[styles.multilineTextInput, customStyles]}
            placeholder={placeholderText}
            placeholderTextColor={placeholderColor}
            onChangeText={handleChangeText}
            onKeyPress={handleKeyPress}
          />

          {showCounters && (
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 5 }}>
              <Text style={styles.textGray}>
                {counter.wordCount} / {maxLength}
              </Text>
              <Text style={styles.textGray}>
                Total quota remaining: {counter.remainingCharacters}
              </Text>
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
