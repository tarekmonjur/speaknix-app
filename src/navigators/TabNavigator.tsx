import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import React from 'react';
import AnimatedTabBar from './../components/common/AnimatedTabBar';
import {
  HomeIcon,
  ProfileIcon,
  SpeakerIcon,
  VoiceWaveIcon,
} from './../components/icons.tsx';
import AddVoiceScreen from './../screens/AddVoiceScreen';
import HomeScreen from './../screens/HomeScreen.tsx';
import ProfileScreen from './../screens/ProfileScreen';
import SpeechSynthesisScreen from './../screens/SpeechSynthesisScreen';
import { MainTabParamList } from './../types';
const Tab = createBottomTabNavigator<MainTabParamList>();

const TabNavigator = (): React.JSX.Element => {
  return (
    <Tab.Navigator
      tabBar={props => <AnimatedTabBar {...props} />}
      screenOptions={() => ({
        style: {
          backgroundColor: 'black',
        },
        tabBarStyle: { position: 'absolute' },
        headerShown: false,
      })}>
      <Tab.Screen
        name="Home"
        options={({ route }) => ({
          tabBarIcon: ({color, size}) => (
            <HomeIcon width={size} height={size} color={color} />
          ),
        })}
        component={HomeScreen}
      />
      <Tab.Screen
        name="VoiceLab"
        options={({route}) => ({
          tabBarIcon: ({color, size}) => {
            return <SpeakerIcon width={size} height={size} color={color} />;
          },
        })}
        component={AddVoiceScreen}
      />
      <Tab.Screen
        name="SpeechSynthesis"
        options={({route}) => ({
          tabBarIcon: ({color, size}) => (
            <VoiceWaveIcon width={size} height={size} color={color} />
          ),
        })}
        component={SpeechSynthesisScreen}
      />
      <Tab.Screen
        name="Profile"
        options={({route}) => ({
          tabBarIcon: ({color, size}) => (
            <ProfileIcon width={size} height={size} color={color} />
          ),
        })}
        component={ProfileScreen}
      />
    </Tab.Navigator>
  );
};

export default TabNavigator;
