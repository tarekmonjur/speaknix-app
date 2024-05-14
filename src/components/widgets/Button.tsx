import React from 'react';
import {
  ActivityIndicator,
  StyleProp,
  StyleSheet,
  Text,
  TextStyle,
  TouchableOpacity,
  ViewStyle,
} from 'react-native';
import { MUTED_BTN_COLOR, SECONDARY_BG_COLOR } from '../../types';
import { AddVoiceRoundedIcon } from '../icons';

interface ButtonProp {
  children?: React.ReactNode;
}

interface RestProp {
  title: string;
  variant?: string;
  onPress?: () => void;
  customStyles?: StyleProp<ViewStyle>;
  customTitleStyles?: StyleProp<TextStyle>;
  disabled?: boolean;
  loading?: boolean;
}

const Button = ({ children, ...rest }: ButtonProp & RestProp): React.JSX.Element => {
  const {
    title,
    variant,
    onPress,
    customStyles,
    customTitleStyles,
    disabled = false,
    loading = false,
  } = rest;

  switch (variant?.toUpperCase()) {
    case 'ADD':
      return (
        <TouchableOpacity style={styles.addVoiceSection} onPress={onPress} disabled={disabled}>
          {loading && <ActivityIndicator size={'small'} color={'white'} />}
          <Text style={[disabled ? styles.disableTextColor : styles.textWhite]}>{title}</Text>
          <AddVoiceRoundedIcon />
        </TouchableOpacity>
      );

    case 'MUTED':
      return (
        <TouchableOpacity
          style={[styles.baseButton, styles.mutedButton, customStyles]}
          onPress={onPress}
          disabled={disabled}>
          {loading && <ActivityIndicator size={'small'} color={'white'} />}
          <Text style={[styles.baseButtonTitle, styles.mutedButtonTextColor, customTitleStyles]}>
            {title}
          </Text>
        </TouchableOpacity>
      );

    default:
      return (
        <TouchableOpacity
          style={[styles.baseButton, customStyles]}
          onPress={onPress}
          disabled={disabled}>
          {loading && <ActivityIndicator size={'small'} color={'white'} />}
          <Text
            style={[
              styles.baseButtonTitle,
              disabled ? styles.disableTextColor : styles.textWhite,
              customTitleStyles,
            ]}>
            {title}
          </Text>
        </TouchableOpacity>
      );
  }
};

const styles = StyleSheet.create({
  baseButton: {
    backgroundColor: SECONDARY_BG_COLOR,
    padding: 10,
    borderRadius: 10,
    width: '100%',
    height: 42,
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 5,
  },
  baseButtonTitle: {
    color: 'white',
    fontSize: 15,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  mutedButton: {
    backgroundColor: MUTED_BTN_COLOR,
  },
  mutedButtonTextColor: {
    color: '#7D848D',
  },
  textWhite: {
    color: 'white',
  },
  disableTextColor: {
    color: 'lightgray',
  },
  addVoiceSection: {
    backgroundColor: '#150E48',
    width: '100%',
    padding: 15,
    borderRadius: 10,
    shadowColor: 'black',
    shadowOpacity: 0.2,
    marginTop: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
});

export default Button;
