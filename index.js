/**
 * @format
 */
import React, { StrictMode } from 'react';
import { AppRegistry } from 'react-native';
import 'react-native-devsettings';
import 'react-native-devsettings/withAsyncStorage';
import 'react-native-gesture-handler';
import { Provider } from 'react-redux';
import { PersistGate } from 'redux-persist/integration/react';

import { name as appName } from './app.json';
import App from './src/App';
import { persistedStore, store } from './src/store';

const Root = () => {
  return (
    <>
      <StrictMode>
        <Provider store={store}>
          <PersistGate loading={null} persistor={persistedStore}>
            <App />
          </PersistGate>
        </Provider>
      </StrictMode>
    </>
  );
};

AppRegistry.registerComponent(appName, () => Root);
