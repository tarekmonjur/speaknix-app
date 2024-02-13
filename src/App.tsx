import React from 'react';
import {SafeAreaView, StyleSheet, useColorScheme} from 'react-native';

import {Colors} from 'react-native/Libraries/NewAppScreen';

import SplashScreen from './screens/SplashScreen';

function App(): React.JSX.Element {
  const isDarkMode = useColorScheme() === 'dark';
  styles.container.backgroundColor = isDarkMode
    ? Colors.darker
    : Colors.lighter;

  return (
    <SafeAreaView style={styles.container}>
      <SplashScreen />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    width: 'auto',
    height: 'auto',
    margin: 'auto',
    padding: 'auto',
    backgroundColor: '',
  },
});

export default App;
