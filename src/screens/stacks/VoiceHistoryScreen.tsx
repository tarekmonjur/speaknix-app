import { StackScreenProps } from '@react-navigation/stack';
import React from 'react';
import GradientView from '../../components/common/GradientView';
import Header from '../../components/common/Header';
import VoiceLabHistory from '../../components/stacks/VoiceLabHistory';
import { RootStackParamList } from '../../types';

interface VoiceHistoryScreenProp extends StackScreenProps<RootStackParamList, 'VoiceHistory'> {}

const VoiceHistoryScreen: React.FC<VoiceHistoryScreenProp> = ({
  navigation,
}): React.JSX.Element => {
  return (
    <GradientView>
      <Header title="Voice History" variant="stack" navigation={navigation} />

      <VoiceLabHistory navigation={navigation} showEmpty={true} />
    </GradientView>
  );
};

export default VoiceHistoryScreen;
