import React from 'react';
import { View, ScrollView } from 'react-native';
import GradientView from '../../components/common/GradientView';
import { StackScreenProps } from '@react-navigation/stack';
import { RootStackParamList } from '../../types';
import Header from '../../components/common/Header';
import AudioCard from '../../components/common/VoiceCard';
import AudioPlayer from '../../components/widgets/AudioPlayer';

interface GeneratedVoiceScreenProp extends StackScreenProps<RootStackParamList, 'GeneratedVoice'> { };

const GeneratedVoice: React.FC<GeneratedVoiceScreenProp> = ({ navigation }): React.JSX.Element => {
  const [isAudioPlaying, setAudioPlaying] = React.useState<Boolean>(false);

  return (
    <GradientView>
      <Header title="Generated Voice" variant='stack' navigation={navigation} />

      <ScrollView>
        <AudioCard
          title="Did you know that..."
          variant="voice"
          voiceName="Zara" date="23-6-2024"
          onPress={() => setAudioPlaying(!isAudioPlaying)}
        />
        <AudioCard
          title="I love coding..."
          variant="voice"
          voiceName="Zara"
          date="23-6-2024"
          onPress={() => setAudioPlaying(!isAudioPlaying)}
        />
        <AudioCard
          title="Macbook is Awesome..."
          variant="voice"
          voiceName="Zara"
          date="23-6-2024"
          onPress={() => setAudioPlaying(!isAudioPlaying)}
        />
        <AudioCard
          title="Ryan for Node world..."
          variant="voice"
          voiceName="Zara"
          date="23-6-2024"
          onPress={() => setAudioPlaying(!isAudioPlaying)}
        />
      </ScrollView>

      <View style={{ marginBottom: 80 }}>
        {isAudioPlaying && <AudioPlayer />}
      </View>
    </GradientView>
  );
};

export default GeneratedVoice;
