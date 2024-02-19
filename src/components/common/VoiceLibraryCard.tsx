import React from "react";
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { LINK_COLOR } from '../../types';
import { VoiceCircleIcon, AvatarIcon, VoiceSmallWaveIcon, AddVoiceIcon, VolumeIcon } from '../icons';

interface VoiceLibraryCardProps {
    title: string;
    age: string;
    gender: string;
    userName: string;
    voiceCount: number;
    region: string;
};

const VoiceLibraryCard = ({ title, age, gender, userName, voiceCount, region }: VoiceLibraryCardProps): React.JSX.Element => {
    return (
        <View style={styles.halfScreenContainer}>
            <View style={styles.halfScreenContentWrapper}>
                <View>
                    <VoiceCircleIcon width={24} height={24} />
                    <Text style={styles.halfScreenTitle}>{title}</Text>
                    <Text style={styles.halfScreenText}>{age}</Text>
                    <Text style={styles.halfScreenSubText}>{gender}</Text>
                </View>

                <View>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5, marginBottom: 5 }}>
                        <AvatarIcon />
                        <Text style={styles.halfScreenMutedText}>{userName}</Text>
                    </View>

                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
                        <VoiceSmallWaveIcon />
                        <Text style={styles.halfScreenMutedText}>{voiceCount}</Text>
                    </View>

                    <Text style={styles.halfScreenRegionText}>{region}</Text>
                </View>
            </View>

            <View style={styles.buttonsContainer}>
                <TouchableOpacity style={styles.playSampleButton}>
                    <VolumeIcon />
                    <Text style={styles.playSampleButtonText}>Play Sample</Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.addVoiceLabButton}>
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
        padding: 10,
        borderRadius: 8,
        marginBottom: 8,
        minWidth: 163,
    },
    halfScreenContentWrapper: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginRight: 4,
    },
    halfScreenTitle: {
        color: 'white',
        fontSize: 18,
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
        marginTop: 18,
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
});

export default VoiceLibraryCard;