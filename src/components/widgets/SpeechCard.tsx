import React, { useRef, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Sound from 'react-native-sound';
import MIcon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useGetSpeechFromHistoryMutation } from '../../store';
import { DOWNLOAD_COLOR, PUASE_COLOR } from '../../types';
import { wordLength } from '../../utils';
import { DeleteIcon, DownloadIcon, MusicPlayIcon, VoiceCircleIcon } from '../icons';
import { initializeSound } from './SoundPlayer/SoundPlayer';

interface SoundCardProps {
  item: any;
  onPlayStart: (currentlyPlaying: any) => void;
}

const SpeechCard = ({ item, onPlayStart }: SoundCardProps): React.ReactElement => {
  const voiceDate = new Date(String(item?.voice?.created_at + 'Z')).toLocaleDateString();
  const sound = useRef<Sound | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const [getSpeech, getSpeechResult] = useGetSpeechFromHistoryMutation();

  console.log('SpeechCard');

  const handlePause = () => {
    sound.current?.pause();
    setIsPlaying(false);
  };

  const handlePlayPause = async () => {
    let filePath = getSpeechResult?.data?.filePath;
    if (!filePath) {
      const result = await getSpeech({ historyId: item?.history_item_id });
      if (result?.data && result?.data?.filePath && result?.data?.fileName) {
        filePath = result?.data?.filePath;
      }
    }

    if (filePath && !sound?.current) {
      setIsLoading(true);
      sound.current = await initializeSound(filePath);
      setIsLoading(false);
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
      }
      setIsPlaying(true);
    }
  };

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
        </View>
      </View>

      <View style={styles.iconContainer}>
        <TouchableOpacity onPress={handlePlayPause}>
          {isLoading || getSpeechResult?.isLoading ? (
            <ActivityIndicator size={24} />
          ) : isPlaying ? (
            <MIcon name={'pause-circle'} size={24} color={PUASE_COLOR} />
          ) : (
            <MusicPlayIcon width={24} height={24} />
          )}
        </TouchableOpacity>

        <TouchableOpacity>
          <DownloadIcon width={18} height={18} color={DOWNLOAD_COLOR} />
        </TouchableOpacity>

        <TouchableOpacity>
          <DeleteIcon width={18} height={18} color={DOWNLOAD_COLOR} />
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
