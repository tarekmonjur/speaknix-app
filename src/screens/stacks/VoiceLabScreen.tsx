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
  useDeleteVoiceMutation,
  useGetSubscriptionDetailsQuery,
  voicesSelector,
} from '../../store';
import { MainTabParamList, RootStackParamList } from '../../types';
import { ConfirmDeleteAlert, SubscriptionExceededAlert } from '../../utils';

type VoiceStackList = Partial<
  Pick<RootStackParamList, 'GenerateVoice' | 'VoiceLabAdd'> &
    Pick<MainTabParamList, 'SpeechSynthesis'>
>;

interface VoiceLabAddScreenProp extends StackScreenProps<VoiceStackList, 'VoiceLabAdd'> {}

const VoiceLabAddScreen: React.FC<VoiceLabAddScreenProp> = ({ navigation }): React.JSX.Element => {
  const { data: subscription, isLoading, isFetching } = useGetSubscriptionDetailsQuery();
  const contextLoading = useSelector(contextLoadingSelector);
  const voices = useSelector(voicesSelector);
  const [deleteVoice, deleteVoiceResult] = useDeleteVoiceMutation();

  const addVoice = () => {
    if (subscription?.voices_remaining > 0) {
      navigation.navigate('GenerateVoice');
    } else {
      SubscriptionExceededAlert(navigation);
    }
  };

  const handleUseVoice = (item: any) => {
    navigation.navigate('SpeechSynthesis', { ...item, action: 'use' });
  };

  const handleEditVoice = (item: any) => {
    navigation.navigate('GenerateVoice', { ...item, action: 'edit' });
  };

  const handleDeleteVoice = (item: any) => {
    ConfirmDeleteAlert(() => {
      console.log(item);
      deleteVoice(item?.voice_id);
    });
  };

  return (
    <GradientView>
      {(contextLoading?.voice || deleteVoiceResult?.isLoading) && <Loading />}

      <Header title="Generated Voices" variant="stack" navigation={navigation} />

      <View style={styles.mainView}>
        <Button
          title="Add Voice"
          variant="add"
          disabled={isLoading || isFetching}
          onPress={addVoice}
        />

        {(voices ?? []).length > 0 && <Text style={styles.projectTitleText}>Voice List</Text>}
        <ScrollView style={styles.mainView} showsVerticalScrollIndicator={false}>
          {(voices ?? [])?.map((voice: any) => (
            <VoiceCard
              title={voice?.name as string}
              variant="history"
              age={voice?.labels?.age}
              accent={voice?.labels?.accent}
              gender={voice?.labels?.gender}
              voiceId={voice?.voice_id as string}
              onUsePress={() => handleUseVoice(voice)}
              onEditPress={() => handleEditVoice(voice)}
              onDeletePress={() => handleDeleteVoice(voice)}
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
