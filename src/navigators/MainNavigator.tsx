import React from 'react';

import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import LoginScreen from './../screens/LoginScreen.tsx';
import AddProjectScreen from './../screens/stacks/AddProjectScreen';
import EditVoiceScreen from './../screens/stacks/EditVoiceScreen';
import GenerateVoiceScreen from './../screens/stacks/GenerateVoiceScreen';
import GeneratedVoiceScreen from './../screens/stacks/GeneratedVoiceScreen';
import PackageScreen from './../screens/stacks/PackageScreen';
import ProjectScreen from './../screens/stacks/ProjectScreen';
import SpeechHistoryScreen from './../screens/stacks/SpeechHistoryScreen';
import VoiceHistoryScreen from './../screens/stacks/VoiceHistoryScreen';
import VoiceLabScreen from './../screens/stacks/VoiceLabScreen';
import VoiceLibraryScreen from './../screens/stacks/VoiceLibraryScreen';
import TabNavigator from './TabNavigator.tsx';
const Stack = createStackNavigator<RootStackParamList>();

import { RootStackParamList } from './../types';

const MainNavigator = (): React.JSX.Element => {
  return (
    <>
      <NavigationContainer>
        <Stack.Navigator initialRouteName="Main">
          <Stack.Screen
            name="Login"
            component={LoginScreen}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="Main"
            component={TabNavigator}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="VoiceLibrary"
            component={VoiceLibraryScreen}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="Package"
            component={PackageScreen}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="VoiceLabAdd"
            component={VoiceLabScreen}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="GenerateVoice"
            component={GenerateVoiceScreen}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="GeneratedVoice"
            component={GeneratedVoiceScreen}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="SpeechHistory"
            component={SpeechHistoryScreen}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="Projects"
            component={ProjectScreen}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="AddProject"
            component={AddProjectScreen}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="VoiceHistory"
            component={VoiceHistoryScreen}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="EditVoice"
            component={EditVoiceScreen}
            options={{ headerShown: false }}
          />
        </Stack.Navigator>
      </NavigationContainer>
    </>
  );
};

export default MainNavigator;
