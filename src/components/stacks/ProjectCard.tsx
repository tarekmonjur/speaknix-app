import { NavigationProp } from '@react-navigation/native';
import React, { useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Sound from 'react-native-sound';
import RNFetchBlob from 'rn-fetch-blob';
import { useDeleteVoiceMutation, useGetVoiceAudioMutation, useGetVoiceMutation } from '../../store';
import {
  IApiResponse,
  IQueryResponse,
  LINK_COLOR
} from '../../types';
import {
  ConfirmDeleteAlert,
  SOUND_TEMP_LOCATION,
  removeFileFromCacheFolder
} from '../../utils';
import { AudioPlayIcon, DeleteIcon, ExpandIcon } from '../icons';
import { initializeSound } from '../widgets/SoundPlayer/SoundPlayer';
import { AlertNotification, AlertType, AlertVarient } from './AlertNotification';

interface VoiceCardProp {
  title: string;
  item: any;
  navigation: NavigationProp<any>;
  age?: string;
  accent?: string;
  gender?: string;
  onDeleted?: () => void;
  onPlayStart: (currentlyPlaying: any) => void;
}

const ProjectCard = ({
  title,
  item,
  navigation,
  age,
  accent,
  gender,
  onDeleted,
  onPlayStart,
}: VoiceCardProp): React.ReactElement => {
  const sound = useRef<Sound | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playLoading, setPlayLoading] = useState(false);

  const [getVoice, getVoiceResult] = useGetVoiceMutation();
  const [getVoiceAudio, getVoiceAudioResult] = useGetVoiceAudioMutation();
  const [deleteVoice, deleteVoiceResult] = useDeleteVoiceMutation();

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
    setIsPlaying(false);
  };

  const handlePlayPause = async () => {
    setPlayLoading(true);
    const voiceData = await getVoiceData();
    if (voiceData && voiceData?.preview_url && !sound?.current) {
      console.log('preview_url', voiceData?.preview_url);
      sound.current = await initializeSound(voiceData?.preview_url);
    }

    if (sound.current) {
      if (isPlaying) {
        handlePause();
      } else {
        onPlayStart(handlePause);
        sound.current?.play(success => {
          if (success) {
            sound.current?.release();
            setIsPlaying(false);
            sound.current = null;
            console.log('Sound played successfully!');
          } else {
            console.log('Playback failed due to audio decoding errors');
          }
        });
        setIsPlaying(true);
      }
    }
    setPlayLoading(false);
  };

  const copyToClipboard = () => {
    AlertNotification({
      title: `ID: ${item?.voice_id}`,
      textBody: 'Voice ID Copied',
      variant: AlertVarient.TOAST,
      type: AlertType.SUCCESS,
    });
  };

  const handleUseVoice = () => {
    navigation.navigate('SpeechSynthesis', { ...item, action: 'use' });
  };

  const handleEditVoice = async () => {
    const voiceData = getVoiceData();
    voiceData &&
      navigation.navigate('GenerateVoice', {
        ...voiceData,
        action: 'edit',
      });
  };

  const handleDeleteVoice = async () => {
    ConfirmDeleteAlert(async () => {
      await deleteVoice(item?.voice_id);
      onDeleted && onDeleted();
    });
  };

  useEffect(() => {
    return () => {
      if (sound.current) {
        console.log('voice sound release');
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
      <TouchableOpacity style={styles.genVoiceView} onPress={()=> {}}>
        <View style={styles.genVoiceMainIcon}>
          <AudioPlayIcon />

          <View style={styles.genVoiceTitleWrapper}>
            <Text style={[styles.textWhite, styles.genVoiceTitleMainText]}>{title}</Text>
            <Text style={[styles.textWhite, styles.genVoiceDateText]}>
              {voiceName} {voiceQuality} {date}
            </Text>
          </View>
        </View>

        <View style={styles.genVoiceIconContainer}>
          <TouchableOpacity>
            <ExpandIcon />
          </TouchableOpacity>

          <TouchableOpacity>
            <DeleteIcon />
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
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
