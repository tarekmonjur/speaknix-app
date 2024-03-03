import React from 'react';
import { StatusBar } from 'react-native';
import { useSelector } from 'react-redux';
import MainNavigator from './navigators/MainNavigator';
import { userSelector } from './store';
import LoginScreen from './screens/LoginScreen';

const App = (): React.JSX.Element => {
  const user = useSelector(userSelector);
  if (!user) {
    return (
      <>
        <LoginScreen />
      </>
    );
  }
  return (
    <>
      <StatusBar barStyle="light-content" />
      <MainNavigator />
    </>
  );
};

export default App;
