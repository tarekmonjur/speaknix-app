import React from 'react';
import {
  StyleSheet,
  Text,
  TextInput,
  View,
  Platform,
  StatusBar,
  TouchableOpacity,
} from 'react-native';

import FIcon from 'react-native-vector-icons/FontAwesome';
// import MIcon from 'react-native-vector-icons/MaterialCommunityIcons';
// import Loading from '../components/Loading';

import {
  PRIMARY_COLOR,
  SECONDARY_INPUT_FIELD_BG,
  SECONDARY_INPUT_FIELD_COLOR,
  LINK_COLOR,
  SECONDARY_BG_COLOR,
  PRIMARY_BG_COLOR,
} from './../types';

export default function LoginScreen({}) {
  const [formData, setFormData] = React.useState({
    username: 'sdfsf',
    password: 'asfadf',
    secure: true,
    // errors: {username: 'required', password: 'required'} as unknown,
    errors: {} as unknown,
    unauthorized: null,
    loading: false,
  });

  const handleChange = (a, b) => {};

  const handleLogin = async () => {};

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Login</Text>
        <Text style={[styles.title, styles.subTitle]}>
          Please Login to continue our app
        </Text>
      </View>

      <View style={styles.form}>
        <View style={[styles.form_row]}>
          <View style={styles.form_control}>
            <TextInput
              style={[styles.form_input]}
              placeholder="Enter Username"
              autoComplete="username"
              autoCapitalize="none"
              onChangeText={value => handleChange('username', value)}
            />
          </View>
          {formData.errors?.username ? (
            <Text style={styles.error}>{formData.errors?.username}</Text>
          ) : null}
        </View>

        <View style={styles.form_row}>
          <View style={[styles.form_control]}>
            <View style={[styles.form_group]}>
              <TextInput
                style={styles.form_input}
                placeholder="Enter Username"
                autoComplete="username"
                autoCapitalize="none"
                onChangeText={value => handleChange('username', value)}
              />
              <TouchableOpacity
                style={{paddingLeft: 15}}
                onPress={() => handleChange('secure', true)}>
                {formData.secure ? (
                  <FIcon
                    name="eye-slash"
                    size={22}
                    color={SECONDARY_INPUT_FIELD_COLOR}
                  />
                ) : (
                  <FIcon
                    name="eye"
                    size={22}
                    color={SECONDARY_INPUT_FIELD_COLOR}
                  />
                )}
              </TouchableOpacity>
            </View>
          </View>
          {formData.errors?.password ? (
            <Text style={styles.error}>{formData.errors?.username}</Text>
          ) : null}
        </View>

        <Text style={styles.forget_password}>Forget Password?</Text>
      </View>

      <View style={styles.button}>
        <Text style={styles.button_text}>Sign In</Text>
      </View>

      <View>
        <Text style={{color: SECONDARY_INPUT_FIELD_COLOR}}>
          Don't have and account?{' '}
          <Text style={{color: SECONDARY_BG_COLOR, fontWeight: '600'}}>
            Sign up for free
          </Text>
        </Text>
      </View>

      {/* <View>
        <Text style={{color: SECONDARY_INPUT_FIELD_COLOR}}>
          Alerady have account?{' '}
          <Text style={{color: SECONDARY_BG_COLOR, fontWeight: '600'}}>
            Login
          </Text>
        </Text>
      </View> */}
    </View>
  );
}

// const screen = Dimensions.get('screen');
// const logo_height = screen.height * 0.15;
// console.log(StatusBar.currentHeight);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    gap: 40,
    backgroundColor: PRIMARY_BG_COLOR,
    justifyContent: 'center',
    alignItems: 'center',
    alignContent: 'center',
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
    padding: 30,
  },
  header: {
    gap: 15,
  },
  title: {
    color: PRIMARY_COLOR,
    fontSize: 26,
    fontWeight: '600',
    textShadowColor: 'black',
    textShadowRadius: 1,
    textAlign: 'center',
  },
  subTitle: {
    fontSize: 16,
  },
  form: {
    gap: 10,
    width: '100%',
  },
  form_row: {
    minHeight: 60,
  },
  form_group: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    // paddingRight: 15,
  },
  form_control: {
    backgroundColor: SECONDARY_INPUT_FIELD_BG,
    borderRadius: 14,
    padding: 15,
    height: 50,
  },
  form_input: {
    color: SECONDARY_INPUT_FIELD_COLOR,
    fontWeight: '600',
    fontSize: 16,
    flexGrow: 1,
    flexShrink: 1,
  },
  forget_password: {
    color: LINK_COLOR,
    textAlign: 'right',
  },
  button: {
    backgroundColor: SECONDARY_BG_COLOR,
    justifyContent: 'center',
    padding: 15,
    borderRadius: 14,
    width: '100%',
  },
  button_text: {
    fontWeight: 'bold',
    color: PRIMARY_COLOR,
    fontSize: 16,
    textAlign: 'center',
  },
  error: {
    color: 'red',
    paddingLeft: 5,
    paddingTop: 3,
  },
});
