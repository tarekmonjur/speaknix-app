import React, { useEffect } from 'react';
import { StatusBar } from 'react-native';
import { useSelector } from 'react-redux';
import AuthNavigator from './navigators/AuthNavigator';
import MainNavigator from './navigators/MainNavigator';
import SplashScreen from './screens/SplashScreen';
import {
  accessTokeExpiredSelector,
  accessTokenSelector,
  authRefreshToken,
  getUserDetails,
} from './store';
import { useAppDispatch } from './store/hooks';

const App = (): React.JSX.Element => {
  const dispatch = useAppDispatch();
  const isAccessToken = useSelector(accessTokenSelector);
  const isAccessTokeExpired = useSelector(accessTokeExpiredSelector);
  console.log('APP.....', isAccessToken, isAccessTokeExpired);
  useEffect(() => {
    if (isAccessToken && isAccessTokeExpired) {
      dispatch(authRefreshToken());
    }
    if (isAccessToken && !isAccessTokeExpired) {
      dispatch(getUserDetails());
    }
  }, [isAccessToken, isAccessTokeExpired, dispatch]);

  if (!isAccessToken) {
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
