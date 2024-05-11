import React, { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { AUDIO_PLAYER_BG, PRIMARY_DOWNLOAD_ICON_COLOR } from '../../types';
import { DownloadIcon } from '../icons';
import InitSoundPlayer, { IPlayer, ProgressBar } from './SoundPlayer';

interface AudioPlayerProp {
  fileName?: string;
  title?: string;
  timeStamp?: string;
}

const AudioPlayer = ({
  fileName = '/voice-1715445427680.mpeg',
  title = 'Lets make app..',
}: AudioPlayerProp): React.JSX.Element => {
  const [player, setPlayer] = useState<IPlayer | null>();
  const [playing, setPlaying] = useState<boolean>(false);
  const [playLoading, setPlayLoading] = useState<boolean>(false);

  const initPlayer = async (filePath: string = '') => {
    const soundPlayer = await InitSoundPlayer({ setPlayer, setPlaying, setPlayLoading, filePath });
    await soundPlayer.play();
    return soundPlayer;
  };

  useEffect(() => {
    console.log('AudioPlayer');
    fileName && initPlayer(fileName);
  }, [fileName]);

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
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 20 }}>
              <TouchableOpacity>
                {player?.renderPlayButton({
                  playing,
                  playLoading,
                  style: { size: 25, color: 'white' },
                })}
              </TouchableOpacity>
              <View style={{ marginTop: 10 }}>
                <Text style={styles.textWhite}>{title}</Text>
                <ProgressBar
                  player={player}
                  playing={playing}
                  options={{ bar: false, timer: true }}
                  styles={{ timer: styles.audioTimerText }}
                />
              </View>
            </View>

            <TouchableOpacity style={{ marginRight: 10 }}>
              <DownloadIcon width={20} height={20} color={PRIMARY_DOWNLOAD_ICON_COLOR} />
            </TouchableOpacity>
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
