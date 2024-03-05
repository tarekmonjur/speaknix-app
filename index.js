/**
 * @format
 */
import React, { StrictMode } from 'react';
import { AppRegistry } from 'react-native';
import 'react-native-gesture-handler';
import { name as appName } from './app.json';
import { Provider } from 'react-redux';
import App from './src/App';
import { store } from './src/store';

const Root = () => {
  return (
    <>
      <StrictMode>
        <Provider store={store}>
          <App />
        </Provider>
      </StrictMode>
    </>
  );
};

AppRegistry.registerComponent(appName, () => Root);
