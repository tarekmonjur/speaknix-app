import React from 'react';
import { StatusBar, Text, View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';
import {
  HomeIcon,
  SpeakerIcon,
  VoiceWaveIcon,
  ProfileIcon,
} from './components/icons.tsx';
import { MainTabParamList, RootStackParamList } from './types';
import AnimatedTabBar from './components/common/AnimatedTabBar';
import HomeScreen from './screens/HomeScreen.tsx';
import LoginScreen from './screens/LoginScreen.tsx';
import ProfileScreen from './screens/ProfileScreen';
import GeneratedVoiceScreen from './screens/stacks/GeneratedVoiceScreen';
import AddVoiceScreen from './screens/AddVoiceScreen';
import VoiceLibraryScreen from './screens/stacks/VoiceLibraryScreen';
import PackageScreen from './screens/stacks/PackageScreen';
import VoiceLabScreen from './screens/stacks/VoiceLabScreen';
import GenerateVoiceScreen from './screens/stacks/GenerateVoiceScreen';
import SpeechSynthesisScreen from './screens/SpeechSynthesisScreen';
import SpeechHistoryScreen from './screens/stacks/SpeechHistoryScreen';
import ProjectScreen from './screens/stacks/ProjectScreen';
import AddProjectScreen from './screens/stacks/AddProjectScreen';


const Stack = createStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<MainTabParamList>();

const TabNavigator = (): React.JSX.Element => {
  return (
    <Tab.Navigator
      tabBar={props => <AnimatedTabBar {...props} />}
      screenOptions={() => ({
        // tabBarActiveTintColor: 'tomato',
        // tabBarInactiveTintColor: 'white',
        style: {
          backgroundColor: 'black',
        },
        tabBarStyle: { position: 'absolute' },
        headerShown: false,
        // headerStyle: {
        //   display: 'none'
        // },
        // headerTintColor: 'white',
      })}>
      <Tab.Screen
        name="Home"
        options={({ route }) => ({
          tabBarIcon: ({ color, size }) => (
            <HomeIcon width={size} height={size} color={color} />
          ),
        })}
        component={HomeScreen}
      />
      <Tab.Screen
        name="VoiceLab"
        options={({ route }) => ({
          tabBarIcon: ({ color, size }) => {
            return <SpeakerIcon width={size} height={size} color={color} />;
          },
        })}
        component={AddVoiceScreen}
      />
      <Tab.Screen
        name="SpeechSynthesis"
        options={({ route }) => ({
          tabBarIcon: ({ color, size }) => (
            <VoiceWaveIcon width={size} height={size} color={color} />
          ),
        })}
        component={SpeechSynthesisScreen}
      />
      <Tab.Screen
        name="Profile"
        options={({ route }) => ({
          tabBarIcon: ({ color, size }) => (
            <ProfileIcon width={size} height={size} color={color} />
          ),
        })}
        component={ProfileScreen}
      />
    </Tab.Navigator>
  );
};


const App = (): React.JSX.Element => {
  return (
    <>
      <StatusBar barStyle="light-content" />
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
        </Stack.Navigator>
      </NavigationContainer>
    </>
  );
}

function DemoScreen({ route, navigation, options }: any): React.JSX.Element {
  return (
    <View
      style={
        {
          flex: 1,
          backgroundColor: '#150E48',
          color: 'white',
          justifyContent: 'center',
          alignItems: 'center',
        } as object
      }>
      <Text style={{ color: 'white' }}>
        {route.name} screen content with be here....
      </Text>
    </View>
  );
}

export default App;
