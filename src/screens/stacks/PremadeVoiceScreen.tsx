import { StackScreenProps } from '@react-navigation/stack';
import React, { useRef } from 'react';
import { ScrollView } from 'react-native';
import { useSelector } from 'react-redux';
import GradientView from '../../components/common/GradientView';
import Header from '../../components/common/Header';
import Loading from '../../components/common/Loading';
import PremadeVoiceCard from '../../components/common/PremadeVoiceCard';
import { contextLoadingSelector, voicesDefaultSelector, voicesSelector } from '../../store';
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
  const voices1 = useSelector(voicesDefaultSelector);
  const voices = useSelector(voicesSelector);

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

      <ScrollView showsVerticalScrollIndicator={false}>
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
      </ScrollView>
    </GradientView>
  );
};

export default PremadeVoice;
