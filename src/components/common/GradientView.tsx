import React, { ReactNode } from 'react';
import { Platform, StatusBar, StyleSheet } from 'react-native';
import BVLinearGradient from 'react-native-linear-gradient';
import { DARK_BG_COLOR, SECONDARY_DARK_BG_COLOR } from '../../types';

interface PropsTypes {
  children?: ReactNode;
  customStyles?: Object;
}

const GradientView = ({ children, ...rest }: PropsTypes): React.JSX.Element => {
  const { customStyles }: any = rest;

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
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 30,
    // justifyContent: 'center',
    // alignItems: 'center',
  },
});

export default GradientView;
