import { StatusBar, View } from 'react-native'
import { NavigationContainer } from '@react-navigation/native'
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs'
import { HomeIcon, SpeakerIcon, VoiceWaveIcon, ProfileIcon } from './components/icons.tsx';
import HomeScreen from './pages/home';
import AnimatedTabBar from './components/common/AnimatedTabBar';

const Tab = createBottomTabNavigator();

const App = () => {
  return (
    <>
      <StatusBar barStyle="light-content" />
      <NavigationContainer>
        <Tab.Navigator
          tabBar={(props) => <AnimatedTabBar {...props} />}
          screenOptions={({ route }) => ({
            // tabBarIcon: ({ focused, color, size }) => {
            //   let iconName;

            //   if (route.name === 'Home') {
            //     iconName = focused
            //       ? 'ios-information-circle'
            //       : 'ios-information-circle-outline';
            //   } else if (route.name === 'Settings') {
            //     iconName = focused ? 'ios-list' : 'ios-list-outline';
            //   }

            //   // You can return any component that you like here!
            //   return <HomeIcon name={iconName} size={size} color={color} />;
            // },
            tabBarActiveTintColor: 'tomato',
            tabBarInactiveTintColor: 'gray',
            style: {
              backgroundColor: 'black',
            },
            tabBarStyle: { position: 'absolute' },
            headerShown: false,
            // headerStyle: {
            //   display: 'none'
            // },
            // headerTintColor: 'white',
          })}
        >
          <Tab.Screen
            name="Home"
            options={({ route }) => ({
              tabBarIcon: ({ color, size }) => (
                <HomeIcon width={size} height={size} color={route.name === 'Home' ? color : 'white'} />
              ),
            })}
            component={HomeScreen}
          />
          <Tab.Screen
            name="Upload"
            options={({ route }) => ({
              tabBarIcon: ({ color, size }) => (
                <SpeakerIcon width={size} height={size} color={color} />
              ),
            })}
            component={DemoScreen}
          />
          <Tab.Screen
            name="Chat"
            options={({ route }) => ({
              tabBarIcon: ({ color, size }) => (
                <VoiceWaveIcon width={size} height={size} color={color} />
              ),
            })}
            component={DemoScreen}
          />
          <Tab.Screen
            name="Settings"
            options={({ route }) => ({
              tabBarIcon: ({ color, size }) => (
                <ProfileIcon width={size} height={size} color={color} />
              ),
            })}
            component={DemoScreen}
          />
        </Tab.Navigator>
      </NavigationContainer>
    </>
  )
}


const DemoScreen = () => {
  return (
    <View style={{ flex: 1, backgroundColor: '#150E48' }} />
  )
}

export default App;
