import { StackScreenProps } from '@react-navigation/stack';
import React, { useRef } from 'react';
import { ScrollView, StyleSheet, Text } from 'react-native';
import { useSelector } from 'react-redux';
import GradientView from '../../components/common/GradientView';
import Header from '../../components/common/Header';
import Loading from '../../components/common/Loading';
import PremadeVoiceCard from '../../components/common/PremadeVoiceCard';
import { contextLoadingSelector, voicesDefaultSelector } from '../../store';
import { MainTabParamList, RootStackParamList } from '../../types';

interface PremadeVoiceScreenProp
  extends StackScreenProps<
    Partial<
      Pick<RootStackParamList, keyof RootStackParamList> &
        Pick<MainTabParamList, keyof MainTabParamList>
    >,
    'PremadeVoice' | 'SpeechSynthesis'
  > {}

const PremadeVoice: React.FC<PremadeVoiceScreenProp> = ({ navigation }): React.JSX.Element => {
  const pausePreviousPlaying = useRef<() => void>();
  const contextLoading = useSelector(contextLoadingSelector);
  const voices = useSelector(voicesDefaultSelector);

  const handlePlayStart = (handlePause: any) => {
    if (pausePreviousPlaying.current) {
      pausePreviousPlaying.current();
    }
    pausePreviousPlaying.current = handlePause;
  };

  return (
    <GradientView>
      <Header title="Premade Voice" variant="stack" navigation={navigation} />
      {contextLoading?.voice && <Loading bgColor="" />}

      <ScrollView style={styles.mainView} showsVerticalScrollIndicator={false}>
        {(voices ?? [])?.map((voice: any, index) => (
          <PremadeVoiceCard
            title={voice?.name as string}
            key={'premade' + index + voice?.voice_id}
            item={voice}
            navigation={navigation}
            age={voice?.labels?.age}
            accent={voice?.labels?.accent}
            gender={voice?.labels?.gender}
            onPlayStart={handlePlayStart}
          />
        ))}
        {(voices ?? []).length <= 0 && (
          <Text style={styles.projectTitleText}>Premade Voice List is Empty</Text>
        )}
      </ScrollView>
    </GradientView>
  );
};

const styles = StyleSheet.create({
  mainView: {
    flex: 1,
  },
  projectTitleText: {
    color: '#fff',
    paddingLeft: 10,
    marginBottom: 5,
    fontSize: 16,
    textAlign: 'center',
    marginTop: '50%',
  },
});

export default PremadeVoice;
