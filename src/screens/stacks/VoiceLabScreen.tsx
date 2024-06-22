import { StackScreenProps } from '@react-navigation/stack';
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useSelector } from 'react-redux';
import GradientView from '../../components/common/GradientView';
import Header from '../../components/common/Header';
import Loading from '../../components/common/Loading';
import VoiceLabHistory from '../../components/stacks/VoiceLabHistory';
import Button from '../../components/widgets/Button';
import { contextLoadingSelector, useGetSubscriptionDetailsQuery } from '../../store';
import { MainTabParamList, RootStackParamList } from '../../types';
import { SubscriptionExceededAlert } from '../../utils';

type VoiceStackList = Partial<
  Pick<RootStackParamList, 'GenerateVoice' | 'VoiceLabAdd'> &
    Pick<MainTabParamList, 'SpeechSynthesis'>
>;

interface VoiceLabAddScreenProp extends StackScreenProps<VoiceStackList, 'VoiceLabAdd'> {}

const VoiceLabAddScreen: React.FC<VoiceLabAddScreenProp> = ({ navigation }): React.JSX.Element => {
  const { data: subscription, isLoading, isFetching } = useGetSubscriptionDetailsQuery();
  const contextLoading = useSelector(contextLoadingSelector);

  const addVoice = () => {
    if (subscription?.voices_remaining > 0) {
      navigation.navigate('GenerateVoice');
    } else {
      SubscriptionExceededAlert(navigation);
    }
  };

  return (
    <GradientView>
      {contextLoading?.voice && <Loading />}

      <Header title="Generated Voices" variant="stack" navigation={navigation} />

      <View style={styles.mainView}>
        <Button
          title="Add Voice"
          variant="add"
          disabled={isLoading || isFetching}
          onPress={addVoice}
        />

        <VoiceLabHistory title={'Voice List'} navigation={navigation} />
      </View>
    </GradientView>
  );
};

const styles = StyleSheet.create({
  mainView: {
    flex: 1,
  },
  projectTitleText: {
    color: '#fff',
    marginTop: 30,
    paddingLeft: 10,
    marginBottom: 5,
    fontSize: 16,
  },
});

export default VoiceLabAddScreen;
