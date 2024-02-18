import React, {useEffect, useReducer, useRef} from 'react';
import {
  Pressable,
  StyleSheet,
  View,
  Text,
  LayoutChangeEvent,
} from 'react-native';
import {
  BottomTabBarProps,
  BottomTabNavigationOptions,
  //   createBottomTabNavigator,
} from '@react-navigation/bottom-tabs';
import Animated, {
  useAnimatedStyle,
  withTiming,
  useDerivedValue,
} from 'react-native-reanimated';
import Svg, {Path} from 'react-native-svg';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {NAV_COLOR, PRIMARY_COLOR, PRIMARY_BG_COLOR} from './../../types';
import {PRIMARY_COLOR, SECONDARY_COLOR} from '../colors';

// const Tab = createBottomTabNavigator();
const AnimatedSvg = Animated.createAnimatedComponent(Svg);

const AnimatedTabBar = ({
  state: {index: activeIndex, routes},
  navigation,
  descriptors,
}: BottomTabBarProps) => {
  const {bottom} = useSafeAreaInsets();

  // get information about the components position on the screen -----

  const reducer = (state: any, action: {x: number; index: number}) => {
    // Add the new value to the state
    return [...state, {x: action.x, index: action.index}];
  };

  const [layout, dispatch] = useReducer(reducer, []);

  const handleLayout = (event: LayoutChangeEvent, index: number) => {
    dispatch({x: event.nativeEvent.layout.x, index});
  };

  // animations ------------------------------------------------------

  const xOffset = useDerivedValue(() => {
    // Our code hasn't finished rendering yet, so we can't use the layout values
    if (layout.length !== routes.length) return 0;
    // We can use the layout values
    // Copy layout to avoid errors between different threads
    // We subtract 25 so the active background is centered behind our TabBar Components
    // 20 pixels is the width of the left part of the svg (the quarter circle outwards)
    // 5 pixels come from the little gap between the active background and the circle of the TabBar Components
    return [...layout].find(({index}) => index === activeIndex)!.x - 34; // 53;
    // Calculate the offset new if the activeIndex changes (e.g. when a new tab is selected)
    // or the layout changes (e.g. when the components haven't finished rendering yet)
  }, [activeIndex, layout]);

  const animatedStyles = useAnimatedStyle(() => {
    return {
      // translateX to the calculated offset with a smooth transition
      transform: [{translateX: withTiming(xOffset.value, {duration: 250})}],
    };
  });

  return (
    <View style={{backgroundColor: PRIMARY_COLOR}}>
      <View style={[styles.tabBar, {paddingBottom: bottom}]}>
        <AnimatedSvg
          style={[styles.activeBackground, animatedStyles]}
          width="120"
          height="38"
          viewBox="0 0 108 38"
          fill="none">
          <Path
            d="M98 0.823374C70.359 2.73466 79 37.9998 47.2353 37.9998C15.4705 37.9998 22.6154 0.823374 0 0.823374C14 0.823388 17.9033 0.823518 40.5 0.823518C63.0967 0.823518 74 0.823374 98 0.823374Z"
            fill={PRIMARY_COLOR}
          />
        </AnimatedSvg>

        <View style={styles.tabBarContainer}>
          {routes.map((route, index) => {
            const active = index === activeIndex;
            const {options} = descriptors[route.key];

            return (
              <TabBarComponent
                key={route.key}
                active={active}
                options={options}
                onLayout={e => handleLayout(e, index)}
                onPress={() => navigation.navigate(route.name)}
              />
            );
          })}
        </View>
      </View>
    </View>
  );
};

type TabBarComponentProps = {
  active?: boolean;
  options: BottomTabNavigationOptions;
  onLayout: (e: LayoutChangeEvent) => void;
  onPress: () => void;
};

const TabBarComponent = ({
  active,
  options,
  onLayout,
  onPress,
}: TabBarComponentProps) => {
  const ref = useRef(null);

  useEffect(() => {
    if (active && ref?.current) {
      // @ts-ignore
      ref.current.play();
    }
  }, [active]);

  const animatedComponentCircleStyles = useAnimatedStyle(() => {
    return {
      transform: [
        {
          scale: withTiming(active ? 1 : 0, {duration: 250}),
        },
      ],
    };
  });

  const animatedIconContainerStyles = useAnimatedStyle(() => {
    return {
      opacity: withTiming(active ? 1 : 1, {duration: 250}),
    };
  });

  return (
    <Pressable onPress={onPress} onLayout={onLayout} style={styles.component}>
      <Animated.View
        style={[styles.componentCircle, animatedComponentCircleStyles]}
      />
      <Animated.View
        style={[styles.iconContainer, animatedIconContainerStyles]}>
        <View style={active ? styles.iconActive : {}}>
          {options.tabBarIcon ? (
            options.tabBarIcon({
              color: active ? NAV_COLOR : PRIMARY_COLOR,
              size: active ? 22 : 20,
              focused: false,
            })
          ) : (
            <Text>?</Text>
          )}
        </View>
      </Animated.View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: SECONDARY_COLOR,
    height: 70,
    borderTopLeftRadius: 7,
    borderTopRightRadius: 7,
  },
  activeBackground: {
    position: 'absolute',
    top: -1,
  },
  tabBarContainer: {
    flexDirection: 'row',
    justifyContent: 'space-evenly',
    borderTopLeftRadius: 7,
    borderTopRightRadius: 7,
  },
  component: {
    height: 40,
    width: 40,
    marginTop: 5,
  },
  componentCircle: {
    borderRadius: 30,
    backgroundColor: PRIMARY_COLOR,
    position: 'absolute',
    top: -17,
    left: -1,
    right: 0,
    bottom: 17,
    justifyContent: 'center',
    alignItems: 'center',
    height: 42,
    width: 42,
  },
  iconContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
  },
  //   icon: {
  //     height: 36,
  //     width: 36,
  //   },
  iconActive: {
    bottom: 15,
  },
});

export default AnimatedTabBar;
