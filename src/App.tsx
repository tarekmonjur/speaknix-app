import { useStripe } from '@stripe/stripe-react-native';
import React, { useCallback, useEffect } from 'react';
import { Linking, StatusBar } from 'react-native';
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
  const { handleURLCallback } = useStripe();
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

  const handleDeepLink = useCallback(
    async (url: string | null) => {
      if (url) {
        const stripeHandled = await handleURLCallback(url);
        if (stripeHandled) {
          console.log({ stripeHandled, url });
          // This was a Stripe URL - you can return or add extra handling here as you see fit
        } else {
          // This was NOT a Stripe URL – handle as you normally would
          console.log({ stripeHandled, url });
        }
      }
    },
    [handleURLCallback],
  );

  useEffect(() => {
    const getUrlAsync = async () => {
      const initialUrl = await Linking.getInitialURL();
      handleDeepLink(initialUrl);
    };

    getUrlAsync();

    const deepLinkListener = Linking.addEventListener('url', (event: { url: string }) => {
      console.log({event});
      handleDeepLink(event.url);
    });

    return () => deepLinkListener.remove();
  });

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
