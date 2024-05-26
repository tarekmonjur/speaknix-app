import React, { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { AUDIO_PLAYER_BG, PRIMARY_DOWNLOAD_ICON_COLOR } from '../../types';
import { SOUND_TEMP_LOCATION, formatTitle } from '../../utils';
import InitSoundPlayer, { IPlayer, ProgressBar } from './SoundPlayer';

interface AudioPlayerProp {
  title?: string;
  fileName?: string;
  filePath?: string;
  autoPlay?: boolean;
  download?: boolean;
  options?: Record<string, any>;
}

const AudioPlayer = ({
  title,
  fileName = '',
  filePath = '',
  autoPlay = true,
  download = true,
  options = { bar: false, timer: true },
}: AudioPlayerProp): React.JSX.Element => {
  const [player, setPlayer] = useState<IPlayer | null>();
  const [playing, setPlaying] = useState<boolean>(false);
  const [playLoading, setPlayLoading] = useState<boolean>(false);

  const initPlayer = async () => {
    const soundPlayer = await InitSoundPlayer({
      setPlayer,
      setPlaying,
      setPlayLoading,
      fileName,
      filePath,
    });
    autoPlay && (await soundPlayer.play());
    return soundPlayer;
  };

  useEffect(() => {
    let soundPlayer: any;
    if (fileName || filePath) {
      initPlayer().then(sound => (soundPlayer = sound));
    }
    return () => {
      soundPlayer?.player?.release();
    };
  }, [fileName, filePath]);

  return (
    <View style={styles.mainView}>
      {!player && (
        <View style={styles.controllerContainer}>
          <ActivityIndicator
            style={{
              flex: 1,
              alignContent: 'center',
              paddingTop: 5,
            }}
            size={'large'}
            color={'white'}
          />
        </View>
      )}
      {player && (
        <View style={styles.controllerContainer}>
          <View>
            {player?.renderPlayButton({
              playing,
              playLoading,
              style: { size: 25, color: 'white' },
            })}
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.textWhite}>{title ? formatTitle(title) : fileName}</Text>
            <ProgressBar
              player={player?.player}
              playing={playing}
              options={options}
              styles={{ timer: styles.audioTimerText, bar: { marginTop: 25 } }}
            />
          </View>
          {download && (
            <View>
              {player?.renderDownloadButton({
                downloadFilePath: filePath !== '' ? filePath : `${SOUND_TEMP_LOCATION}/${fileName}`,
                style: { color: PRIMARY_DOWNLOAD_ICON_COLOR, size: 20 },
              })}
            </View>
          )}
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  mainView: {
    backgroundColor: AUDIO_PLAYER_BG,
    padding: 10,
    marginTop: 10,
    marginBottom: 10,
    borderRadius: 10,
    shadowColor: 'black',
    shadowOpacity: 0.8,
  },
  controllerContainer: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-around',
    gap: 10,
  },
  textWhite: {
    color: 'white',
  },
  title: {
    fontSize: 14,
  },
  audioTimerText: {
    fontSize: 12,
    color: '#979797',
    textAlign: 'center',
    marginTop: 10,
  },
});

export default AudioPlayer;
