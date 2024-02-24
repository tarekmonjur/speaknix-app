import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { LINK_COLOR } from '../../types';
import { VoiceCircleIcon, ExpandIcon, DeleteIcon } from '../../components/icons';
import GradientView from '../../components/common/GradientView';
import { StackScreenProps } from '@react-navigation/stack';
import { RootStackParamList } from '../../types';
import Header from '../../components/common/Header';
import AudioCard from '../../components/widgets/AudioCard';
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

// @ts-ignore
const styles = StyleSheet.create({
  title: {
    fontSize: 26,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 10,
    marginTop: 30,
  },
  textWhite: {
    color: 'white',
  },
  genVoiceView: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
    marginBottom: 8,
    backgroundColor: LINK_COLOR,
    padding: 10,
    borderRadius: 10,
  },
  genVoiceMainIcon: {
    flexDirection: 'row',
    alignItems: 'center'
  },
  genVoiceTitleWrapper: {
    marginLeft: 20,
  },
  genVoiceIconContainer: {
    flexDirection: 'row',
    gap: 15,
    alignItems: 'center',
    marginRight: 10,
  },
  genVoiceTitleMainText: { fontSize: 16 },
  genVoiceDateText: { fontSize: 12, color: '#DDDDDD', marginTop: 3 },
});

export default GeneratedVoice;
