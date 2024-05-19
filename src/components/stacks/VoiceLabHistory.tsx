import { NavigationProp } from '@react-navigation/native';
import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSelector } from 'react-redux';
import Loading from '../../components/common/Loading';
import VoiceCard from '../../components/common/VoiceCard';
import { contextLoadingSelector, useDeleteVoiceMutation, voicesSelector } from '../../store';
import { ConfirmDeleteAlert } from '../../utils';

const VoiceLabHistory: React.FC<Record<string, NavigationProp<any> | any>> = ({
  title,
  navigation,
}): React.JSX.Element => {
  const contextLoading = useSelector(contextLoadingSelector);
  const voices = useSelector(voicesSelector);
  const [deleteVoice, deleteVoiceResult] = useDeleteVoiceMutation();

  const handleUseVoice = (item: any) => {
    navigation.navigate('SpeechSynthesis', { ...item, action: 'use' });
  };

  const handleEditVoice = (item: any) => {
    navigation.navigate('GenerateVoice', { ...item, action: 'edit' });
  };

  const handleDeleteVoice = (item: any) => {
    ConfirmDeleteAlert(() => {
      deleteVoice(item?.voice_id);
    });
  };

  return (
    <View style={styles.mainView}>
      {(contextLoading?.voice || deleteVoiceResult?.isLoading) && <Loading bgColor="" />}

      {(voices ?? []).length > 0 && title && (
        <Text style={styles.projectTitleText}>Voice List</Text>
      )}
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

export default VoiceLabHistory;
