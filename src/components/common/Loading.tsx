import React from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

const styles = StyleSheet.create({
  loading: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
    opacity: 0.5,
    backgroundColor: 'black',
    zIndex: 99,
  },
});

type Props = React.PropsWithoutRef<{
  size?: number | 'large' | 'small';
  bgColor?: string;
}>;

export default function Loading({ size, bgColor = 'black' }: Props): React.JSX.Element {
  // const isDarkMode = useColorScheme() === 'dark';
  // const color = isDarkMode ? Colors.lighter : Colors.darker;
  return (
    <View style={[styles.loading, { backgroundColor: bgColor }]}>
      <ActivityIndicator size={size ?? 'large'} color={'white'} />
    </View>
  );
}
