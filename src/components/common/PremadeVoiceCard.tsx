import { NavigationProp } from '@react-navigation/native';
import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Sound from 'react-native-sound';
import MIcon from 'react-native-vector-icons/MaterialCommunityIcons';
import RNFetchBlob from 'rn-fetch-blob';
import { useGetVoiceAudioMutation, useGetVoiceMutation } from '../../store';
import {
  IApiResponse,
  IQueryResponse,
  LINK_COLOR,
  PRIMARY_TAG_COLOR,
  PUASE_COLOR,
  SECONDARY_TAG_COLOR,
  THIRD_TAG_COLOR,
} from '../../types';
import { SOUND_TEMP_LOCATION, formatLabel, removeFileFromCacheFolder } from '../../utils';
import { MusicPlayIcon, VoiceCircleIcon, VolumeIcon } from '../icons';
import { initializeSound } from '../widgets/SoundPlayer/SoundPlayer';

interface VoiceCardProp {
  title: string;
  item: any;
  navigation: NavigationProp<any>;
  age?: string;
  accent?: string;
  gender?: string;
  onPlayStart: (currentlyPlaying: any) => void;
}

const VoiceCard = ({
  title,
  item,
  navigation,
  age,
  accent,
  gender,
  onPlayStart,
}: VoiceCardProp): React.ReactElement => {
  const [getVoice, getVoiceResult] = useGetVoiceMutation();
  const [getVoiceAudio, getVoiceAudioResult] = useGetVoiceAudioMutation();

  const sound = useRef<Sound | null>(null);
  const [isPlaying, setIsPlaying] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);

  const getVoiceData = async () => {
    let previewUrl = null;
    const result = getVoiceResult?.data?.data
      ? getVoiceResult
      : ((await getVoice(item?.voice_id)) as IApiResponse<any>);

    if (result?.data?.data) {
      previewUrl = result.data?.data?.preview_url;
      if (previewUrl) {
        return { ...result?.data?.data, preview_url: previewUrl };
      }

      const sampleFileName = result.data?.data?.samples[0]?.file_name;
      const filePath = `${SOUND_TEMP_LOCATION}/${sampleFileName}`;
      const isFileExists = await RNFetchBlob.fs.exists(filePath);
      if (isFileExists) {
        return { ...result?.data?.data, preview_url: filePath };
      }

      if (getVoiceAudioResult?.data?.filePath) {
        return { ...result?.data?.data, preview_url: getVoiceAudioResult?.data?.filePath };
      }

      const audio = (await getVoiceAudio({
        voiceId: item?.voice_id,
        sampleFileName,
      })) as IQueryResponse<any>;

      if (audio?.data?.filePath) {
        previewUrl = audio?.data?.filePath;
        return { ...result?.data?.data, preview_url: previewUrl };
      }
    }
    return null;
  };

  const handlePause = () => {
    sound.current?.pause();
    setIsPlaying('pause');
  };

  const handlePlayPause = async () => {
    const voiceData = await getVoiceData();
    let previewLink = null;
    if (voiceData && voiceData?.preview_url) {
      previewLink = voiceData?.preview_url;
    }

    if (previewLink && !sound?.current) {
      setIsLoading(true);
      sound.current = await initializeSound(previewLink);
      setIsLoading(false);
    }

    if (sound.current) {
      if (isPlaying === 'play') {
        handlePause();
      } else {
        onPlayStart(handlePause);
        sound.current?.play(success => {
          if (success) {
            sound.current?.release();
            setIsPlaying('');
            sound.current = null;
            console.log('Sound played successfully!');
          } else {
            console.log('Playback failed due to audio decoding errors');
          }
        });
        setIsPlaying('play');
      }
    }
  };

  const handleUseVoice = () => {
    navigation.navigate('SpeechSynthesis', { ...item, action: 'use' });
  };

  const randerPlay = () => {
    if (getVoiceResult?.isLoading || getVoiceAudioResult?.isLoading || isLoading) {
      return <ActivityIndicator size={24} />;
    }

    if (isPlaying === 'play') {
      return (
        <>
          <MIcon name={'pause-circle'} size={24} color={PUASE_COLOR} />
          <Text style={styles.textLink}>Playing</Text>
        </>
      );
    }

    if (isPlaying === 'pause') {
      return (
        <>
          <MusicPlayIcon width={24} height={24} />
          <Text style={styles.textLink}>Pause</Text>
        </>
      );
    }

    return (
      <>
        <VolumeIcon />
        <Text style={styles.textLink}>Play</Text>
      </>
    );
  };

  useEffect(() => {
    return () => {
      if (sound.current) {
        console.log('premade sound release');
        sound.current?.stop();
        sound.current?.release();
        sound.current = null;
      }
      if (getVoiceAudioResult?.data?.filePath) {
        removeFileFromCacheFolder(getVoiceAudioResult?.data?.filePath);
        getVoiceAudioResult.reset();
      }
    };
  }, []);

  return (
    <View style={[styles.genVoiceView, styles.labVoiceView]}>
      <View style={[styles.genVoiceMainIcon, styles.voiceHistory]}>
        <View style={{ flex: 1, flexDirection: 'row', gap: 15 }}>
          <VoiceCircleIcon />
          <Text
            style={[
              styles.textWhite,
              styles.genVoiceTitleMainText,
              { marginLeft: -10, fontSize: 16},
            ]}>
            {formatLabel(title)}
          </Text>
        </View>
        <View style={styles.labVoiceActionWrapper}>
          <Text style={[styles.tagsText, { color: PRIMARY_TAG_COLOR }]}>
            {formatLabel(age ?? '')}
          </Text>
          <Text style={[styles.tagsText, { color: SECONDARY_TAG_COLOR }]}>
            {formatLabel(accent ?? '')}
          </Text>
          <Text style={[styles.tagsText, { color: THIRD_TAG_COLOR }]}>
            {formatLabel(gender ?? '')}
          </Text>
        </View>
      </View>

      <View style={[styles.labVoiceActionWrapper, { marginTop: 10 }]}>
        <TouchableOpacity
          style={[styles.labVoiceActionBtns, { backgroundColor: '#01D796' }]}
          onPress={handleUseVoice}>
          <Text style={styles.textWhite}>Use</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.labVoiceActionBtns, { flexDirection: 'row', gap: 10 }]}
          disabled={getVoiceResult?.isLoading || getVoiceAudioResult?.isLoading}
          onPress={handlePlayPause}>
          {randerPlay()}
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  textWhite: {
    color: 'white',
  },
  textLink: {
    color: LINK_COLOR,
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
    alignItems: 'center',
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
  genVoiceTitleMainText: {
    fontSize: 16,
  },
  genVoiceDateText: {
    fontSize: 12,
    color: '#DDDDDD',
    marginTop: 3,
  },

  labVoiceView: {
    flexDirection: 'column',
  },
  voiceHistory: {
    flexDirection: 'row',
    gap: 10,
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  tagsText: {
    fontSize: 12,
  },
  labVoiceActionWrapper: {
    flexDirection: 'row',
    gap: 5,
    marginLeft: 30,
  },
  labVoiceActionBtns: {
    backgroundColor: 'white',
    width: 100,
    height: 30,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 5,
  },
});

export default VoiceCard;
