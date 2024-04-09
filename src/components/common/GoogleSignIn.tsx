import auth from '@react-native-firebase/auth';
import { GoogleSignin, GoogleSigninButton } from '@react-native-google-signin/google-signin';
import { useState } from 'react';
import { Text, View } from 'react-native';
import { useAppDispatch } from '../../store/hooks';
import { authProviderSignup } from '../../store/slices';
import { IUnSafeObject } from '../../types';

export default function GoogleSignIn({
  authAction,
}: {
  authAction: 'login' | 'signup';
}): React.JSX.Element {
  const dispatch = useAppDispatch();
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string>('');
  const googleSignIn = async () => {
    try {
      setLoading(true);
      setErrorMsg('');
      await GoogleSignin.hasPlayServices();
      const userInfo = await GoogleSignin.signIn();
      console.log(userInfo);
      const idToken = userInfo.idToken as string;
      // const tokens = await GoogleSignin.getTokens();
      // console.log(tokens);
      // Create a Google credential with the token
      const googleCredential = auth.GoogleAuthProvider.credential(idToken);
      // Sign-in the user with the credential
      const userCredential = await auth().signInWithCredential(googleCredential);
      const firebaseToken = await userCredential.user.getIdToken();
      console.log(firebaseToken);

      try {
        if (authAction === 'signup') {
          const response = await dispatch(authProviderSignup(firebaseToken)).unwrap();
          console.log(response);
        }
        setErrorMsg('');
      } catch (error) {
        const err = error as unknown as IUnSafeObject;
        const message = err.message ?? '';
        const errorMsg = (message ? `${message}, ${err.error}` : err.error) as string;
        setErrorMsg(errorMsg);
      }
      setLoading(false);
    } catch (error) {
      console.error(error);
      const { message } = error as IUnSafeObject<string>;

      setLoading(false);
      setErrorMsg(message ?? 'Google SignIn Failed');
    }
  };

  return (
    <View>
      {errorMsg && <Text style={{ color: 'red' }}>{errorMsg}</Text>}
      <GoogleSigninButton
        style={{ width: 192, height: 48 }}
        size={GoogleSigninButton.Size.Wide}
        color={GoogleSigninButton.Color.Dark}
        onPress={googleSignIn}
        disabled={loading}
      />
    </View>
  );
}
