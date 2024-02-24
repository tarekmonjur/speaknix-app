import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { VoiceCircleIcon, DeleteIcon, ExpandIcon, AudioPlayIcon } from '../icons';
import { LINK_COLOR } from '../../types';

interface VoiceCardProp {
    title: String;
    variant?: String;
    voiceName?: String;
    voiceQuality?: String;
    date?: String;
    onPress?: () => void;
};

const AudioCard = ({ title, variant, voiceName, voiceQuality, date, onPress }: VoiceCardProp): React.ReactElement => {
    switch (variant?.toUpperCase()) {
        case "VOICE":
            return (
                <TouchableOpacity style={styles.genVoiceView} onPress={onPress}>
                    <View style={styles.genVoiceMainIcon}>
                        <VoiceCircleIcon />

                        <View style={styles.genVoiceTitleWrapper}>
                            <Text style={[styles.textWhite, styles.genVoiceTitleMainText]}>{title}</Text>
                            <Text style={[styles.textWhite, styles.genVoiceDateText]}>{voiceName} {" "} {date}</Text>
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
            );

        default:
            return (
                <TouchableOpacity style={styles.genVoiceView} onPress={onPress}>
                    <View style={styles.genVoiceMainIcon}>
                        <AudioPlayIcon />

                        <View style={styles.genVoiceTitleWrapper}>
                            <Text style={[styles.textWhite, styles.genVoiceTitleMainText]}>{title}</Text>
                            <Text style={[styles.textWhite, styles.genVoiceDateText]}>{voiceName} {" "} {voiceQuality} {" "} {date}</Text>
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
            );
    }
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
        alignItems: 'center'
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
    genVoiceTitleMainText: { fontSize: 16 },
    genVoiceDateText: { fontSize: 12, color: '#DDDDDD', marginTop: 3 },
});

export default AudioCard;