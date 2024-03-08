import React from 'react';
import { StatusBar } from 'react-native';
import 'react-native-devsettings';
import { useSelector } from 'react-redux';
import AuthNavigator from './navigators/AuthNavigator';
import MainNavigator from './navigators/MainNavigator';
import { selectUser } from './store';

const App = (): React.JSX.Element => {
  const user = useSelector(selectUser);
  console.log('APP.....');
  if (!user) {
    return (
      <>
        <AuthNavigator />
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
