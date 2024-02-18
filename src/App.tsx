import React from 'react';
import {StatusBar, Text, View} from 'react-native';
import {NavigationContainer} from '@react-navigation/native';
import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import {
  HomeIcon,
  SpeakerIcon,
  VoiceWaveIcon,
  ProfileIcon,
} from './components/icons.tsx';
import AnimatedTabBar from './components/common/AnimatedTabBar.tsx';
import LoginScreen from './screens/LoginScreen.tsx';
import AnimatedTabBar from './components/common/AnimatedTabBar';
import HomeScreen from './screens/HomeScreen.tsx';
import ProfileScreen from './screens/ProfileScreen';
// import LoginScreen from './screens/LoginScreen.tsx';
import GeneratedVoiceScreen from './screens/GeneratedVoiceScreen';
import AddVoiceScreen from './screens/AddVoiceScreen';

const Tab = createBottomTabNavigator();

function App(): React.JSX.Element {
  return (
    <>
      <LoginScreen />
    </>
  );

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
            name="Voice Lab"
            options={({route}) => ({
              tabBarIcon: ({color, size}) => {
                return <SpeakerIcon width={size} height={size} color={color} />;
              },
            })}
            component={AddVoiceScreen}
          />
          <Tab.Screen
            name="Speech Synthesis"
            options={({route}) => ({
              tabBarIcon: ({color, size}) => (
                <VoiceWaveIcon width={size} height={size} color={color} />
              ),
            })}
            component={GeneratedVoiceScreen}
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
      </NavigationContainer>
    </>
  );
}

function DemoScreen({route, navigation, options}): React.JSX.Element {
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
      <Text style={{color: 'white'}}>
        {route.name} screen content with be here....
      </Text>
    </View>
  );
}

export default App;
