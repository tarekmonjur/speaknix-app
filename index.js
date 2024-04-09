/**
 * @format
 */
import React, { StrictMode, useEffect } from 'react';
import { AppRegistry } from 'react-native';
import 'react-native-devsettings';
import 'react-native-devsettings/withAsyncStorage';
import 'react-native-gesture-handler';
import { Provider } from 'react-redux';
import { PersistGate } from 'redux-persist/integration/react';

import { GoogleSignin } from '@react-native-google-signin/google-signin';
import { name as appName } from './app.json';
import App from './src/App';
import SplashScreen from './src/screens/SplashScreen';
import { persistedStore, store } from './src/store';

const Root = () => {
  useEffect(() => {
    GoogleSignin.configure({
      // scopes: ['https://www.googleapis.com/auth/drive.readonly'],
      webClientId: '164443526019-7fee5ho9o9foa8u3u6gk8oij2qj67usj.apps.googleusercontent.com',
      offlineAccess: true,
    });
  }, []);

  return (
    <>
      <StrictMode>
        <Provider store={store}>
          <PersistGate loading={<SplashScreen />} persistor={persistedStore}>
            <App />
          </PersistGate>
        </Provider>
      </StrictMode>
    </>
  );
};

AppRegistry.registerComponent(appName, () => Root);
