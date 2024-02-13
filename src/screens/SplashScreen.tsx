import React from 'react';
import {
  ActivityIndicator,
  ImageBackground,
  View,
  StyleSheet,
  useColorScheme,
} from 'react-native';
import {Colors} from 'react-native/Libraries/NewAppScreen';

const styles = StyleSheet.create({
  container: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
  },
  item: {
    justifyContent: 'center',
    alignItems: 'center',
    alignContent: 'center',
    width: '100%',
    height: '100%',
  },
  text: {color: ''},
});

type Props = React.PropsWithoutRef<{
  loading?: boolean;
}>;

export default function SplashScreen({loading}: Props): React.JSX.Element {
  const isDarkMode = useColorScheme() === 'dark';
  styles.text.color = isDarkMode ? Colors.lighter : Colors.darker;
  return (
    <View style={styles.container}>
      <ImageBackground
        source={require('./../../assets/logo.png')}
        resizeMode="center"
        style={styles.item}>
        {loading && (
          <ActivityIndicator size="large" color={styles.text.color} />
        )}
      </ImageBackground>
    </View>
  );
}
