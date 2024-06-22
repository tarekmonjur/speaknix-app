import { NavigationProp } from '@react-navigation/native';
import React, { useRef } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSelector } from 'react-redux';
import Loading from '../../components/common/Loading';
import VoiceCard from '../../components/common/VoiceCard';
import { contextLoadingSelector, voicesSelector } from '../../store';
import { fetchVoices } from '../../store/actions';
import { useAppDispatch } from '../../store/hooks';

const VoiceLabHistory: React.FC<Record<string, NavigationProp<any> | any>> = ({
  title,
  navigation,
  showEmpty,
}): React.JSX.Element => {
  const pausePreviousPlaying = useRef<() => void>();
  const dispatch = useAppDispatch();
  const contextLoading = useSelector(contextLoadingSelector);
  const voices = useSelector(voicesSelector);

  const handlePlayStart = (handlePause: any) => {
    if (pausePreviousPlaying.current) {
      pausePreviousPlaying.current();
    }
    pausePreviousPlaying.current = handlePause;
  };

  return (
    <View style={styles.mainView}>
      {contextLoading?.voice && <Loading bgColor="" />}

      {(voices ?? []).length > 0 && title && (
        <Text style={styles.projectTitleText}>Voice List</Text>
      )}
      <ScrollView style={styles.mainView} showsVerticalScrollIndicator={false}>
        {(voices ?? [])?.map((voice: any, index: any) => (
          <VoiceCard
            key={'generated' + index + voice?.voice_id}
            title={voice?.name as string}
            item={voice}
            navigation={navigation}
            age={voice?.labels?.age}
            accent={voice?.labels?.accent}
            gender={voice?.labels?.gender}
            onDeleted={() => dispatch(fetchVoices({}))}
            onPlayStart={handlePlayStart}
          />
        ))}
        {(voices ?? []).length <= 0 && showEmpty && (
          <Text style={[styles.projectTitleText, { textAlign: 'center', marginTop: '50%' }]}>
            Voice List is Empty
          </Text>
        )}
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
