import React, { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { AUDIO_PLAYER_BG, PRIMARY_DOWNLOAD_ICON_COLOR } from '../../types';
import { SOUND_TEMP_LOCATION } from '../../utils';
import InitSoundPlayer, { IPlayer, ProgressBar } from './SoundPlayer';

interface AudioPlayerProp {
  title?: string;
  fileName?: string;
  filePath?: string;
  autoPlay?: boolean;
  download?: boolean;
}

const AudioPlayer = ({
  title,
  fileName = '',
  filePath = '',
  autoPlay = true,
  download = true,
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
      <View style={styles.controllerContainer}>
        {!player && (
          <ActivityIndicator
            style={{
              flex: 1,
              alignContent: 'center',
              paddingTop: 5,
            }}
            size={'large'}
            color={'white'}
          />
        )}
        {player && (
          <>
            <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <TouchableOpacity>
                {player?.renderPlayButton({
                  playing,
                  playLoading,
                  style: { size: 25, color: 'white' },
                })}
              </TouchableOpacity>
              <View style={{ marginTop: 10 }}>
                <Text style={styles.textWhite}>{title ?? fileName}</Text>
                <ProgressBar
                  player={player?.player}
                  playing={playing}
                  options={{ bar: false, timer: true }}
                  styles={{ timer: styles.audioTimerText, bar: { marginTop: 15 } }}
                />
              </View>
            </View>
            {download &&
              player?.renderDownloadButton({
                downloadFilePath: `${SOUND_TEMP_LOCATION}/${fileName}`,
                style: { color: PRIMARY_DOWNLOAD_ICON_COLOR, size: 20 },
              })}
          </>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  mainView: {
    backgroundColor: AUDIO_PLAYER_BG,
    paddingBottom: 10,
    paddingRight: 10,
    paddingLeft: 10,
    paddingTop: 5,
    marginTop: 10,
    marginBottom: 10,
    borderRadius: 10,
    shadowColor: 'black',
    shadowOpacity: 0.8,
  },
  controllerContainer: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  textWhite: {
    color: 'white',
  },
  title: {
    fontSize: 16,
  },
  audioTimerText: {
    fontSize: 12,
    color: '#979797',
    textAlign: 'left',
    marginTop: 5,
  },
});

export default AudioPlayer;
