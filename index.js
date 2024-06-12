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

import { SPEAKN_STRIPE_PUBLISHABLE_KEY } from '@env';
import { GoogleSignin } from '@react-native-google-signin/google-signin';
import { StripeProvider } from '@stripe/stripe-react-native';
import { AlertNotificationRoot } from 'react-native-alert-notification';

import { name as appName } from './app.json';
import App from './src/App';
import SplashScreen from './src/screens/SplashScreen';
import { persistedStore, store } from './src/store';

const WEB_CLIENT_ID =
  Platform.OS === 'android'
    ? '164443526019-7fee5ho9o9foa8u3u6gk8oij2qj67usj.apps.googleusercontent.com'
    : '164443526019-99iai97h3gjh1o1arf449mjo8ddjkmv8.apps.googleusercontent.com';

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
