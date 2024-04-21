import auth from '@react-native-firebase/auth';
import { GoogleSignin, GoogleSigninButton } from '@react-native-google-signin/google-signin';
import React, { useState } from 'react';
import { Text, View } from 'react-native';
import { useAppDispatch } from '../../store/hooks';
import { authProvider } from '../../store/slices';
import { EAuthAction, EMessageType, IAuthProvider, IUnSafeObject } from '../../types';
import Loading from './Loading';

export default function GoogleSignIn({
  authAction,
}: {
  authAction: EAuthAction;
}): React.JSX.Element {
  const dispatch = useAppDispatch();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<Record<string, string>>({});

  const googleSignIn = async () => {
    try {
      setLoading(true);
      setMessage({});
      const hasService = await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
      if (!hasService) {
        throw Error('service not available');
      }
      const userInfo = await GoogleSignin.signIn();
      const idToken = userInfo.idToken as string;
      // const tokens = await GoogleSignin.getTokens();
      // Create a Google credential with the token
      const googleCredential = await auth.GoogleAuthProvider.credential(idToken);
      // Sign-in the user with the credential
      const userCredential = await auth().signInWithCredential(googleCredential);
      const firebaseToken = await userCredential.user.getIdToken();
      setMessage({ type: EMessageType.SUCCESS, text: 'Success Google Auth. Please wait...' });
      console.log(firebaseToken);
      try {
        const payload: IAuthProvider = { authAction, firebaseToken };
        const response = await dispatch(authProvider(payload)).unwrap();
        setMessage({ type: EMessageType.SUCCESS, message: response.message });
      } catch (errors) {
        const error = errors as unknown as IUnSafeObject;
        let errMessage = error.message ?? '';
        errMessage = (errMessage ? `${errMessage}, ${error.error}` : error.error) as string;
        setMessage({ type: EMessageType.ERROR, text: errMessage as string });
      }
      setLoading(false);
    } catch (error) {
      console.error(error);
      setLoading(false);
      setMessage({
        type: EMessageType.WARNING,
        text: 'Sometihng wrong with Google. Please try again.',
      });
    }
  };

  return (
    <>
      {loading && <Loading />}
      <View style={{ gap: 3, alignItems: 'center' }}>
        <GoogleSigninButton
          style={{ width: 192, height: 50 }}
          key={new Date().getTime() + '23424234'}
          size={GoogleSigninButton.Size.Wide}
          color={GoogleSigninButton.Color.Dark}
          onPress={googleSignIn}
          disabled={loading}
        />
        {message.text && <Text style={{ color: message.type }}>{message.text}</Text>}
      </View>
    </>
  );
}
