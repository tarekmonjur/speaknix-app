import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { VoiceCircleIcon, DeleteIcon, DownloadIcon, MusicPlayIcon } from '../icons';

const SpeechCard = (): React.ReactElement => {
    return (
        <View style={styles.speechView}>
            <VoiceCircleIcon />
            <View>
                <Text style={[styles.textWhite, styles.title]}>Did you know that birds will...</Text>
                <View style={styles.speechTimeView}>
                    <Text style={styles.textGray}>Alexa</Text>
                    <Text style={styles.textGray}>TTS</Text>
                    <Text style={styles.textGray}>2 Days ago</Text>
                </View>
            </View>

            <View style={styles.iconContainer}>
                <TouchableOpacity>
                    <MusicPlayIcon width={26} height={26} />
                </TouchableOpacity>

                <TouchableOpacity>
                    <DownloadIcon width={18} height={18} color='#6B83EF' />
                </TouchableOpacity>

                <TouchableOpacity>
                    <DeleteIcon width={18} height={19} color='#6B83EF' />
                </TouchableOpacity>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    mainView: {
        flex: 1,
    },
    speechView: {
        flexDirection: 'row',
        padding: 10,
        gap: 10,
        backgroundColor: '#161A27',
        marginBottom: 10,
        borderRadius: 10,
    },
    title: {
        fontSize: 16,
    },
    textWhite: {
        color: 'white'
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
        flexDirection: 'row',
        gap: 10,
        marginTop: 50,
        marginBottom: 10,
        paddingRight: 20,
        alignItems: 'center',
        justifyContent: 'flex-end',
    },
});

export default SpeechCard;