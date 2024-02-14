import React from 'react';
import {StatusBar, View} from 'react-native';
import {NavigationContainer} from '@react-navigation/native';
import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import {
  HomeIcon,
  SpeakerIcon,
  VoiceWaveIcon,
  ProfileIcon,
} from './components/icons.tsx';
import HomeScreen from './screens/HomeScreen.tsx';
import AnimatedTabBar from './components/common/AnimatedTabBar.tsx';

const Tab = createBottomTabNavigator();

function App(): React.JSX.Element {
  return (
    <>
      <StatusBar barStyle="light-content" />
      <NavigationContainer>
        <Tab.Navigator
          tabBar={props => <AnimatedTabBar {...props} />}
          screenOptions={() => ({
            // tabBarActiveTintColor: 'tomato',
            // tabBarInactiveTintColor: 'white',
            style: {
              backgroundColor: 'black',
            },
            tabBarStyle: {position: 'absolute'},
            headerShown: false,
            // headerStyle: {
            //   display: 'none'
            // },
            // headerTintColor: 'white',
          })}>
          <Tab.Screen
            name="Home"
            options={({route}) => ({
              tabBarIcon: ({color, size}) => (
                <HomeIcon width={size} height={size} color={color} />
              ),
            })}
            component={HomeScreen}
          />
          <Tab.Screen
            name="Upload"
            options={({route}) => {
              return {
                tabBarIcon: ({color, size}) => {
                  return (
                    <SpeakerIcon width={size} height={size} color={color} />
                  );
                },
              };
            }}
            component={DemoScreen}
          />
          <Tab.Screen
            name="Chat"
            options={({route}) => ({
              tabBarIcon: ({color, size}) => (
                <VoiceWaveIcon width={size} height={size} color={color} />
              ),
            })}
            component={DemoScreen}
          />
          <Tab.Screen
            name="Settings"
            options={({route}) => ({
              tabBarIcon: ({color, size}) => (
                <ProfileIcon width={size} height={size} color={color} />
              ),
            })}
            component={DemoScreen}
          />
        </Tab.Navigator>
      </NavigationContainer>
    </>
  );
}

const DemoScreen = () => {
  return <View style={{flex: 1, backgroundColor: '#150E48'} as object} />;
};

export default App;
