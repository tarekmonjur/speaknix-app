import React, { ReactNode } from 'react';
import { Platform, StatusBar, StyleSheet } from 'react-native';
import BVLinearGradient from 'react-native-linear-gradient';
import { DARK_BG_COLOR, SECONDARY_DARK_BG_COLOR } from '../../types';
import { DismissKeyboard } from './DissmissKeyboard';

interface PropsTypes {
  children?: ReactNode;
  customStyles?: Object;
  dismissKeyboard?: boolean;
}

const GradientView = ({ children, ...rest }: PropsTypes): React.JSX.Element => {
  const { customStyles, dismissKeyboard = false }: any = rest;

  if (dismissKeyboard) {
    return (
      <DismissKeyboard>
        <BVLinearGradient
          colors={[SECONDARY_DARK_BG_COLOR, DARK_BG_COLOR]}
          style={[styles.container, customStyles]}>
          {children}
        </BVLinearGradient>
      </DismissKeyboard>
    );
  }

  return (
    <BVLinearGradient
      colors={[SECONDARY_DARK_BG_COLOR, DARK_BG_COLOR]}
      style={[styles.container, customStyles]}>
      {children}
    </BVLinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: DARK_BG_COLOR,
    padding: 15,
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 50,
    // justifyContent: 'center',
    // alignItems: 'center',
  },
});

export default GradientView;
