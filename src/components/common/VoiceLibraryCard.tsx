import React, { useRef, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Sound from 'react-native-sound';
import { LINK_COLOR, PLAY_COLOR } from '../../types';
import { formatLabel } from '../../utils';
import {
  AddVoiceIcon,
  AudioPlayIcon,
  AvatarIcon,
  VoiceCircleIcon,
  VoiceSmallWaveIcon,
  VolumeIcon,
} from '../icons';
import { ProgressBar } from '../widgets/SoundPlayer';

interface VoiceLibraryCardProps {
  title: string;
  age: string;
  gender: string;
  userName: string;
  voiceCount: number;
  region: string;
  previewLink: string;
  onPlayStart: (currentlyPlaying: any) => void;
  onPressButton: () => void;
}

const VoiceLibraryCard = ({
  title,
  age,
  gender,
  userName,
  voiceCount,
  region,
  previewLink,
  onPlayStart,
  onPressButton,
}: VoiceLibraryCardProps): React.JSX.Element => {
  const sound = useRef<Sound | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Initialize Sound object when audioPreviewLink changes
  const initializeSound = async (previewLink: string): Promise<Sound | null> => {
    return new Promise((resolve, reject) => {
      const newSound = new Sound(previewLink, '', error => {
        if (error) {
          console.error('Error loading sound:', error);
          reject(null);
        } else {
          newSound.setVolume(1);
          resolve(newSound);
        }
      });
    });
  };

  const handlePause = () => {
    sound.current?.pause();
    setIsPlaying(false);
  };

  const handlePlayPause = async () => {
    if (previewLink && !sound?.current) {
      setIsLoading(true);
      sound.current = await initializeSound(previewLink);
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
    <View style={styles.halfScreenContainer}>
      <View style={styles.halfScreenContentWrapper}>
        <View style={{ marginBottom: 5 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
            <VoiceCircleIcon width={24} height={24} color={isPlaying ? PLAY_COLOR : 'white'} />
            <Text style={styles.halfScreenTitle}>{formatLabel(title)}</Text>
          </View>
        </View>

        <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 5 }}>
          <View>
            <Text style={styles.halfScreenText}>{formatLabel(age)}</Text>
            <Text style={styles.halfScreenSubText}>{formatLabel(gender)}</Text>
            <Text style={styles.halfScreenRegionText}>{formatLabel(region)}</Text>
          </View>
          <View>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 3, marginBottom: 5 }}>
              <AvatarIcon />
              <Text style={styles.halfScreenMutedText}>{formatLabel(userName)}</Text>
            </View>

            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
              <VoiceSmallWaveIcon />
              <Text style={styles.halfScreenMutedText}>{voiceCount}</Text>
            </View>
          </View>
        </View>
      </View>

      <View style={styles.buttonsContainer}>
        {previewLink && (
          <TouchableOpacity style={styles.playSampleButton} onPress={handlePlayPause}>
            {isLoading ? (
              <ActivityIndicator size={18} />
            ) : isPlaying ? (
              <>
                <AudioPlayIcon color={PLAY_COLOR} width={18} height={18} />
                <ProgressBar
                  player={sound?.current}
                  playing={isPlaying}
                  options={{ bar: false, timer: true }}
                  styles={{ timer: styles.audioTimerText }}
                />
              </>
            ) : (
              <>
                <VolumeIcon />
                <Text style={styles.playSampleButtonText}>Play Sample</Text>
              </>
            )}
          </TouchableOpacity>
        )}

        <TouchableOpacity style={styles.addVoiceLabButton} onPress={onPressButton}>
          <AddVoiceIcon />
          <Text style={styles.addVoiceLabButtonText}>Add to voice lab</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  halfScreenContainer: {
    backgroundColor: '#161A27',
    width: '49%',
    // width: '100%',
    padding: 10,
    borderRadius: 8,
    marginBottom: 8,
    minWidth: 163,
  },
  halfScreenContentWrapper: {
    flexDirection: 'column',
    justifyContent: 'space-between',
    marginRight: 4,
  },
  halfScreenTitle: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 5,
    marginTop: 5,
  },
  halfScreenText: {
    color: '#9AFFF3',
    fontSize: 12,
    marginBottom: 5,
  },
  halfScreenSubText: {
    color: '#FF9BD1',
    fontSize: 12,
    marginBottom: 5,
  },
  halfScreenMutedText: {
    color: '#979797',
    fontSize: 12,
  },
  halfScreenRegionText: {
    color: '#FFC59B',
    fontSize: 12,
    marginBottom: 10,
  },
  buttonsContainer: {
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center',
  },
  playSampleButton: {
    backgroundColor: '#F9FFFD',
    padding: 10,
    borderRadius: 5,
    marginTop: 10,
    width: '100%',
    flexDirection: 'row',
    gap: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  addVoiceLabButton: {
    backgroundColor: LINK_COLOR,
    padding: 10,
    borderRadius: 5,
    marginTop: 10,
    width: '100%',
    flexDirection: 'row',
    gap: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  playSampleButtonText: {
    color: LINK_COLOR,
    fontSize: 14,
  },
  addVoiceLabButtonText: {
    fontSize: 14,
    color: 'white',
  },
  audioTimerText: {
    fontSize: 12,
    textAlign: 'left',
  },
});

export default VoiceLibraryCard;
