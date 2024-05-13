import { StackScreenProps } from '@react-navigation/stack';
import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSelector } from 'react-redux';
import GradientView from '../../components/common/GradientView';
import Header from '../../components/common/Header';
import Loading from '../../components/common/Loading';
import VoiceCard from '../../components/common/VoiceCard';
import Button from '../../components/widgets/Button';
import {
  contextLoadingSelector,
  useGetSubscriptionDetailsQuery,
  voicesSelector,
} from '../../store';
import { RootStackParamList } from '../../types';
import { SubscriptionExceededAlert } from '../../utils';

interface VoiceLabAddScreenProp extends StackScreenProps<RootStackParamList, 'VoiceLabAdd'> {}

const VoiceLabAddScreen: React.FC<VoiceLabAddScreenProp> = ({ navigation }): React.JSX.Element => {
  const { data: subscription, isLoading, isFetching } = useGetSubscriptionDetailsQuery();
  const contextLoading = useSelector(contextLoadingSelector);
  const voices = useSelector(voicesSelector);

  return (
    <GradientView>
      {contextLoading?.voice && <Loading />}

      <Header title="Generated Voices" variant="stack" navigation={navigation} />

      <View style={styles.mainView}>
        <Button
          title="Add Voice"
          variant="add"
          disabled={isLoading || isFetching}
          onPress={() => {
            console.log(contextLoading, subscription, voices);
            if (subscription?.voices_remaining > 0) {
              navigation.navigate('GenerateVoice');
            } else {
              SubscriptionExceededAlert(navigation);
            }
          }}
        />

        {(voices ?? []).length > 0 && <Text style={styles.projectTitleText}>Voice List</Text>}
        <ScrollView style={styles.mainView} showsVerticalScrollIndicator={false}>
          {(voices ?? [])?.map(voice => (
            <VoiceCard
              title={voice?.name as string}
              variant="history"
              age={voice?.labels?.age}
              accent={voice?.labels?.accent}
              gender={voice?.labels?.gender}
              voiceId={voice?.voice_id}
            />
          ))}
        </ScrollView>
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
