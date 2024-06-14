/**
 * @format
 */
import React, { StrictMode, useEffect } from 'react';
import { AppRegistry, Platform } from 'react-native';
import 'react-native-devsettings';
import 'react-native-devsettings/withAsyncStorage';
import 'react-native-gesture-handler';
import { Provider } from 'react-redux';
import { PersistGate } from 'redux-persist/integration/react';

import { ANDROID_WEB_CLIENT_ID, IOS_WEB_CLIENT_ID, SPEAKN_STRIPE_PUBLISHABLE_KEY } from '@env';
import { GoogleSignin } from '@react-native-google-signin/google-signin';
import { StripeProvider } from '@stripe/stripe-react-native';
import { AlertNotificationRoot } from 'react-native-alert-notification';

import { name as appName } from './app.json';
import App from './src/App';
import SplashScreen from './src/screens/SplashScreen';
import { persistedStore, store } from './src/store';

const WEB_CLIENT_ID = Platform.OS === 'android' ? ANDROID_WEB_CLIENT_ID : IOS_WEB_CLIENT_ID;

const Root = () => {
  useEffect(() => {
    GoogleSignin.configure({
      // scopes: ['https://www.googleapis.com/auth/drive.readonly'],
      webClientId: WEB_CLIENT_ID,
      offlineAccess: true,
    });
  }, []);

  return (
    <>
      <StrictMode>
        <Provider store={store}>
          <PersistGate loading={<SplashScreen />} persistor={persistedStore}>
            <AlertNotificationRoot>
              <StripeProvider
                publishableKey={SPEAKN_STRIPE_PUBLISHABLE_KEY}
                urlScheme="speaknixapp">
                <App />
              </StripeProvider>
            </AlertNotificationRoot>
          </PersistGate>
        </Provider>
      </StrictMode>
    </>
  );
};

AppRegistry.registerComponent(appName, () => Root);
