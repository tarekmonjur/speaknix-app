import { NavigationProp, RouteProp } from '@react-navigation/native';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import GradientView from '../components/common/GradientView';
import Header from '../components/common/Header';
import Loading from '../components/common/Loading';
import { UserVoiceIcon } from '../components/icons';
import { useGetSubscriptionDetailsQuery } from '../store';
import { LINK_COLOR, MainTabParamList, NAV_COLOR, RootStackParamList } from '../types';
import { SubscriptionExceededAlert } from '../utils';

type AddVoiceScreenRouteProp = RouteProp<MainTabParamList, 'VoiceLab'>;
type AddVoiceScreenNavigationProp = NavigationProp<
  RootStackParamList,
  'VoiceLibrary',
  'VoiceLabAdd'
>;

interface AddVoiceScreenProps {
  route: AddVoiceScreenRouteProp;
  navigation: AddVoiceScreenNavigationProp;
}

const AddVoiceScreen: React.FC<AddVoiceScreenProps> = ({ navigation }): React.JSX.Element => {
  const { data: subscription, isLoading, isFetching } = useGetSubscriptionDetailsQuery();

  // NAVIGATE FUNCTION..
  const navigateToScreen = (navigateTo: string) => {
    if (navigateTo === 'VoiceLibrary') {
      navigation.navigate('VoiceLibrary');
    }

    if (navigateTo === 'VoiceLabAdd') {
      if (subscription?.voice_limit <= 0) {
        SubscriptionExceededAlert(navigation);
        return;
      }
      navigation.navigate('VoiceLabAdd');
    }
  };

  return (
    <GradientView>
      {(isLoading || isFetching) && <Loading />}
      <Header title="Type of Voice to Create" />

      <TouchableOpacity onPress={() => navigateToScreen('VoiceLabAdd')} style={styles.genVoiceView}>
        <View style={styles.genVoiceFlexView}>
          <UserVoiceIcon />

          <Text style={styles.genVoiceTitleText}>Voice Design</Text>
        </View>

        <Text style={styles.genVoiceContentText}>
          Design entirely new voices by adjusting their parameters. Every voice you create is
          randomly.
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        onPress={() => navigateToScreen('VoiceLibrary')}
        style={[styles.genVoiceView, styles.secondaryBg]}>
        <View style={styles.genVoiceFlexView}>
          <UserVoiceIcon />

          <Text style={[styles.genVoiceTitleText, { color: 'white' }]}>Voice Library</Text>
        </View>

        <Text style={[styles.genVoiceContentText, { color: 'white' }]}>
          Add a voice from our community.
        </Text>
      </TouchableOpacity>
    </GradientView>
  );
};

const styles: any = StyleSheet.create({
  textWhite: {
    color: 'white',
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
    fontWeight: '300',
    padding: 10,
  },
  secondaryBg: {
    backgroundColor: NAV_COLOR,
  },
});

export default AddVoiceScreen;
