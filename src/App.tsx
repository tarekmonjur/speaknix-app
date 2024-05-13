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
  contextLoadingSelector,
  defaultVoiceSettingsSelector,
  getUserDetails,
  labelsSelector,
  userDetailsSelector,
} from './store';
import { fetchDefaultVoiceSettings, fetchLabels } from './store/actions';
import { useAppDispatch } from './store/hooks';

const App = (): React.JSX.Element => {
  const dispatch = useAppDispatch();
  const isAccessToken = useSelector(accessTokenSelector);
  const isAccessTokeExpired = useSelector(accessTokeExpiredSelector);
  const userDetails = useSelector(userDetailsSelector);
  const contextLoading = useSelector(contextLoadingSelector);
  const labels = useSelector(labelsSelector);
  const voiceSettings = useSelector(defaultVoiceSettingsSelector);
  console.log('APP.....', isAccessToken, isAccessTokeExpired);

  useEffect(() => {
    if (isAccessToken && isAccessTokeExpired) {
      dispatch(authRefreshToken());
    }
    if (isAccessToken && !isAccessTokeExpired) {
      if (!userDetails) {
        dispatch(getUserDetails());
      }
      if (!labels && !contextLoading.labels) {
        dispatch(fetchLabels());
      }
      if (!voiceSettings && !contextLoading.defaultVoiceSettings) {
        dispatch(fetchDefaultVoiceSettings());
      }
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
