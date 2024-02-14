import React from 'react';
import {
  Dimensions,
  Image,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  View,
  Platform,
  StatusBar,
  TouchableOpacity,
  useColorScheme,
} from 'react-native';
import {Colors} from 'react-native/Libraries/NewAppScreen';

import FIcon from 'react-native-vector-icons/FontAwesome';
import MIcon from 'react-native-vector-icons/MaterialCommunityIcons';
// import Loading from '../components/Loading';

export default function LoginScreen({}) {
  const isDarkMode = useColorScheme() === 'dark';
  styles.container.backgroundColor = isDarkMode
    ? Colors.darker
    : Colors.lighter;

  const [formData, setFormData] = React.useState({
    username: null,
    password: null,
    secure: true,
    errors: {} as unknown,
    unauthorized: null,
    loading: false,
  });

  const handleChange = (a, b) => {};

  const handleLogin = async () => {};

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Login</Text>
        <Text style={[styles.title, {fontSize: 17}]}>
          Please Login to continue our app
        </Text>
      </View>

      <View style={styles.content}>
        <View style={{alignItems: 'center'}}>
          <Text
            style={[
              styles.title,
              {color: 'dimgray', textShadowRadius: 0.5, fontSize: 21},
            ]}>
            Ncms Login!
          </Text>
          {formData.unauthorized ? (
            <Text style={styles.error}>{formData.unauthorized}</Text>
          ) : null}
        </View>
        {/* <View style={styles.form}>
          <View style={styles.input}>
            <Text style={styles.input_label}>Username: </Text>
            <View style={styles.input_field}>
              <FIcon name="user" size={25} />
              <TextInput
                style={styles.input_text}
                placeholder="Enter Username"
                autoComplete="username"
                autoCapitalize="none"
                onChangeText={value => handleChange('username', value)}
              />
              {formData.username ? (
                <FIcon name="check" size={20} color="mediumseagreen" />
              ) : null}
            </View>
            {formData.errors.username ? (
              <Text style={styles.error}>{formData.errors.username}</Text>
            ) : null}
          </View>

          <View style={styles.input}>
            <Text style={styles.input_label}>Password: </Text>
            <View style={styles.input_field}>
              <FIcon name="lock" size={25} />
              <TextInput
                style={styles.input_text}
                placeholder="Enter Password"
                autoComplete="password"
                autoCapitalize="none"
                secureTextEntry={formData.secure}
                onChangeText={value => handleChange('password', value)}
              />
              {formData.password ? (
                <TouchableOpacity onPress={() => handleChange('secure', true)}>
                  {formData.secure ? (
                    <FIcon name="eye-slash" size={20} />
                  ) : (
                    <FIcon name="eye" size={20} />
                  )}
                </TouchableOpacity>
              ) : null}
            </View>
            {formData.errors.password ? (
              <Text style={styles.error}>{formData.errors.password}</Text>
            ) : null}
          </View>

          <TouchableOpacity onPress={handleLogin} style={styles.button}>
            <MIcon name="login" color="white" size={25} />
            <Text style={styles.button_text}>Login</Text>
          </TouchableOpacity>
        </View> */}
      </View>
    </SafeAreaView>
  );
}

const screen = Dimensions.get('screen');
const logo_height = screen.height * 0.15;
//console.log({screen});
// console.log(StatusBar.currentHeight);

const styles = StyleSheet.create({
  container: {
    display: 'flex',
    flex: 1,
    backgroundColor: '',
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
  },
  header: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 15,
    color: 'black',
  },
  logo: {
    // height: logo_height,
    // width: logo_height,
    // shadowColor: 'black',
    // shadowRadius: 5,
  },
  title: {
    color: 'black',
    fontSize: 24,
    fontWeight: 'bold',
    textShadowColor: 'black',
    textShadowRadius: 1,
    justifyContent: 'center',
  },
  content: {
    // flex: 2,
    // backgroundColor: 'white',
    // borderTopLeftRadius: 40,
    // borderTopRightRadius: 40,
    // padding: 15,
  },
  form: {
    flex: 1,
    flexDirection: 'column',
    alignItems: 'stretch',
    margin: 15,

    display: 'flex',
  },
  input: {
    marginBottom: 20,
  },
  input_label: {
    color: 'dimgray',
    fontSize: 16,
    fontWeight: 'bold',
  },
  input_field: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'lightgray',
  },
  input_text: {
    flex: 1,
    fontWeight: 'bold',
    paddingLeft: 10,
    height: 50,
    borderWidth: 1,
  },
  button: {
    flexDirection: 'row',
    backgroundColor: 'mediumseagreen',
    justifyContent: 'center',
    padding: 8,
    borderRadius: 10,
  },
  button_text: {
    fontWeight: 'bold',
    color: 'white',
    fontSize: 16,
    paddingLeft: 10,
  },
  error: {
    color: 'red',
  },
});
