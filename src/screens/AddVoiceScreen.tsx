import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { LINK_COLOR, NAV_COLOR, RootStackParamList } from '../types';
import { UserVoiceIcon } from '../components/icons';
import GradientView from '../components/common/GradientView';
import { NavigationProp, RouteProp } from '@react-navigation/native';

type AddVoiceScreenRouteProp = RouteProp<RootStackParamList, 'VoiceLab'>;
type AddVoiceScreenNavigationProp = NavigationProp<RootStackParamList, 'VoiceLab'>;

interface AddVoiceScreenProps {
  route: AddVoiceScreenRouteProp;
  navigation: AddVoiceScreenNavigationProp;
}

const AddVoiceScreen: React.FC<AddVoiceScreenProps> = ({ navigation }): React.JSX.Element => {
  // NAVIGATE FUNCTION..
  const navigateToScreen = () => {
    navigation.navigate('VoiceLibrary');
  };

  return (
    <GradientView>
      <Text style={[styles.textWhite, styles.title]}>
        Type of Voice to Create
      </Text>

      <TouchableOpacity style={styles.genVoiceView}>
        <View style={styles.genVoiceFlexView}>
          <UserVoiceIcon />

          <Text style={styles.genVoiceTitleText}>Voice Design</Text>
        </View>

        <Text style={styles.genVoiceContentText}>
          Design entirely new voices by adjusting their parameters. Every voice
          you create is randomly.
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        onPress={navigateToScreen}
        style={[styles.genVoiceView, styles.secondaryBg]}>
        <View style={styles.genVoiceFlexView}>
          <UserVoiceIcon />

          <Text style={[styles.genVoiceTitleText, { color: 'white' }]}>
            Voice Library
          </Text>
        </View>

        <Text style={[styles.genVoiceContentText, { color: 'white' }]}>
          Add a voice from our community.
        </Text>
      </TouchableOpacity>
    </GradientView>
  );
};

const styles = StyleSheet.create({
  textWhite: {
    color: 'white',
  },
  title: {
    fontSize: 26,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 10,
  },
  genVoiceView: {
    flexDirection: 'column',
    justifyContent: 'space-between',
    marginTop: 8,
    marginBottom: 8,
    backgroundColor: LINK_COLOR,
    padding: 10,
    borderRadius: 10,
  },
  genVoiceFlexView: {
    flexDirection: 'row',
    gap: 15,
    padding: 10,
  },
  genVoiceTitleText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: 'white',
  },
  genVoiceContentText: {
    fontSize: 14,
    color: 'white',
    fontWeight: 300,
    padding: 10,
  },
  secondaryBg: {
    backgroundColor: NAV_COLOR,
  },
});

export default AddVoiceScreen;
