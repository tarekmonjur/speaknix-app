import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Dialog } from 'react-native-alert-notification';
import Sound from 'react-native-sound';
import MIcon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useDeleteSpeechMutation, useGetSpeechAudioMutation } from '../../store';
import { DOWNLOAD_COLOR, PUASE_COLOR } from '../../types';
import {
  ConfirmDeleteAlert,
  moveFileToDownloadFolder,
  removeFileFromCacheFolder,
  wordLength,
} from '../../utils';
import { AlertNotification, AlertType, AlertVarient } from '../common';
import { DeleteIcon, DownloadIcon, MusicPlayIcon, VoiceCircleIcon } from '../icons';
import { ProgressBar } from './SoundPlayer';
import { initializeSound } from './SoundPlayer/SoundPlayer';

interface SoundCardProps {
  item: any;
  onPlayStart: (currentlyPlaying: any) => void;
  onDeleted?: () => void;
}

const SpeechCard = ({ item, onPlayStart, onDeleted }: SoundCardProps): React.ReactElement => {
  const voiceDate = new Date(String(item?.voice?.created_at + 'Z')).toLocaleDateString();
  const sound = useRef<Sound | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playLoading, setPlayLoading] = useState(false);
  const [downloadLoading, setDownloadLoading] = useState(false);

  const [getSpeech, getSpeechResult] = useGetSpeechAudioMutation();
  const [deleteSpeech, deleteSpeechResult] = useDeleteSpeechMutation();

  const handlePause = () => {
    sound.current?.pause();
    setIsPlaying(false);
  };

  const handlePlayPause = async () => {
    let filePath = getSpeechResult?.data?.filePath;
    if (!filePath) {
      setPlayLoading(true);
      const result = await getSpeech({ historyId: item?.history_item_id });
      setPlayLoading(false);
      if (result?.data && result?.data?.filePath && result?.data?.fileName) {
        filePath = result?.data?.filePath;
      }
    }

    if (filePath && !sound?.current) {
      setPlayLoading(true);
      sound.current = await initializeSound(filePath);
      setPlayLoading(false);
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
  };

  const handleDownload = async () => {
    AlertNotification({
      title: 'Download Audio',
      textBody: 'Are you sure want to download?',
      variant: AlertVarient.DIALOG,
      type: AlertType.WARNING,
      button: 'Download',
      onPress: async () => {
        Dialog.hide();
        setDownloadLoading(true);
        let filePath = getSpeechResult?.data?.filePath;
        if (!filePath) {
          const result = await getSpeech({ historyId: item?.history_item_id });
          if (result?.data && result?.data?.filePath && result?.data?.fileName) {
            filePath = result?.data?.filePath;
          }
        }
        if (filePath) {
          await moveFileToDownloadFolder(filePath);
        }
        setDownloadLoading(false);
      },
    });
  };

  const handleDelte = async () => {
    ConfirmDeleteAlert(async () => {
      await deleteSpeech(item?.history_item_id);
      onDeleted && onDeleted();
    });
  };

  useEffect(() => {
    return () => {
      if (sound.current) {
        sound.current.stop();
        sound.current.release();
        sound.current = null;
      }
      if (getSpeechResult?.data?.filePath) {
        removeFileFromCacheFolder(getSpeechResult?.data?.filePath);
        getSpeechResult.reset();
      }
    };
  }, []);

  return (
    <View style={styles.speechView}>
      <VoiceCircleIcon />
      <View style={{ alignItems: 'flex-start', flex: 1}}>
        <Text style={[styles.textWhite, styles.title]}>
          {wordLength(String(item?.content ?? ''))}
        </Text>
        <View style={styles.speechTimeView}>
          <Text style={styles.textGray}>{item?.voice?.name}</Text>
          <Text style={styles.textGray}>{voiceDate}</Text>
          {isPlaying && (
            <ProgressBar
              options={{ bar: false, timer: true }}
              player={sound.current}
              playing={isPlaying}
              styles={{ timer: { color: '#939393', fontSize: 12 } }}
            />
          )}
        </View>
      </View>

      <View style={styles.iconContainer}>
        <TouchableOpacity onPress={handlePlayPause} disabled={playLoading}>
          {playLoading ? (
            <ActivityIndicator size={24} />
          ) : isPlaying ? (
            <MIcon name={'pause-circle'} size={24} color={PUASE_COLOR} />
          ) : (
            <MusicPlayIcon width={24} height={24} />
          )}
        </TouchableOpacity>

        <TouchableOpacity onPress={handleDownload} disabled={downloadLoading}>
          {downloadLoading ? (
            <ActivityIndicator size={20} />
          ) : (
            <DownloadIcon width={18} height={18} color={DOWNLOAD_COLOR} />
          )}
        </TouchableOpacity>

        <TouchableOpacity onPress={handleDelte} disabled={deleteSpeechResult?.isLoading}>
          {deleteSpeechResult?.isLoading ? (
            <ActivityIndicator size={20} />
          ) : (
            <DeleteIcon width={18} height={18} color={DOWNLOAD_COLOR} />
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  speechView: {
    flex: 1,
    flexDirection: 'row',
    padding: 8,
    gap: 5,
    backgroundColor: '#161A27',
    marginBottom: 10,
    borderRadius: 10,
    justifyContent: 'space-between',
  },
  title: {
    fontSize: 16,
  },
  textWhite: {
    color: 'white',
  },
  textGray: {
    color: '#939393',
    fontSize: 12,
  },
  speechTimeView: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 5,
  },
  iconContainer: {
    width: 'auto',
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
});

export default SpeechCard;
