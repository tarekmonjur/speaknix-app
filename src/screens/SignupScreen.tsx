import React, { useState } from 'react';
import {
  ActivityIndicator,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

import FIcon from 'react-native-vector-icons/FontAwesome';

import { NavigationProp } from '@react-navigation/native';
import { unwrapResult } from '@reduxjs/toolkit';
import GoogleSignIn from '../components/common/GoogleSignIn';
import GradientView from '../components/common/GradientView';
import { authSignup } from '../store';
import { useAppDispatch } from '../store/hooks';
import {
  EAuthAction,
  ISignupInput,
  IUnSafeObject,
  LINK_COLOR,
  PRIMARY_BG_COLOR,
  PRIMARY_COLOR,
  RootStackParamList,
  SECONDARY_BG_COLOR,
  SECONDARY_INPUT_FIELD_BG,
  SECONDARY_INPUT_FIELD_COLOR,
} from '../types';

export default function SignupScreen({
  navigation,
}: {
  navigation: NavigationProp<RootStackParamList, 'Login'>;
}): React.JSX.Element {
  const dispatch = useAppDispatch();
  const [formData, setFormData] = useState({
    name: 'tarekmonjur',
    email: 'tarekmonjur@gmail.com',
    password: 'tarekmonjur',
    verification_code: '',
    secure: true,
  } as ISignupInput);

  const [formValidation, setFormValidation] = useState({
    errors: {} as ISignupInput,
    message: '',
    loading: false,
    valid: true,
    verification_message: '',
    verification_code: false,
  });

  const handleChange = (field: string, value: unknown) => {
    setFormData({
      ...formData,
      [field]: field === 'secure' ? !formData.secure : value,
    });
  };

  const handleValidation = () => {
    const errors = {} as ISignupInput;
    let valid = true;
    if (!formData.name.trim()) {
      errors.name = 'Name is required';
    }
    if (!formData.email.trim()) {
      errors.email = 'Email is required';
    }
    if (!formData.password.trim()) {
      errors.password = 'Password is required';
    }
    if (formValidation.verification_code && !(formData?.verification_code || '').trim()) {
      errors.verification_code = 'Please enter verification code';
    }

    if (Object.keys(errors).length) {
      valid = false;
    }

    return { valid, errors };
  };

  const handleSubmit = async () => {
    const { valid, errors } = handleValidation();
    if (!valid) {
      setFormValidation({
        ...formValidation,
        errors,
        loading: false,
        valid,
      });
      return;
    }

    try {
      setFormValidation({
        ...formValidation,
        errors: {} as ISignupInput,
        message: '',
        loading: true,
      });
      const response = unwrapResult(await dispatch(authSignup({ ...formData })));
      if (!response.data && !response.error && response.success && response.status === 201) {
        setFormValidation({
          ...formValidation,
          errors: {} as ISignupInput,
          message: '',
          verification_message: response.message,
          loading: false,
          verification_code: true,
        });
      }
      console.log('response', response);
    } catch (err) {
      const error = err as unknown as IUnSafeObject;
      const message = error?.status === 429 ? error.message : '';
      const errorMsg = (message ? `${message}, ${error.error}` : error.error) as string;
      console.log('Signup failed: ', error);
      setFormValidation({
        ...formValidation,
        errors: {} as ISignupInput,
        message: errorMsg ?? 'Signup failed',
        loading: false,
      });
    }
  };

  return (
    <>
      <GradientView>
        <View style={styles.container}>
          <View style={styles.header}>
            <Text style={styles.title}>Signup</Text>
            <Text style={[styles.title, styles.subTitle]}>Please Signup to continue our app</Text>
            {formValidation.verification_code && (
              <Text style={[styles.title, styles.subTitle]}>
                {formValidation.verification_message || 'Verification code sent to your email.'}
              </Text>
            )}
            <Text style={[styles.title, styles.subTitle, { color: 'red' }]}>
              {formValidation.message}
            </Text>
          </View>

          {!formValidation.verification_code && (
            <View style={styles.form}>
              <View style={[styles.form_row]}>
                <View style={styles.form_control}>
                  <TextInput
                    style={[styles.form_input]}
                    placeholder="Enter Name"
                    autoComplete="name"
                    value={formData.name}
                    autoCapitalize="none"
                    onChangeText={value => handleChange('name', value)}
                    placeholderTextColor={SECONDARY_INPUT_FIELD_COLOR}
                  />
                </View>
                {formValidation?.errors?.name ? (
                  <Text style={styles.error}>{formValidation?.errors?.name}</Text>
                ) : null}
              </View>

              <View style={[styles.form_row]}>
                <View style={styles.form_control}>
                  <TextInput
                    style={[styles.form_input]}
                    placeholder="Enter Email"
                    autoComplete="email"
                    value={formData.email}
                    autoCapitalize="none"
                    onChangeText={value => handleChange('email', value)}
                    placeholderTextColor={SECONDARY_INPUT_FIELD_COLOR}
                  />
                </View>
                {formValidation?.errors?.email ? (
                  <Text style={styles.error}>{formValidation?.errors?.email}</Text>
                ) : null}
              </View>

              <View style={styles.form_row}>
                <View style={[styles.form_control]}>
                  <View style={[styles.form_group]}>
                    <TextInput
                      style={styles.form_input}
                      placeholder="Enter Password"
                      autoComplete="password"
                      value={formData.password}
                      secureTextEntry={formData.secure}
                      onChangeText={value => handleChange('password', value)}
                      placeholderTextColor={SECONDARY_INPUT_FIELD_COLOR}
                    />
                    <TouchableOpacity
                      style={{ paddingLeft: 15 }}
                      onPress={() => handleChange('secure', true)}>
                      {formData.secure ? (
                        <FIcon name="eye-slash" size={22} color={SECONDARY_INPUT_FIELD_COLOR} />
                      ) : (
                        <FIcon name="eye" size={22} color={SECONDARY_INPUT_FIELD_COLOR} />
                      )}
                    </TouchableOpacity>
                  </View>
                </View>
                {formValidation.errors?.password ? (
                  <Text style={styles.error}>{formValidation.errors?.password}</Text>
                ) : null}
              </View>
            </View>
          )}

          {formValidation.verification_code && (
            <View style={styles.form}>
              <View style={[styles.form_row]}>
                <View style={styles.form_control}>
                  <TextInput
                    style={[styles.form_input]}
                    placeholder="Enter verification code from Eamil"
                    autoComplete="verification_code"
                    value={formData.verification_code}
                    autoCapitalize="none"
                    onChangeText={value => handleChange('verification_code', value)}
                    placeholderTextColor={SECONDARY_INPUT_FIELD_COLOR}
                  />
                </View>
                {formValidation?.errors?.verification_code ? (
                  <Text style={styles.error}>{formValidation?.errors?.verification_code}</Text>
                ) : null}
              </View>
            </View>
          )}

          <TouchableOpacity
            onPress={handleSubmit}
            style={styles.button}
            disabled={formValidation.loading}>
            {formValidation.loading && (
              <ActivityIndicator size="small" style={styles.button_loading} />
            )}
            {formValidation.verification_code ? (
              <Text style={styles.button_text}>Verify Sign Up</Text>
            ) : (
              <Text style={styles.button_text}>Sign Up</Text>
            )}
          </TouchableOpacity>

          <GoogleSignIn authAction={EAuthAction.SIGNUP} />

          <View style={{ flexDirection: 'row' }}>
            <Text style={{ color: SECONDARY_INPUT_FIELD_COLOR }}>Alerady have account? </Text>
            <TouchableOpacity onPress={() => navigation.navigate('Login')}>
              <Text style={{ color: SECONDARY_BG_COLOR, fontWeight: '600' }}>Login</Text>
            </TouchableOpacity>
          </View>
        </View>
      </GradientView>
    </>
  );
}

// const screen = Dimensions.get('screen');
// const logo_height = screen.height * 0.15;
// console.log(StatusBar.currentHeight);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    gap: 40,
    justifyContent: 'center',
    alignItems: 'center',
    alignContent: 'center',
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
    paddingTop: Platform.OS === 'android' ? 5 : 15,
    paddingBottom: Platform.OS === 'android' ? 5 : 15,
    height: 55,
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
    flexDirection: 'row',
    backgroundColor: SECONDARY_BG_COLOR,
    justifyContent: 'center',
    alignItems: 'center',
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
  button_loading: {
    color: PRIMARY_BG_COLOR,
    paddingRight: 10,
  },
  error: {
    color: 'red',
    paddingLeft: 5,
    paddingTop: 3,
  },
});
