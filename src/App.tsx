import React, { useEffect } from 'react';
import { StatusBar } from 'react-native';
import { useSelector } from 'react-redux';
import AuthNavigator from './navigators/AuthNavigator';
import MainNavigator from './navigators/MainNavigator';
import SplashScreen from './screens/SplashScreen';
import { accessTokeExpiredSelector, authRefreshToken, logedinSelector } from './store';
import { useAppDispatch } from './store/hooks';

const App = (): React.JSX.Element => {
  const dispatch = useAppDispatch();
  const isLogedin = useSelector(logedinSelector);
  const isAccessTokeExpired = useSelector(accessTokeExpiredSelector);
  console.log('APP.....', isLogedin, isAccessTokeExpired);
  useEffect(() => {
    if (isLogedin && isAccessTokeExpired) {
      dispatch(authRefreshToken());
    }
  }, [isLogedin, isAccessTokeExpired, dispatch]);

  if (!isLogedin) {
    return (
      <>
        <AuthNavigator />
      </>
    );
  }

  if (isAccessTokeExpired) {
    return (
      <>
        <SplashScreen />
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
