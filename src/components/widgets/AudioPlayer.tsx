import React from 'react';
import { View, TextInput, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { AUDIO_PLAYER_BG, PRIMARY_DOWNLOAD_ICON_COLOR } from '../../types';
import { DownloadIcon, MusicPlayIcon } from '../icons';


interface AudioPlayerProp {
    title?: string;
    timeStamp?: string;
};

const AudioPlayer = ({ title = 'Lets make app..', timeStamp = '10:00' }: AudioPlayerProp): React.JSX.Element => {
    return (
        <View style={styles.mainView}>
            <View style={styles.controllerContainer}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 20 }}>
                    <TouchableOpacity>
                        <MusicPlayIcon
                            width={25}
                            height={25}
                        />
                    </TouchableOpacity>
                    <View style={{ marginTop: 10 }}>
                        <Text style={styles.textWhite}>{title}</Text>
                        <Text style={styles.audioTimerText}>{timeStamp}</Text>
                    </View>
                </View>

                <TouchableOpacity style={{ marginRight: 10 }}>
                    <DownloadIcon
                        width={20}
                        height={20}
                        color={PRIMARY_DOWNLOAD_ICON_COLOR}
                    />
                </TouchableOpacity>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    mainView: {
        flex: 1,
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
    }
});

export default AudioPlayer;