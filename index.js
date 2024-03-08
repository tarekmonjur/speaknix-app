/**
 * @format
 */
import React, { StrictMode } from 'react';
import { AppRegistry } from 'react-native';
import { PersistGate } from 'redux-persist/integration/react';
import { Provider } from 'react-redux';
import 'react-native-gesture-handler';

import { name as appName } from './app.json';
import App from './src/App';
import { store, persistedStore } from './src/store';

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
